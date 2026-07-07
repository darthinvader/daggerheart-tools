#!/usr/bin/env node
//
// Lightweight ACE-style session reflection → append bullets to ace-playbook.md
// No GPU. Optional LLM via ACE_REFLECT_API_URL (OpenAI-compatible) or deterministic only.
//
// Usage:
//   pnpm ace:reflect -- "what we learned this session"
//   ACE_REFLECT_API_URL=http://localhost:11434/v1 pnpm ace:reflect
//
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const PLAYBOOK = resolve(ROOT, '.cursor/ace-playbook.md');
const SESSION = resolve(ROOT, '.cursor/agent-session.json');
const MAX_BULLETS = 40;
const MAX_PLAYBOOK_CHARS = 12_000;

function loadSession() {
  try {
    return JSON.parse(readFileSync(SESSION, 'utf8'));
  } catch {
    return { edited: [], updatedAt: null };
  }
}

function loadPlaybook() {
  if (!existsSync(PLAYBOOK)) {
    return '# ACE playbook (daggerheart-tools)\n\n<!-- itemized bullets; keep ≤1500 tokens -->\n\n';
  }
  return readFileSync(PLAYBOOK, 'utf8');
}

function parseBullets(text) {
  const lines = text.split('\n');
  const bullets = [];
  for (const line of lines) {
    const m = line.match(/^- \[(helpful|harmful|neutral)\]\s+(.*)$/);
    if (m) bullets.push({ tag: m[1], body: m[2].trim() });
  }
  return bullets;
}

function formatBullets(bullets) {
  const header = '# ACE playbook (daggerheart-tools)\n\n';
  const intro =
    '<!-- Agent/session lessons. Curator: deterministic trim + optional LLM. -->\n\n';
  const body = bullets.map(b => `- [${b.tag}] ${b.body}`).join('\n');
  return (header + intro + body + '\n').slice(0, MAX_PLAYBOOK_CHARS);
}

function deterministicInsights(session, userHint) {
  const edited = session.edited ?? [];
  const items = [];
  if (userHint) {
    items.push({
      tag: 'helpful',
      body: `Session focus: ${userHint.slice(0, 200)}`,
    });
  }
  if (edited.length) {
    items.push({
      tag: 'helpful',
      body: `Files touched this session: ${edited.slice(0, 8).join(', ')}`,
    });
  }
  items.push({
    tag: 'helpful',
    body: 'Token leverage: MCP `pnpm mcp:query`, code `pnpm skeleton:select -- <q> --chat <file>`; large Read hook-blocked.',
  });
  return items;
}

async function llmInsights(session, userHint) {
  const api = process.env.ACE_REFLECT_API_URL;
  const model = process.env.ACE_REFLECT_MODEL ?? 'gpt-4o-mini';
  if (!api) return null;

  const edited = (session.edited ?? []).slice(0, 10).join(', ');
  const prompt = `You are an ACE Reflector for a TypeScript/React monorepo (daggerheart-tools).
Distill 2-4 concise playbook bullets (one line each) from this session summary.
Format: JSON array of {"tag":"helpful"|"harmful"|"neutral","body":"..."}
Session hint: ${userHint || '(none)'}
Edited files: ${edited || '(none)'}
Only output JSON.`;

  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 60_000);
  try {
    const r = await fetch(`${api.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.ACE_REFLECT_API_KEY
          ? { Authorization: `Bearer ${process.env.ACE_REFLECT_API_KEY}` }
          : {}),
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 800,
        temperature: 0.3,
      }),
      signal: ctrl.signal,
    });
    if (!r.ok) return null;
    const data = await r.json();
    const text = data.choices?.[0]?.message?.content ?? '';
    const json = text.match(/\[[\s\S]*\]/)?.[0];
    if (!json) return null;
    const arr = JSON.parse(json);
    return arr.filter(
      x => x?.body && ['helpful', 'harmful', 'neutral'].includes(x.tag)
    );
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

function dedupeBullets(existing, incoming) {
  const seen = new Set(existing.map(b => b.body.toLowerCase()));
  const out = [...existing];
  for (const b of incoming) {
    const key = b.body.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(b);
  }
  return out.slice(-MAX_BULLETS);
}

const userHint = process.argv.slice(2).join(' ').trim();
const session = loadSession();
let newBullets = await llmInsights(session, userHint);
if (!newBullets?.length) {
  newBullets = deterministicInsights(session, userHint);
}

const existing = parseBullets(loadPlaybook());
const merged = dedupeBullets(existing, newBullets);
mkdirSync(dirname(PLAYBOOK), { recursive: true });
writeFileSync(PLAYBOOK, formatBullets(merged));

const mode = process.env.ACE_REFLECT_API_URL
  ? 'llm+deterministic-fallback'
  : 'deterministic';
process.stdout.write(
  `ace-reflect (${mode}): ${newBullets.length} new bullet(s), playbook ${merged.length} total → ${PLAYBOOK}\n`
);
