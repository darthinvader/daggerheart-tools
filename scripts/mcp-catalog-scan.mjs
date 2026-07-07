#!/usr/bin/env node
/**
 * mcp-catalog-scan.mjs — tiered MCP tool catalog + on-demand schema hydration.
 *
 * Why: this workspace has 12+ MCP servers. Eagerly injecting every tool's full
 * JSON schema into the agent context is the documented "MCP Tools Tax"
 * (10k–60k tokens/turn in multi-server setups; see Tool Attention / mcp-lazy /
 * Claude Code Tool Search). The fix is *tiered loading*: keep only a compact
 * summary pool in context, then hydrate one tool's full schema on demand.
 *
 * Tiers (each strictly cheaper than the one below):
 *   names   — `server: tool` only. Cheapest discovery index.
 *   summary — `tool — description  (N params, req: a|b|c)`. The compact pool
 *             the agent actually browses; carries enough to pick a tool.
 *   full    — the whole descriptor JSON. What eager injection costs today.
 *
 * On-demand hydration (the lazy-load pattern):
 *   --expand <tool>   print ONE tool's full descriptor. The agent pays ~full
 *                     cost only for the tool it is about to call, not all of
 *                     them. Expand handle = tool name (globally unique here).
 *
 * Default run prints the summary tier grouped by server, preceded by a header
 * that reports the token cost of all three tiers and the % saved by summary vs
 * full — i.e. it quantifies the MCP tax you would pay by going eager.
 *
 * Tokenizer: gpt-tokenizer o200k_base (same as token-scan / skeleton-scan).
 *
 * Usage:
 *   node scripts/mcp-catalog-scan.mjs                  # summary tier + tax report
 *   node scripts/mcp-catalog-scan.mjs --names          # names-only tier
 *   node scripts/mcp-catalog-scan.mjs --full           # full schemas (eager cost)
 *   node scripts/mcp-catalog-scan.mjs --expand browser_navigate
 *   node scripts/mcp-catalog-scan.mjs --server github  # filter to one server
 *   MCPS_DIR=/path node scripts/mcp-catalog-scan.mjs   # override catalog root
 */
import { readFileSync, readdirSync, statSync } from 'fs';
import { resolve, join } from 'path';
import { homedir } from 'os';
import { encode } from 'gpt-tokenizer/encoding/o200k_base';

const argv = process.argv.slice(2).filter(a => a !== '--');
const VALUE_FLAGS = new Set([
  '--expand',
  '--server',
  '--out',
  '--query',
  '--top',
]);
const positional = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) {
    if (VALUE_FLAGS.has(a)) i++; // skip the flag's value so it isn't seen as positional
    continue;
  }
  positional.push(a);
}
const flag = name => argv.includes(name);
const flagVal = name => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : null;
};

function discoverMcpsDir() {
  if (process.env.MCPS_DIR) return process.env.MCPS_DIR;
  if (positional[0]) return resolve(process.cwd(), positional[0]);
  // Derive the Cursor project slug from cwd (portable on Linux): the slug is
  // the absolute workspace path with path separators turned into dashes.
  const slug = process.cwd().replaceAll('/', '-').replace(/^-/, '');
  const cand = join(homedir(), '.cursor', 'projects', slug, 'mcps');
  if (statSafe(cand)?.isDirectory()) return cand;
  return cand; // return anyway so the error message is helpful
}

function statSafe(p) {
  try {
    return statSync(p);
  } catch {
    return null;
  }
}

function tok(s) {
  return encode(s).length;
}

function loadTool(filePath) {
  const raw = readFileSync(filePath, 'utf8');
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function paramSummary(desc) {
  const args = desc?.arguments;
  if (!args || typeof args !== 'object') return null;
  const props = args.properties ?? {};
  const names = Object.keys(props);
  const required = Array.isArray(args.required) ? args.required : [];
  return { count: names.length, required };
}

function summaryLine(server, desc) {
  const ps = paramSummary(desc);
  const req = ps && ps.required.length ? `, req: ${ps.required.join('|')}` : '';
  const pc = ps ? ` (${ps.count} params${req})` : '';
  return `${desc.name} — ${desc.description ?? ''}${pc}`;
}

function loadCatalog(dir) {
  const servers = [];
  for (const entry of readdirSync(dir).sort()) {
    const toolsDir = join(dir, entry, 'tools');
    if (!statSafe(toolsDir)?.isDirectory()) continue;
    const tools = [];
    for (const f of readdirSync(toolsDir).sort()) {
      if (!f.endsWith('.json')) continue;
      const desc = loadTool(join(toolsDir, f));
      if (desc && desc.name) tools.push({ file: f, desc });
    }
    if (tools.length) servers.push({ name: entry, tools });
  }
  return servers;
}

function renderNames(servers) {
  return servers
    .map(s => s.tools.map(t => `${s.name}: ${t.desc.name}`).join('\n'))
    .join('\n');
}

function renderSummary(servers) {
  const parts = [];
  for (const s of servers) {
    parts.push(`# ${s.name}`);
    for (const t of s.tools) parts.push(`  ${summaryLine(s.name, t.desc)}`);
    parts.push('');
  }
  return parts.join('\n');
}

function renderFull(servers) {
  const parts = [];
  for (const s of servers) {
    parts.push(`# ${s.name}`);
    for (const t of s.tools) {
      parts.push(`## ${t.desc.name}`);
      parts.push(JSON.stringify(t.desc, null, 2));
      parts.push('');
    }
  }
  return parts.join('\n');
}

function filterServers(servers, serverFilter) {
  if (!serverFilter) return servers;
  const f = serverFilter.toLowerCase();
  return servers.filter(s => s.name.toLowerCase().includes(f));
}

// Lightweight Tool-Attention (no embeddings): rank tools by keyword overlap
// between the task query and the tool's name + description + required params.
// Returns the top-k tools so the agent gets 2-8 candidates instead of browsing
// all 119 — a further cut on top of the summary tier.
const STOP = new Set(
  'a an the for of to in on with and or by from create get list use this that is are be'.split(
    ' '
  )
);
function tokenize(s) {
  return s
    .toLowerCase()
    .split(/[^a-z0-9_]+/)
    .filter(t => t && !STOP.has(t));
}
function rankByQuery(servers, query, k) {
  const terms = tokenize(query);
  const scored = [];
  for (const s of servers) {
    for (const t of s.tools) {
      const ps = paramSummary(t.desc);
      const req = ps ? ps.required : [];
      const name = t.desc.name.toLowerCase();
      const desc = (t.desc.description ?? '').toLowerCase();
      const reqStr = req.join(' ').toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (name.includes(term)) score += 3;
        if (reqStr.includes(term)) score += 2;
        if (desc.includes(term)) score += 1;
      }
      if (score > 0) scored.push({ server: s, tool: t, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k);
}

function findTool(servers, name) {
  const f = name.toLowerCase();
  for (const s of servers) {
    for (const t of s.tools) {
      if (t.desc.name.toLowerCase() === f) return { server: s, tool: t };
    }
  }
  return null;
}

function main() {
  const dir = discoverMcpsDir();
  if (!statSafe(dir)?.isDirectory()) {
    console.error(`No MCP catalog at: ${dir}`);
    console.error('Set MCPS_DIR=<path to mcps folder> and rerun.');
    process.exit(1);
  }
  const servers = filterServers(loadCatalog(dir), flagVal('--server'));
  if (!servers.length) {
    console.error(
      'No MCP tools found' +
        (flagVal('--server') ? ` for --server ${flagVal('--server')}` : '') +
        '.'
    );
    process.exit(1);
  }

  const expand = flagVal('--expand');
  if (expand) {
    const hit = findTool(servers, expand);
    if (!hit) {
      console.error(`No tool named "${expand}". Available:`);
      console.error(renderNames(servers));
      process.exit(1);
    }
    process.stdout.write(JSON.stringify(hit.tool.desc, null, 2) + '\n');
    return;
  }

  // On-demand / single-tier output modes.
  if (flag('--full')) {
    process.stdout.write(renderFull(servers));
    return;
  }
  if (flag('--names')) {
    process.stdout.write(renderNames(servers) + '\n');
    return;
  }

  // Tool-Attention: rank tools by query overlap, print top-k summary lines.
  const query = flagVal('--query');
  if (query) {
    const k = Number(flagVal('--top') || 8);
    const ranked = rankByQuery(servers, query, k);
    if (!ranked.length) {
      console.error(`No tools matched query "${query}". Browse all:`);
      process.stdout.write(renderNames(servers) + '\n');
      process.exit(1);
    }
    const total = servers.reduce((n, s) => n + s.tools.length, 0);
    console.log(
      `Top ${ranked.length}/${total} tools for "${query}"` +
        ` — expand one: pnpm mcp:expand -- <name>`
    );
    console.log('');
    for (const r of ranked) {
      process.stdout.write(
        `${r.server.name}: ${summaryLine(r.server, r.tool.desc)}\n`
      );
    }
    return;
  }

  // Default: summary tier + the MCP-tax report header.
  const fullText = renderFull(servers);
  const sumText = renderSummary(servers);
  const namesText = renderNames(servers);
  const tFull = tok(fullText);
  const tSum = tok(sumText);
  const tNames = tok(namesText);
  const toolCount = servers.reduce((n, s) => n + s.tools.length, 0);
  const pct = (a, b) => ((a / b) * 100).toFixed(0);
  console.log(
    `MCP catalog: ${servers.length} servers, ${toolCount} tools` +
      ` | tokens: full ${tFull} / summary ${tSum} (${pct(tSum, tFull)}%) / names ${tNames} (${pct(tNames, tFull)}%)` +
      ` | summary saves ${tFull - tSum} (${(100 - Number(pct(tSum, tFull))).toFixed(0)}% vs eager)`
  );
  console.log('');
  process.stdout.write(sumText);
}

main();
