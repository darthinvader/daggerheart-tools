#!/usr/bin/env node
//
// HTTP client for a local swe-pruner FastAPI server (optional GPU line pruning).
//
// Usage:
//   SWE_PRUNER_URL=http://127.0.0.1:8765 node scripts/swe-pruner-prune.mjs "<query>" <file>
//   echo '{"query":"...","code":"..."}' | node scripts/swe-pruner-prune.mjs --stdin
//
import { readFileSync, existsSync } from 'fs';
import { resolve, relative } from 'path';
import { fileURLToPath } from 'url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const DEFAULT_URL = process.env.SWE_PRUNER_URL ?? 'http://127.0.0.1:8765';
const TIMEOUT_MS = Number(process.env.SWE_PRUNER_TIMEOUT_MS ?? 15_000);

async function health(base) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 2000);
  try {
    const r = await fetch(`${base.replace(/\/$/, '')}/health`, {
      signal: ctrl.signal,
    });
    return r.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(t);
  }
}

async function prune(base, body) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(`${base.replace(/\/$/, '')}/prune`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        threshold: 0.5,
        chunk_overlap_tokens: 50,
        always_keep_first_frags: false,
        ...body,
      }),
      signal: ctrl.signal,
    });
    if (!r.ok) {
      const text = await r.text();
      throw new Error(`prune HTTP ${r.status}: ${text.slice(0, 500)}`);
    }
    return r.json();
  } finally {
    clearTimeout(t);
  }
}

function usage() {
  console.error(
    'Usage: SWE_PRUNER_URL=... node scripts/swe-pruner-prune.mjs "<query>" <file>\n' +
      '   or: ... --stdin  (JSON { query, code })'
  );
  process.exit(2);
}

const args = process.argv.slice(2);
let payload;

if (args[0] === '--stdin') {
  try {
    payload = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    console.error('Invalid JSON on stdin');
    process.exit(1);
  }
} else if (args.length >= 2) {
  const query = args[0];
  const fileArg = args[1];
  const abs = resolve(ROOT, fileArg);
  if (!existsSync(abs)) {
    console.error(`File not found: ${fileArg}`);
    process.exit(1);
  }
  payload = { query, code: readFileSync(abs, 'utf8') };
} else {
  usage();
}

const base = process.env.SWE_PRUNER_URL ?? DEFAULT_URL;

const ok = await health(base);
if (!ok) {
  console.error(`swe-pruner not reachable at ${base} (is the daemon running?)`);
  process.exit(1);
}

try {
  const res = await prune(base, payload);
  const out = {
    pruned_code: res.pruned_code ?? '',
    origin_token_cnt: res.origin_token_cnt,
    left_token_cnt: res.left_token_cnt,
    score: res.score,
    kept_frags: res.kept_frags,
    error_msg: res.error_msg,
  };
  process.stdout.write(JSON.stringify(out, null, 2) + '\n');
} catch (e) {
  console.error(String(e?.message ?? e));
  process.exit(1);
}
