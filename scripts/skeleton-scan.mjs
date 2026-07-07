#!/usr/bin/env node
/**
 * skeleton-scan.mjs — AST skeleton + on-demand-hydration generator.
 *
 * Why: token-scan.mjs measures cost; this tool buys comprehension leverage.
 * An agent reading a 2000-token file usually only needs its shape — imports,
 * types, and signatures — to navigate, grep, or plan. Feeding it the skeleton
 * (signatures + elided bodies) lets it see the whole API surface at ~1/5 the
 * tokens, then re-read the one file it actually edits to hydrate a body.
 * This *improves* comprehension: the agent sees structure it could not see if
 * the full file blew its context budget. Bodies are never silently dropped —
 * each elision leaves an `/* … elided … *‍/` marker plus the symbol name
 * (visible in the signature above), so the expand handle = (file, symbol).
 *
 * Safe by construction: never drops a top-level declaration, signature, type,
 * interface, enum, or import. Only function/method/constructor/accessor/arrow
 * *block bodies* are elided. Identifier names, types, and JSDoc are preserved
 * (same rule as ponytail-tokens: names are how agents grep; never shorten).
 *
 * Uses the project's typescript compiler (real AST, not regex). Tokenizer is
 * gpt-tokenizer o200k_base — same as token-scan.mjs, so ratios are comparable.
 *
 * Usage:
 *   node scripts/skeleton-scan.mjs <file>              # print skeleton of one file
 *   node scripts/skeleton-scan.mjs <file> --ratio      # full→skeleton token ratio
 *   node scripts/skeleton-scan.mjs <dir>  --map        # repo map: file → exported symbols
 *   node scripts/skeleton-scan.mjs <file> --out skel.ts
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'fs';
import { resolve, join, relative, dirname } from 'path';
import { fileURLToPath } from 'url';
import ts from 'typescript';
import { encode } from 'gpt-tokenizer/encoding/o200k_base';

const ROOT = resolve(fileURLToPath(import.meta.url), '..', '..');
const argv = process.argv.slice(2).filter(a => a !== '--');
const VALUE_FLAGS = new Set(['--out', '--select', '--budget', '--chat']);
const args = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) {
    if (VALUE_FLAGS.has(a)) i++;
    continue;
  }
  args.push(a);
}
const flags = new Set(argv.filter(a => a.startsWith('--')));
const flagVal = name => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : null;
};
const OUT = flagVal('--out');
const SELECT = flagVal('--select');
const BUDGET = Number(flagVal('--budget')) || 6000;
const CHAT = flagVal('--chat'); // comma-sep files being edited (Aider-style seed)
const target = args[0] ?? 'src';

const isTsx = f => f.endsWith('.tsx');
function statSafe(p) {
  try {
    return statSync(p);
  } catch {
    return null;
  }
}

const ELIDED = ' … elided … ';
const elidedBlock = () => {
  // Empty statement is the carrier for the synthetic comment (the printer
  // emits synthetic leading comments on statements, not on bare blocks).
  const stmt = ts.factory.createEmptyStatement();
  ts.addSyntheticLeadingComment(
    stmt,
    ts.SyntaxKind.MultiLineCommentTrivia,
    ELIDED,
    true
  );
  return ts.factory.createBlock([stmt], true);
};

function elideBody(node) {
  if (!node.body || !ts.isBlock(node.body)) return node;
  const b = elidedBlock();
  if (ts.isFunctionDeclaration(node))
    return ts.factory.updateFunctionDeclaration(
      node,
      node.modifiers,
      node.asteriskToken,
      node.name,
      node.typeParameters,
      node.parameters,
      node.type,
      b
    );
  if (ts.isMethodDeclaration(node))
    return ts.factory.updateMethodDeclaration(
      node,
      node.modifiers,
      node.asteriskToken,
      node.name,
      node.questionToken,
      node.typeParameters,
      node.parameters,
      node.type,
      b
    );
  if (ts.isConstructorDeclaration(node))
    return ts.factory.updateConstructorDeclaration(
      node,
      node.modifiers,
      node.parameters,
      b
    );
  if (ts.isGetAccessorDeclaration(node))
    return ts.factory.updateGetAccessorDeclaration(
      node,
      node.modifiers,
      node.name,
      node.parameters,
      node.type,
      b
    );
  if (ts.isSetAccessorDeclaration(node))
    return ts.factory.updateSetAccessorDeclaration(
      node,
      node.modifiers,
      node.name,
      node.parameters,
      b
    );
  if (ts.isFunctionExpression(node))
    return ts.factory.updateFunctionExpression(
      node,
      node.modifiers,
      node.asteriskToken,
      node.name,
      node.typeParameters,
      node.parameters,
      node.type,
      b
    );
  if (ts.isArrowFunction(node))
    return ts.factory.updateArrowFunction(
      node,
      node.modifiers,
      node.typeParameters,
      node.parameters,
      node.type,
      node.equalsGreaterThanToken,
      b
    );
  return node;
}

// ts has no updateFunctionLike; dispatch by node kind.
function visit(node) {
  if (
    ts.isFunctionDeclaration(node) ||
    ts.isMethodDeclaration(node) ||
    ts.isConstructorDeclaration(node) ||
    ts.isGetAccessorDeclaration(node) ||
    ts.isSetAccessorDeclaration(node) ||
    ts.isFunctionExpression(node) ||
    ts.isArrowFunction(node)
  ) {
    return elideBody(node);
  }
  return node;
}

const transformer = context => rootNode =>
  ts.visitNode(rootNode, function next(node) {
    const visited = visit(node);
    return ts.visitEachChild(visited, next, context);
  });

function skeletonize(fileName, src) {
  const isTsx = fileName.endsWith('.tsx');
  const sf = ts.createSourceFile(
    fileName,
    src,
    ts.ScriptTarget.Latest,
    true,
    isTsx ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  const result = ts.transform(sf, [transformer]);
  const printer = ts.createPrinter({
    newLine: ts.NewLineKind.LineFeed,
    removeComments: false,
  });
  const out = printer.printFile(result.transformed[0]);
  result.dispose();
  return out;
}

function walk(dir, acc) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === '.next' || entry.startsWith('.'))
      continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, acc);
    else if (/\.(ts|tsx)$/.test(entry)) acc.push(full);
  }
}

function exportedSymbols(fileName, src) {
  const isTsx = fileName.endsWith('.tsx');
  const sf = ts.createSourceFile(
    fileName,
    src,
    ts.ScriptTarget.Latest,
    true,
    isTsx ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  const syms = [];
  for (const s of sf.statements) {
    const exported = (s.modifiers ?? []).some(
      m => m.kind === ts.SyntaxKind.ExportKeyword
    );
    if (!exported) continue;
    let name = '';
    let kind;
    if (ts.isVariableStatement(s)) {
      name = s.declarationList.declarations
        .map(d => d.name.getText(sf))
        .join(', ');
      if (!name) continue;
      kind = 'const';
    } else if (
      ts.isFunctionDeclaration(s) ||
      ts.isClassDeclaration(s) ||
      ts.isInterfaceDeclaration(s) ||
      ts.isTypeAliasDeclaration(s) ||
      ts.isEnumDeclaration(s)
    ) {
      name = s.name?.text ?? 'default';
      kind = ts.SyntaxKind[s.kind].replace('Declaration', '');
    } else {
      continue;
    }
    syms.push(`${kind}:${name}`);
  }
  return syms;
}

function ratioRow(full, skel) {
  return { full: encode(full).length, skel: encode(skel).length };
}

// --- symbol-graph selection (mincut-context style) ---------------------
// Build a file-level import graph via the TS AST, rank files with PageRank,
// then given a query (path fragment OR a declared/exported symbol name) pick
// seed files and greedily grow the smallest set of skeletons that fits a token
// budget. Candidates are scored by seed proximity + PageRank + cohesion (share
// of the candidate's imports already in the selection), so adding a file tends
// to turn boundary import edges into internal edges — i.e. minimal dangling
// references. The agent gets the smallest provably-relevant context, not the
// whole directory tree skeletonized.

function resolveSpec(fromFile, spec) {
  if (!spec) return null;
  let base;
  if (spec.startsWith('@/')) base = join(ROOT, 'src', spec.slice(2));
  else if (spec.startsWith('./') || spec.startsWith('../'))
    base = resolve(dirname(fromFile), spec);
  else return null; // external bare specifier — not a local file
  for (const c of [
    base + '.ts',
    base + '.tsx',
    join(base, 'index.ts'),
    join(base, 'index.tsx'),
  ]) {
    if (statSafe(c)?.isFile()) return c;
  }
  return null;
}

function importSpecs(fileName, src) {
  const sf = ts.createSourceFile(
    fileName,
    src,
    ts.ScriptTarget.Latest,
    true,
    isTsx(fileName) ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  const specs = [];
  for (const s of sf.statements) {
    if (ts.isImportDeclaration(s) && ts.isStringLiteral(s.moduleSpecifier))
      specs.push(s.moduleSpecifier.text);
    else if (
      ts.isExportDeclaration(s) &&
      s.moduleSpecifier &&
      ts.isStringLiteral(s.moduleSpecifier)
    )
      specs.push(s.moduleSpecifier.text);
  }
  return specs;
}

/** Local import binding name → resolved absolute file path. */
function importBindings(fileName, src) {
  const sf = ts.createSourceFile(
    fileName,
    src,
    ts.ScriptTarget.Latest,
    true,
    isTsx(fileName) ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  const bindings = new Map();
  for (const s of sf.statements) {
    if (!ts.isImportDeclaration(s) || !ts.isStringLiteral(s.moduleSpecifier))
      continue;
    const target = resolveSpec(fileName, s.moduleSpecifier.text);
    if (!target) continue;
    const clause = s.importClause;
    if (!clause) continue;
    if (clause.name) bindings.set(clause.name.text, target);
    const nb = clause.namedBindings;
    if (!nb) continue;
    if (ts.isNamespaceImport(nb)) bindings.set(nb.name.text, target);
    else if (ts.isNamedImports(nb)) {
      for (const el of nb.elements) bindings.set(el.name.text, target);
    }
  }
  return bindings;
}

/** Files referenced by call/new on imported bindings (call-graph edges). */
function callTargets(fileName, src, bindings) {
  if (!bindings.size) return new Set();
  const sf = ts.createSourceFile(
    fileName,
    src,
    ts.ScriptTarget.Latest,
    true,
    isTsx(fileName) ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  const targets = new Set();
  const addFromExpr = expr => {
    if (ts.isIdentifier(expr)) {
      const t = bindings.get(expr.text);
      if (t && t !== fileName) targets.add(t);
    } else if (
      ts.isPropertyAccessExpression(expr) &&
      ts.isIdentifier(expr.expression)
    ) {
      const t = bindings.get(expr.expression.text);
      if (t && t !== fileName) targets.add(t);
    }
  };
  const visit = node => {
    if (ts.isCallExpression(node)) addFromExpr(node.expression);
    else if (ts.isNewExpression(node) && node.expression)
      addFromExpr(node.expression);
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return targets;
}

function declaredNames(fileName, src) {
  const sf = ts.createSourceFile(
    fileName,
    src,
    ts.ScriptTarget.Latest,
    true,
    isTsx(fileName) ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  const names = [];
  for (const s of sf.statements) {
    if (ts.isVariableStatement(s)) {
      for (const d of s.declarationList.declarations)
        names.push(d.name.getText(sf));
    } else if (
      ts.isFunctionDeclaration(s) ||
      ts.isClassDeclaration(s) ||
      ts.isInterfaceDeclaration(s) ||
      ts.isTypeAliasDeclaration(s) ||
      ts.isEnumDeclaration(s)
    ) {
      if (s.name) names.push(s.name.text);
    }
  }
  return names;
}

function buildGraph(dir) {
  const files = [];
  walk(dir, files);
  const edges = new Map();
  const nameIndex = new Map();
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    const bindings = importBindings(f, src);
    const tos = new Set();
    for (const sp of importSpecs(f, src)) {
      const t = resolveSpec(f, sp);
      if (t) tos.add(t);
    }
    for (const t of callTargets(f, src, bindings)) tos.add(t);
    edges.set(f, tos);
    for (const nm of declaredNames(f, src)) {
      if (!nameIndex.has(nm)) nameIndex.set(nm, new Set());
      nameIndex.get(nm).add(f);
    }
  }
  return { files, edges, nameIndex };
}

function pageRank(nodes, edges, damping = 0.85, iters = 30) {
  const n = nodes.length;
  if (!n) return new Map();
  let pr = new Map(nodes.map(nd => [nd, 1 / n]));
  const outDeg = new Map(nodes.map(nd => [nd, 0]));
  for (const [from, tos] of edges) outDeg.set(from, tos.size);
  for (let it = 0; it < iters; it++) {
    const next = new Map(nodes.map(nd => [nd, (1 - damping) / n]));
    for (const [from, tos] of edges) {
      const d = outDeg.get(from) || 0;
      if (!d) {
        for (const nd of nodes)
          next.set(nd, next.get(nd) + (damping * pr.get(from)) / n);
        continue;
      }
      for (const t of tos)
        next.set(t, next.get(t) + (damping * pr.get(from)) / d);
    }
    pr = next;
  }
  return pr;
}

function hopDistances(seeds, edges, files) {
  const dist = new Map();
  const q = [];
  for (const s of seeds) {
    dist.set(s, 0);
    q.push(s);
  }
  const rev = new Map(files.map(f => [f, []]));
  for (const [from, tos] of edges) for (const t of tos) rev.get(t).push(from);
  while (q.length) {
    const cur = q.shift();
    const d = dist.get(cur);
    const neighbors = [...(edges.get(cur) ?? []), ...(rev.get(cur) ?? [])];
    for (const nb of neighbors)
      if (!dist.has(nb)) {
        dist.set(nb, d + 1);
        q.push(nb);
      }
  }
  return dist;
}

function runSelect(query, budget, dir, chatFiles = []) {
  const { files, edges, nameIndex } = buildGraph(dir);
  if (!files.length) {
    console.error(`No .ts/.tsx files under ${relative(ROOT, dir) || dir}`);
    process.exit(1);
  }
  const pr = pageRank(files, edges);
  const maxPr = Math.max(...pr.values(), 1e-9);
  const seeds = new Set();
  // Chat files (the ones being edited) seed personalized PageRank first, so
  // their import cone ranks highest — Aider-style context selection.
  for (const cf of chatFiles) {
    const abs = resolve(ROOT, cf).replaceAll('\\', '/');
    if (files.includes(abs)) seeds.add(abs);
  }
  const q = (query ?? '').toLowerCase();
  if (q) {
    for (const f of files) if (f.toLowerCase().includes(q)) seeds.add(f);
    for (const [nm, fs] of nameIndex)
      if (nm.toLowerCase().includes(q)) for (const f of fs) seeds.add(f);
  }
  if (!seeds.size) {
    console.error(
      `No files match "--select ${query}" (matched against path or any declared symbol name).`
    );
    process.exit(1);
  }
  const dist = hopDistances(seeds, edges, files);
  const cache = new Map(); // file -> { sk, tok }
  const skelOf = f => {
    if (!cache.has(f)) {
      const src = readFileSync(f, 'utf8');
      const sk = skeletonize(f, src);
      cache.set(f, { sk, tok: encode(sk).length });
    }
    return cache.get(f);
  };

  const selected = new Set();
  let used = 0;
  const seedList = [...seeds].sort();
  for (const s of seedList) {
    const { tok } = skelOf(s);
    selected.add(s);
    used += tok;
  }
  const cand = new Set();
  for (const [f, d] of dist) if (d <= 2) cand.add(f);
  const importsOf = f => edges.get(f) ?? new Set();
  const cohesion = f => {
    const imp = importsOf(f);
    if (!imp.size) return 0;
    let inSel = 0;
    for (const t of imp) if (selected.has(t)) inSel++;
    return inSel / imp.size;
  };

  const order = [];
  while (used < budget) {
    let best = null;
    let bestScore = -1;
    for (const c of cand) {
      if (selected.has(c)) continue;
      const { tok } = skelOf(c);
      if (used + tok > budget) continue;
      const d = dist.get(c) ?? 99;
      const prox = d === 0 ? 1 : 1 / (1 + d);
      const score = 0.5 * prox + 0.3 * (pr.get(c) / maxPr) + 0.2 * cohesion(c);
      if (score > bestScore) {
        bestScore = score;
        best = c;
      }
    }
    if (!best) break;
    selected.add(best);
    used += skelOf(best).tok;
    order.push(best);
  }

  let internal = 0;
  let boundary = 0;
  for (const [from, tos] of edges)
    for (const t of tos) {
      if (selected.has(from) && selected.has(t)) internal++;
      else if (selected.has(from) || selected.has(t)) boundary++;
    }

  const seedRel = seedList.map(s => relative(ROOT, s).replaceAll('\\', '/'));
  const pct = ((used / budget) * 100).toFixed(0);
  console.log(
    `select "${query ?? '(chat-seeded)'}" | budget ${budget} | seeds ${seeds.size} (${seedRel.join(', ')})`
  );
  console.log(
    `selected ${selected.size} files | ${used} tok (${pct}% of budget) | import edges: ${internal} internal / ${boundary} boundary (dangling)`
  );
  console.log('');

  const byHop = [...selected].sort((a, b) => {
    const da = dist.get(a) ?? 99;
    const db = dist.get(b) ?? 99;
    return da - db || a.localeCompare(b);
  });
  for (const f of byHop) {
    const { sk, tok } = skelOf(f);
    const rel = relative(ROOT, f).replaceAll('\\', '/');
    const d = dist.get(f) ?? 0;
    const tag = d === 0 ? 'seed' : `hop${d}`;
    console.log(`=== ${rel}  [${tag}, ${tok} tok] ===`);
    process.stdout.write(sk);
    if (!sk.endsWith('\n')) process.stdout.write('\n');
    console.log('');
  }
}

function main() {
  const abs = resolve(ROOT, target);

  if (SELECT || CHAT) {
    const stSelect = statSafe(abs);
    const chatFiles = CHAT
      ? CHAT.split(',')
          .map(s => s.trim())
          .filter(Boolean)
      : [];
    runSelect(
      SELECT,
      BUDGET,
      stSelect?.isDirectory() ? abs : resolve(ROOT, 'src'),
      chatFiles
    );
    return;
  }

  const st = statSync(abs);

  if (flags.has('--map')) {
    const files = [];
    if (st.isDirectory()) walk(abs, files);
    else files.push(abs);
    for (const f of files.sort()) {
      const rel = relative(ROOT, f).replaceAll('\\', '/');
      const syms = exportedSymbols(f, readFileSync(f, 'utf8'));
      console.log(`${rel}  [${syms.join(', ')}]`);
    }
    return;
  }

  if (st.isDirectory()) {
    const files = [];
    walk(abs, files);
    let tFull = 0,
      tSkel = 0,
      n = 0;
    for (const f of files.sort()) {
      const src = readFileSync(f, 'utf8');
      const skel = skeletonize(f, src);
      const r = ratioRow(src, skel);
      tFull += r.full;
      tSkel += r.skel;
      n++;
      const rel = relative(ROOT, f).replaceAll('\\', '/');
      console.log(
        `${String(r.full).padStart(6)} → ${String(r.skel).padStart(6)}  (${((r.skel / r.full) * 100).toFixed(0)}%)  ${rel}`
      );
    }
    console.log(
      `\nTOTAL ${n} files: ${tFull} → ${tSkel} tokens (${((tSkel / tFull) * 100).toFixed(0)}%, saved ${tFull - tSkel})`
    );
    return;
  }

  const src = readFileSync(abs, 'utf8');
  const skel = skeletonize(abs, src);
  const r = ratioRow(src, skel);
  if (flags.has('--ratio')) {
    console.log(
      `${relative(ROOT, abs)}: ${r.full} → ${r.skel} tokens (${((r.skel / r.full) * 100).toFixed(0)}%, saved ${r.full - r.skel})`
    );
    return;
  }
  if (OUT) {
    writeFileSync(OUT, skel);
    console.log(
      `wrote ${OUT} (${r.full} → ${r.skel} tokens, ${((r.skel / r.full) * 100).toFixed(0)}%)`
    );
  } else {
    process.stdout.write(skel);
  }
}

main();
