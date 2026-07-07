#!/usr/bin/env node
/**
 * token-scan.mjs — measure the real LLM token cost of every source file.
 *
 * Why: line-count (complexity-scan) is only a rough proxy for what an agent
 * actually pays per file. Tokens are the true budget unit. This scan ranks
 * source files by BPE token count so we can (a) set an enforceable per-file
 * token budget and (b) target minimization at the genuine hotspots.
 *
 * Tokenizer: gpt-tokenizer with the o200k_base encoding (GPT-4o / GPT-5 /
 * o-series BPE). Claude's tokenizer has no public JS port, but BPE tokenizers
 * correlate highly for code — the *ranking* and *budget gates* are accurate
 * even though absolute counts are approximate. Treat counts as ±10%.
 *
 * Tiers:
 *   error  >= errorTokens (default 12000)  → exit 1
 *   warn   >= warnTokens  (default 6000)   → printed, exit 0
 *
 * Exclusions (configurable in token-scan.config.json, mirrors complexity-scan):
 *   - Generated route tree, type decls, SRD data blobs.
 *   - Schemas are warn-only by default (Zod cohesion > token savings).
 *
 * Usage:
 *   node scripts/token-scan.mjs            # check + exit code
 *   node scripts/token-scan.mjs --quiet    # only print errors
 *   node scripts/token-scan.mjs --all      # print every file (top 50)
 *   node scripts/token-scan.mjs --json     # machine-readable
 */
import { readFileSync, readdirSync, statSync } from 'fs';
import { resolve, join, relative } from 'path';
import { fileURLToPath } from 'url';
import { encode } from 'gpt-tokenizer/encoding/o200k_base';

const ROOT = resolve(fileURLToPath(import.meta.url), '..', '..');
const CONFIG_PATH = join(ROOT, 'token-scan.config.json');

function loadConfig() {
  try {
    return JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
  } catch {
    return {};
  }
}

const config = loadConfig();
const WARN = config.warnTokens ?? 6000;
const ERROR = config.errorTokens ?? 12000;
const EXCLUDE_PATTERNS = (config.exclude ?? []).map(globToRe);
const EXCLUDE_GLOBS = config.excludeGlobs ?? ['**/*.d.ts'];
const SCHEMA_WARN_ONLY = config.schemaWarnOnly ?? true;

const args = new Set(process.argv.slice(2));
const QUIET = args.has('--quiet');
const JSON_OUT = args.has('--json');
const ALL = args.has('--all');

function globToRe(glob) {
  return new RegExp(
    '^' +
      glob
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*\*/g, '\u0000')
        .replace(/\*/g, '[^/]*')
        .replace(/\u0000/g, '.*') +
      '$'
  );
}

function isExcluded(relPath) {
  for (const re of EXCLUDE_PATTERNS) if (re.test(relPath)) return true;
  for (const re of EXCLUDE_GLOBS.map(globToRe))
    if (re.test(relPath)) return true;
  return false;
}

function isWarnOnly(relPath) {
  return SCHEMA_WARN_ONLY && relPath.startsWith('src/lib/schemas/');
}

function walk(dir, acc) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, acc);
    else if (/\.(ts|tsx)$/.test(entry)) acc.push(full);
  }
}

const SRC = join(ROOT, 'src');
const files = [];
walk(SRC, files);

const rows = [];
let totalTokens = 0;
let countedFiles = 0;
for (const full of files) {
  const rel = relative(ROOT, full).replaceAll('\\', '/');
  if (isExcluded(rel)) continue;
  const text = readFileSync(full, 'utf8');
  const tokens = encode(text).length;
  totalTokens += tokens;
  countedFiles++;
  const warnOnly = isWarnOnly(rel);
  let tier = 'ok';
  if (tokens >= ERROR && !warnOnly) tier = 'error';
  else if (tokens >= WARN) tier = 'warn';
  rows.push({ path: rel, tokens, tier });
}

rows.sort((a, b) => b.tokens - a.tokens);

if (JSON_OUT) {
  console.log(
    JSON.stringify({
      encoding: 'o200k_base',
      warn: WARN,
      error: ERROR,
      totalTokens,
      files: countedFiles,
      rows: ALL ? rows : rows.filter(r => r.tier !== 'ok'),
    })
  );
  process.exit(rows.some(r => r.tier === 'error') ? 1 : 0);
}

const errors = rows.filter(r => r.tier === 'error');
const warns = rows.filter(r => r.tier === 'warn');
const overBudget = errors.length + warns.length;

if (!QUIET) {
  console.log(
    `token-scan: o200k_base  warn>=${WARN}  error>=${ERROR}  (${countedFiles} files, ${totalTokens.toLocaleString()} tokens total, ${overBudget} over budget)`
  );
  console.log('');
}
if (errors.length) {
  console.log('ERROR (must shrink / split):');
  for (const r of errors)
    console.log(`  ${String(r.tokens).padStart(6)}  ${r.path}`);
  console.log('');
}
if (!QUIET && warns.length) {
  console.log('WARN (consider shrinking):');
  for (const r of warns)
    console.log(`  ${String(r.tokens).padStart(6)}  ${r.path}`);
  console.log('');
}
if (ALL && !QUIET) {
  console.log('TOP 50 by tokens:');
  for (const r of rows.slice(0, 50))
    console.log(`  ${String(r.tokens).padStart(6)}  ${r.path}`);
  console.log('');
}
if (!errors.length && !QUIET) {
  console.log('No error-tier files. All clear.');
}
process.exit(errors.length ? 1 : 0);
