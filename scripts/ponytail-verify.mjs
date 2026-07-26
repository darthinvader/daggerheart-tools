#!/usr/bin/env node
/**
 * ponytail-verify.mjs — single "is everything fine?" gate for repo health.
 *
 * Runs the ponytail-audit health probes in one pass and reports a unified
 * pass/fail. Designed to be cheap (<10s) so it can run after every batch and
 * before shipping. Use `pnpm check` for the full build gate; this script
 * covers the *agent-maintainability* axes that tsc/ESLint/build do not.
 *
 * Probes:
 *   1. knip            — dead exports, unused files/deps (must be clean)
 *   2. token-scan     — no source file over the error-tier token budget
 *   3. orphan-scan     — zero-importer source files (file-routes excluded)
 *   4. barrel audit    — `export * from` hubs + single-source re-export shells
 *
 * Exit codes:
 *   0  all probes green (warnings allowed)
 *   1  one or more probes failed
 *
 * Usage:
 *   node scripts/ponytail-verify.mjs           # full report
 *   node scripts/ponytail-verify.mjs --quiet   # only failures
 */
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(import.meta.url), '..', '..');
const SRC = join(ROOT, 'src');
const QUIET = process.argv.slice(2).includes('--quiet');

function log(line) {
  if (QUIET && !line.startsWith('❌') && !line.startsWith('FAIL')) return;
  console.log(line);
}

// --- Probe 1: knip -------------------------------------------------------
function runKnip() {
  return new Promise(resolve => {
    const child = spawn('pnpm', ['exec', 'knip', '--no-exit-code'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      cwd: ROOT,
    });
    let out = '';
    child.stdout.on('data', d => (out += d.toString()));
    child.stderr.on('data', d => (out += d.toString()));
    child.on('close', code => {
      const clean = code === 0 && out.trim() === '';
      resolve({
        name: 'knip',
        ok: clean,
        detail: clean ? 'no unused exports/files/deps' : out.trim(),
      });
    });
  });
}

// --- Probe 2: token-scan (authoritative LLM token budget) ----------------
// Replaces line-count as the per-file budget. Uses gpt-tokenizer o200k_base
// as a proxy for Claude (±10% absolute, accurate ranking + gates).
function runTokenScan() {
  return new Promise(resolve => {
    const child = spawn('node', ['scripts/token-scan.mjs', '--quiet'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      cwd: ROOT,
    });
    let out = '';
    child.stdout.on('data', d => (out += d.toString()));
    child.stderr.on('data', d => (out += d.toString()));
    child.on('close', code => {
      resolve({
        name: 'tokens',
        ok: code === 0,
        detail:
          code === 0 ? 'no error-tier files (>=12000 tokens)' : out.trim(),
      });
    });
  });
}

// --- Probe 3: orphan scan (delegates to ponytail-orphan-scan.mjs) --------
// File-routes (under src/routes/) are imported by the generated route tree,
// not by grep-able imports, so they're expected false positives — only
// non-route, non-.d.ts source files with zero importers are failures.
function walkTs(dir, acc) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walkTs(full, acc);
    else if (/\.(ts|tsx)$/.test(entry)) acc.push(full);
  }
}

function runOrphanScan() {
  return new Promise(resolve => {
    const child = spawn('node', ['scripts/ponytail-orphan-scan.mjs'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      cwd: ROOT,
    });
    let out = '';
    child.stdout.on('data', d => (out += d.toString()));
    child.stderr.on('data', d => (out += d.toString()));
    child.on('close', () => {
      const real = out
        .split('\n')
        .map(l => l.trim())
        .filter(l => /^\d+\s+src\//.test(l))
        .map(l => l.split(/\s+/).slice(1, -2).join(' '))
        .filter(p => p && !p.endsWith('.d.ts') && !p.startsWith('src/routes/'));
      resolve({
        name: 'orphans',
        ok: real.length === 0,
        detail: real.length
          ? `${real.length} real zero-importer files:\n  ${real.join('\n  ')}`
          : 'no zero-importer source files (routes/.d.ts excluded)',
      });
    });
  });
}
// --- Probe 4: barrel audit (export * from + single-source shells) --------
function runBarrelAudit() {
  const all = [];
  walkTs(SRC, all);
  const exportStar = [];
  const singleSourceShells = [];
  for (const file of all) {
    const text = readFileSync(file, 'utf8');
    const rel = relative(ROOT, file).replaceAll('\\', '/');
    // `export * from` in src/lib/data/** is an accepted pattern — SRD data
    // files are single-concern and AI-greppable; named re-exports would be
    // 30+ lines of churn for no search benefit.
    if (
      !rel.startsWith('src/lib/data/') &&
      text.match(/^\s*export\s*\*\s*from\s*['"]/m)
    ) {
      exportStar.push(rel);
    }
    // single-source re-export shell: a NON-index file that ONLY re-exports from
    // one other file (e.g. `X.tsx` → `X.parts.tsx`). Folder `index.ts` files
    // re-exporting a public entry are a legitimate public-API pattern, not
    // indirection, so they're exempt.
    const isIndex = /(^|\/)index\.(ts|tsx)$/.test(rel);
    const reExports = [
      ...text.matchAll(
        /^\s*export\s*(?:\*|\{[^}]*\})\s*from\s*['"]([^'"]+)['"]/gm
      ),
    ];
    const nonExportLines = text
      .split('\n')
      .filter(
        l =>
          l.trim() &&
          !l.trim().startsWith('//') &&
          !l.trim().startsWith('*') &&
          !l.trim().startsWith('/*') &&
          !l.match(/^\s*export/) &&
          !l.startsWith('}')
      ).length;
    if (!isIndex && reExports.length === 1 && nonExportLines === 0) {
      singleSourceShells.push(rel);
    }
  }
  return {
    name: 'barrels',
    ok: exportStar.length === 0, // single-source shells are warnings, not failures
    detail: {
      exportStar,
      singleSourceShells,
    },
  };
}

// --- Probe 5: largeness (per-function structural complexity) --------------
function runLargenessScan() {
  return new Promise(resolve => {
    const child = spawn('node', ['scripts/largeness-scan.mjs', '--quiet'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      cwd: ROOT,
    });
    let out = '';
    child.stdout.on('data', d => (out += d.toString()));
    child.stderr.on('data', d => (out += d.toString()));
    child.on('close', code => {
      resolve({
        name: 'largeness',
        ok: code === 0,
        detail:
          code === 0
            ? 'no error-tier functions (cc>=25 / cog>=40 / nest>=5)'
            : out.trim(),
      });
    });
  });
}

// --- Probe 6: dependency-cruiser (circular deps, js-in-src) ----------------
function runDepcruise() {
  return new Promise(resolve => {
    const child = spawn(
      'pnpm',
      ['exec', 'depcruise', '--config', '.dependency-cruiser.cjs', 'src'],
      { stdio: ['ignore', 'pipe', 'pipe'], cwd: ROOT }
    );
    let out = '';
    child.stdout.on('data', d => (out += d.toString()));
    child.stderr.on('data', d => (out += d.toString()));
    child.on('close', code => {
      resolve({
        name: 'depcruise',
        ok: code === 0,
        detail:
          code === 0
            ? 'no circular dependencies, no js-in-src'
            : out.trim().split('\n').slice(-12).join('\n'),
      });
    });
  });
}

const probes = await Promise.all([
  runKnip(),
  runTokenScan(),
  runOrphanScan(),
  runBarrelAudit(),
  runLargenessScan(),
  runDepcruise(),
]);

log('');
log('ponytail-verify: agent-maintainability health check');
log('');
let failed = 0;
for (const p of probes) {
  if (p.name === 'barrels') {
    const { exportStar, singleSourceShells } = p.detail;
    if (exportStar.length) {
      log(
        `❌ FAIL  barrels: ${exportStar.length} \`export * from\` hubs (AI can't resolve symbols)`
      );
      for (const f of exportStar) log(`        ${f}`);
      failed++;
    } else {
      log(`✅ PASS  barrels: no \`export * from\` hubs`);
    }
    if (singleSourceShells.length) {
      log(
        `   WARN  ${singleSourceShells.length} single-source re-export shells (consider direct imports):`
      );
      for (const f of singleSourceShells) log(`        ${f}`);
    }
  } else if (p.ok) {
    log(`✅ PASS  ${p.name}: ${p.detail}`);
  } else {
    log(`❌ FAIL  ${p.name}:`);
    log(
      p.detail
        .split('\n')
        .map(l => '        ' + l)
        .join('\n')
    );
    failed++;
  }
}
log('');
if (failed) {
  log(`❌ ponytail-verify: ${failed} probe(s) failed`);
  process.exit(1);
}
log('✅ ponytail-verify: all probes green');
process.exit(0);
