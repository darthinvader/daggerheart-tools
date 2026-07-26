#!/usr/bin/env node
//
// preToolUse Read guard — token-pilot pattern for Cursor hooks.
// Blocks whole-file Read when a source file is >=6000 tokens and no limit/offset
// is set; returns a skeleton in agent_message so the model still gets structure.
//
// Usage (from hook): node scripts/pretool-read-guard.mjs  # stdin = hook JSON
//
import { readFileSync, existsSync } from 'fs';
import { resolve, relative } from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { encode } from 'gpt-tokenizer/encoding/o200k_base';
import { logHookEvent } from './hook-telemetry.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
// Align with warn budget — agents were whole-reading 3–5k tok files unchecked at 6k.
const THRESHOLD = 4000;
const LINE_THRESHOLD = 300;
// SRD/static data: stricter (campaign-frames.ts is ~24k tok).
const DATA_THRESHOLD = 1500;
const DATA_LINE_THRESHOLD = 120;
const SKEL_CAP = 9000;
const PRUNE_CAP = 14_000;

const GUARD_PREFIXES = ['src/', 'app/', 'tests/', 'scripts/'];
const GUARD_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css']);

function allow(reason = 'default') {
  logHookEvent('preToolUse:Read', 'allow', { reason });
  process.stdout.write(JSON.stringify({ permission: 'allow' }) + '\n');
  process.exit(0);
}

function buildPruneQuery(rel) {
  let recent = '';
  try {
    const st = JSON.parse(
      readFileSync(resolve(ROOT, '.cursor/agent-session.json'), 'utf8')
    );
    recent = (st.edited ?? []).slice(0, 5).join(', ');
  } catch {
    /* no session file */
  }
  const hint = recent ? ` Related edits: ${recent}.` : '';
  return `Understand and modify ${rel}; keep lines needed for implementation and types.${hint}`;
}

function trySwePrune(rel, _code) {
  const url = process.env.SWE_PRUNER_URL;
  if (!url) return null;
  const query = buildPruneQuery(rel);
  const pr = spawnSync(
    process.execPath,
    ['scripts/swe-pruner-prune.mjs', query, resolve(ROOT, rel)],
    {
      cwd: ROOT,
      encoding: 'utf8',
      env: { ...process.env, SWE_PRUNER_URL: url },
      timeout: 20_000,
      maxBuffer: 16 * 1024 * 1024,
    }
  );
  if (pr.status !== 0) return null;
  try {
    const data = JSON.parse(pr.stdout);
    const text = data.pruned_code?.trim();
    if (!text || data.error_msg) return null;
    if (
      data.left_token_cnt != null &&
      data.origin_token_cnt != null &&
      data.left_token_cnt >= data.origin_token_cnt * 0.92
    ) {
      return null;
    }
    return { text: text.slice(0, PRUNE_CAP), meta: data };
  } catch {
    return null;
  }
}

function deny(rel, n, skeleton, lines, pruned) {
  const body = pruned
    ? `SWE-Pruner line-level view (${pruned.meta.left_token_cnt ?? '?'}/${pruned.meta.origin_token_cnt ?? '?'} tok):\n\n${pruned.text}`
    : skeleton;
  const via = pruned ? 'pruned excerpt' : 'skeleton';
  const msg =
    `Read blocked: ${rel} is ${n} tokens / ${lines} lines (>=${tokLimit} tok or >=${lineLimit} lines). ` +
    `Showing ${via} — or \`pnpm skeleton ${rel}\` / ` +
    `\`pnpm skeleton:select -- <symbol> --chat ${rel}\`. ` +
    `To read a slice for editing, call Read with limit+offset.\n\n` +
    body;
  logHookEvent('preToolUse:Read', 'deny', {
    rel,
    tokens: n,
    lines,
    pruned: Boolean(pruned),
  });
  process.stdout.write(
    JSON.stringify({
      permission: 'deny',
      user_message: `Large read redirected to skeleton (${rel}, ${n} tok)`,
      agent_message: msg.slice(0, 16000),
    }) + '\n'
  );
  process.exit(0);
}

let input;
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  allow();
}

if (input.tool_name !== 'Read') allow();

const ti = input.tool_input ?? {};
if (ti.limit != null || ti.offset != null) allow();

const rawPath = ti.path ?? ti.targetNote;
if (!rawPath || typeof rawPath !== 'string') allow();

const cwd = input.cwd ? resolve(input.cwd) : ROOT;
const abs = resolve(cwd, rawPath);
if (!abs.startsWith(ROOT + '/') && abs !== ROOT) allow();
if (!existsSync(abs)) allow();

const rel = relative(ROOT, abs).replaceAll('\\', '/');
const dot = rel.lastIndexOf('.');
const ext = dot >= 0 ? rel.slice(dot) : '';
if (!GUARD_EXT.has(ext)) allow();
if (!GUARD_PREFIXES.some(p => rel.startsWith(p))) allow();

let text;
try {
  text = readFileSync(abs, 'utf8');
} catch {
  allow();
}

const n = encode(text).length;
const lines = text.split('\n').length;
const isData = rel.startsWith('src/lib/data/');
const tokLimit = isData ? DATA_THRESHOLD : THRESHOLD;
const lineLimit = isData ? DATA_LINE_THRESHOLD : LINE_THRESHOLD;
if (n < tokLimit && lines < lineLimit) allow('under_threshold');

const sk = spawnSync(process.execPath, ['scripts/skeleton-scan.mjs', abs], {
  cwd: ROOT,
  encoding: 'utf8',
  maxBuffer: 12 * 1024 * 1024,
  timeout: 120_000,
});

const pruned = trySwePrune(rel, text);
const skeleton =
  (sk.stdout || sk.stderr || '').trim().slice(0, SKEL_CAP) ||
  `(skeleton failed — run pnpm skeleton ${rel})`;
deny(rel, n, skeleton, lines, pruned);
