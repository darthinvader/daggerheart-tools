#!/usr/bin/env node
/**
 * complexity-scan.mjs — verify source files stay under the agreed size budget.
 *
 * Why: ponytail-audit pass 7 set a "small bites for AI" goal — every
 * non-data source file should fit comfortably in a single model context
 * window. This script enforces it so regressions are caught without a
 * full manual audit.
 *
 * Tiers:
 *   error  >= errorLines (default 800)  → exit 1
 *   warn   >= warnLines  (default 500)  → printed, exit 0
 *
 * Exclusions (configurable in complexity-scan.config.json):
 *   - Generated route tree, type decls, SRD data blobs.
 *   - Schemas are warn-only by default (Zod cohesion > file size).
 *
 * Usage:
 *   node scripts/complexity-scan.mjs            # check + exit code
 *   node scripts/complexity-scan.mjs --quiet    # only print errors
 *   node scripts/complexity-scan.mjs --json     # machine-readable
 */
import { readFileSync, readdirSync, statSync } from 'fs';
import { resolve, join, relative } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(fileURLToPath(import.meta.url), '..', '..');
const CONFIG_PATH = join(ROOT, 'complexity-scan.config.json');

function loadConfig() {
  try {
    return JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
  } catch {
    return {};
  }
}

const config = loadConfig();
const WARN = config.warnLines ?? 500;
const ERROR = config.errorLines ?? 800;
const EXCLUDE_PATTERNS = (config.exclude ?? []).map(globToRe);
const EXCLUDE_GLOBS = config.excludeGlobs ?? ['**/*.d.ts'];
const SCHEMA_WARN_ONLY = config.schemaWarnOnly ?? true;

const args = new Set(process.argv.slice(2));
const QUIET = args.has('--quiet');
const JSON_OUT = args.has('--json');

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
for (const full of files) {
  const rel = relative(ROOT, full).replaceAll('\\', '/');
  if (isExcluded(rel)) continue;
  const lines = readFileSync(full, 'utf8').split('\n').length;
  const warnOnly = isWarnOnly(rel);
  let tier = 'ok';
  if (lines >= ERROR && !warnOnly) tier = 'error';
  else if (lines >= WARN) tier = 'warn';
  if (tier !== 'ok') rows.push({ path: rel, lines, tier });
}

rows.sort((a, b) => b.lines - a.lines);

if (JSON_OUT) {
  console.log(JSON.stringify({ warn: WARN, error: ERROR, rows }));
  process.exit(rows.some(r => r.tier === 'error') ? 1 : 0);
}

if (!QUIET) {
  console.log(
    `complexity-scan: warn>=${WARN}  error>=${ERROR}  (${rows.length} files over budget)`
  );
  console.log('');
}
const errors = rows.filter(r => r.tier === 'error');
const warns = rows.filter(r => r.tier === 'warn');
if (errors.length) {
  console.log('ERROR (must split):');
  for (const r of errors)
    console.log(`  ${String(r.lines).padStart(5)}  ${r.path}`);
  console.log('');
}
if (!QUIET && warns.length) {
  console.log('WARN (consider splitting):');
  for (const r of warns)
    console.log(`  ${String(r.lines).padStart(5)}  ${r.path}`);
  console.log('');
}
if (!errors.length && !QUIET) {
  console.log('No error-tier files. All clear.');
}
process.exit(errors.length ? 1 : 0);
