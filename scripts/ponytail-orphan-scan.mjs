#!/usr/bin/env node
/**
 * Orphan source file scan for ponytail-audit Phase 1.
 * Builds an import index from src/tests/app/scripts, then lists src files
 * never referenced (including via barrel paths without /index).
 *
 * Usage: node scripts/ponytail-orphan-scan.mjs
 * Note: knip remains authoritative; this is a fast supplemental probe.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'src');
const SCAN_ROOTS = ['src', 'tests', 'app', 'scripts'].map(d =>
  path.join(ROOT, d)
);

const IMPORT_RE =
  /(?:import|export)\s+(?:type\s+)?(?:[\w*{}\s,]+\s+from\s+)?['"]([^'"]+)['"]|import\s*\(['"]([^'"]+)['"]\)/g;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.next') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (
      /\.(tsx?)$/.test(entry.name) &&
      !full.includes('routeTree.gen.ts')
    ) {
      out.push(full);
    }
  }
  return out;
}

function toAlias(absFile) {
  const rel = path.relative(ROOT, absFile).replace(/\\/g, '/');
  if (!rel.startsWith('src/')) return null;
  return '@/' + rel.replace(/\.tsx?$/, '').replace(/\/index$/, '');
}

function resolveImport(fromFile, spec) {
  if (spec.startsWith('@/')) {
    const base = path.join(ROOT, 'src', spec.slice(2));
    return resolveModule(base);
  }
  if (spec.startsWith('.')) {
    return resolveModule(path.resolve(path.dirname(fromFile), spec));
  }
  return null;
}

function resolveModule(base) {
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return path.normalize(c);
  }
  return null;
}

const allFiles = SCAN_ROOTS.flatMap(root => walk(root));
const srcFiles = walk(SRC);
const referenced = new Set();

for (const file of allFiles) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(IMPORT_RE)) {
    const spec = match[1] ?? match[2];
    if (!spec || spec.startsWith('node:')) continue;
    const resolved = resolveImport(file, spec);
    if (resolved) referenced.add(resolved);
  }
}

// Route tree and vite env are special
referenced.add(path.normalize(path.join(ROOT, 'src/vite-env.d.ts')));

// TanStack file routes — referenced from routeTree.gen.ts (not scanned here)
for (const file of srcFiles) {
  const rel = path.relative(SRC, file).replace(/\\/g, '/');
  if (
    /^routes\/[^/]+\.tsx$/.test(rel) ||
    /^routes\/[^/]+\/[^/]+\.tsx$/.test(rel)
  ) {
    referenced.add(path.normalize(file));
  }
}

const orphans = srcFiles
  .filter(f => !referenced.has(path.normalize(f)))
  .map(file => ({
    file,
    lines: fs.readFileSync(file, 'utf8').split('\n').length,
    alias: toAlias(file),
  }))
  .sort((a, b) => b.lines - a.lines);

for (const { lines, file, alias } of orphans) {
  console.log(
    `${String(lines).padStart(5)}  ${path.relative(ROOT, file)}  ${alias ?? ''}`
  );
}
console.log(
  `\n${orphans.length} orphan(s) under src/ (${srcFiles.length} total)`
);
