#!/usr/bin/env node
/**
 * largeness-scan: repo "largeness" cost = per-function structural complexity.
 *
 * Metrics (industry standard — see SKILL.md references):
 * - cyclomatic: McCabe decision points + 1 (if/else-if, loops, case, catch,
 *   ternary, &&/||, ??). <=10 simple, 11-20 watch, >20 refactor candidate.
 * - cognitive: SonarSource approximation — +1 per flow break PLUS nesting
 *   increment; &&/|| sequences score once per operator kind run.
 * - lines: function span. warn >=80, error >=150 (matches complexity-scan).
 * - nesting: max block nesting depth. warn >=4, error >=5.
 * - params: parameter count. warn >=6.
 *
 * File score = sum of function cyclomatic (how much logic the file carries).
 * Budgets: warn/error per function; error tier exits 1 (gate-friendly).
 *
 * Usage:
 *   node scripts/largeness-scan.mjs            # human report (top offenders)
 *   node scripts/largeness-scan.mjs --json     # machine-readable
 *   node scripts/largeness-scan.mjs --quiet    # errors only (gate mode)
 *   node scripts/largeness-scan.mjs <path>     # single file/dir
 */
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import ts from 'typescript';

const CONFIG = {
  warn: { cyclomatic: 15, cognitive: 20, lines: 80, nesting: 4, params: 6 },
  error: { cyclomatic: 25, cognitive: 40, lines: 150, nesting: 5 },
  exclude: [
    'src/lib/data/',
    'src/types/',
    'routeTree.gen.ts',
    '.d.ts',
    'src/lib/schemas/', // cohesive Zod: warn-only per token-scan precedent
  ],
  warnOnly: ['src/lib/schemas/'],
};

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const quiet = args.includes('--quiet');
const pathArg = args.find(a => !a.startsWith('--'));

function listFiles() {
  if (pathArg) {
    const st = statSync(pathArg, { throwIfNoEntry: false });
    if (st?.isFile()) return [pathArg];
    return execSync(
      `git ls-files "${pathArg.replace(/\/?$/, '')}/**/*.ts" "${pathArg.replace(/\/?$/, '')}/**/*.tsx"`
    )
      .toString()
      .trim()
      .split('\n')
      .filter(Boolean);
  }
  return (
    execSync('git ls-files "src/**/*.ts" "src/**/*.tsx"')
      .toString()
      .trim()
      .split('\n')
      .filter(Boolean)
      // ls-files reads the index — skip paths deleted in the worktree.
      .filter(f => existsSync(f))
  );
}

const FLOW_OPS = new Set([
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
]);

function analyzeFunction(node, sf) {
  let cyclomatic = 1;
  let cognitive = 0;
  let maxNesting = 0;

  const visit = (n, nesting) => {
    let childNesting = nesting;
    if (ts.isIfStatement(n)) {
      cyclomatic++;
      cognitive += 1 + nesting;
      childNesting = nesting + 1;
      maxNesting = Math.max(maxNesting, childNesting);
    } else if (
      ts.isForStatement(n) ||
      ts.isForInStatement(n) ||
      ts.isForOfStatement(n) ||
      ts.isWhileStatement(n) ||
      ts.isDoStatement(n)
    ) {
      cyclomatic++;
      cognitive += 1 + nesting;
      childNesting = nesting + 1;
      maxNesting = Math.max(maxNesting, childNesting);
    } else if (ts.isCaseClause(n)) {
      cyclomatic++;
      cognitive += 1 + nesting;
    } else if (ts.isCatchClause(n)) {
      cyclomatic++;
      cognitive += 1 + nesting;
      childNesting = nesting + 1;
      maxNesting = Math.max(maxNesting, childNesting);
    } else if (ts.isConditionalExpression(n)) {
      cyclomatic++;
      cognitive += 1 + nesting;
    } else if (ts.isBinaryExpression(n) && FLOW_OPS.has(n.operatorToken.kind)) {
      cyclomatic++;
      // cognitive: count a run of same-kind operators once
      if (!(
        ts.isBinaryExpression(n.parent) &&
        n.parent.operatorToken.kind === n.operatorToken.kind
      )) {
        cognitive++;
      }
    } else if (ts.isBlock(n)) {
      // bare nesting blocks still deepen context for cognitive purposes
      childNesting = nesting;
    }
    ts.forEachChild(n, c => visit(c, childNesting));
  };
  if (node.body) ts.forEachChild(node.body, c => visit(c, 0));

  const start = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line;
  const end = sf.getLineAndCharacterOfPosition(node.getEnd()).line;
  let name = node.name?.getText(sf) ?? '(anonymous)';
  if (
    !node.name &&
    ts.isVariableDeclaration(node.parent) &&
    ts.isIdentifier(node.parent.name)
  ) {
    name = node.parent.name.getText(sf);
  }
  return {
    name,
    line: start + 1,
    lines: end - start + 1,
    cyclomatic,
    cognitive,
    nesting: maxNesting,
    params: node.parameters.length,
  };
}

function analyzeFile(file) {
  const src = readFileSync(file, 'utf8');
  const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, kind);
  const fns = [];
  const visit = n => {
    if (
      (ts.isFunctionDeclaration(n) ||
        ts.isFunctionExpression(n) ||
        ts.isArrowFunction(n) ||
        ts.isMethodDeclaration(n)) &&
      n.body &&
      ts.isBlock(n.body)
    ) {
      fns.push(analyzeFunction(n, sf));
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return fns;
}

const files = listFiles().filter(f => !CONFIG.exclude.some(x => f.includes(x)));
const warnOnlyFiles = listFiles().filter(f =>
  CONFIG.warnOnly.some(x => f.includes(x))
);

const allFnRows = [];
const fileRows = [];
for (const f of [...files, ...warnOnlyFiles]) {
  const fns = analyzeFile(f);
  const warnOnly = CONFIG.warnOnly.some(x => f.includes(x));
  for (const fn of fns) allFnRows.push({ file: f, warnOnly, ...fn });
  if (fns.length) {
    fileRows.push({
      file: f,
      functions: fns.length,
      cyclomaticSum: fns.reduce((s, x) => s + x.cyclomatic, 0),
      maxCyclomatic: Math.max(...fns.map(x => x.cyclomatic)),
      maxCognitive: Math.max(...fns.map(x => x.cognitive)),
      maxLines: Math.max(...fns.map(x => x.lines)),
    });
  }
}

const w = CONFIG.warn;
const e = CONFIG.error;
const tierOf = fn => {
  // error = genuinely hard to reason about: very branchy, very nested, or
  // long AND branchy (long-but-flat JSX stays warn-only).
  const over =
    !fn.warnOnly &&
    (fn.cyclomatic >= e.cyclomatic ||
      fn.cognitive >= e.cognitive ||
      fn.nesting >= e.nesting ||
      (fn.lines >= 200 && fn.cyclomatic >= 20));
  const warn =
    fn.cyclomatic >= w.cyclomatic ||
    fn.cognitive >= w.cognitive ||
    fn.lines >= w.lines ||
    fn.nesting >= w.nesting ||
    fn.params >= w.params;
  return { over: over && !fn.warnOnly, warn };
};
const errors = allFnRows.filter(fn => tierOf(fn).over);
const warnings = allFnRows.filter(fn => !tierOf(fn).over && tierOf(fn).warn);

allFnRows.sort(
  (a, b) => b.cognitive - a.cognitive || b.cyclomatic - a.cyclomatic
);
fileRows.sort((a, b) => b.cyclomaticSum - a.cyclomaticSum);

const summary = {
  files: files.length + warnOnlyFiles.length,
  functions: allFnRows.length,
  cyclomaticTotal: allFnRows.reduce((s, f) => s + f.cyclomatic, 0),
  avgCyclomatic: +(
    allFnRows.reduce((s, f) => s + f.cyclomatic, 0) / (allFnRows.length || 1)
  ).toFixed(2),
  avgCognitive: +(
    allFnRows.reduce((s, f) => s + f.cognitive, 0) / (allFnRows.length || 1)
  ).toFixed(2),
  overError: errors.length,
  overWarn: warnings.length,
};

if (asJson) {
  console.log(
    JSON.stringify(
      {
        summary,
        errors,
        warnings,
        topFunctions: allFnRows.slice(0, 50),
        topFiles: fileRows.slice(0, 50),
      },
      null,
      2
    )
  );
  process.exit(errors.length ? 1 : 0);
}

if (!quiet) {
  console.log(
    `largeness-scan: ${summary.files} files, ${summary.functions} functions, ` +
      `cyclomatic total ${summary.cyclomaticTotal} (avg ${summary.avgCyclomatic}/fn, avg cognitive ${summary.avgCognitive}/fn)`
  );
  console.log(
    `budgets: warn cc>=${w.cyclomatic}/cog>=${w.cognitive}/lines>=${w.lines}/nest>=${w.nesting}  error cc>=${e.cyclomatic}/cog>=${e.cognitive}/lines>=${e.lines}/nest>=${e.nesting}\n`
  );
  console.log('TOP FUNCTIONS (by cognitive complexity):');
  for (const fn of allFnRows.slice(0, 25)) {
    console.log(
      `  cog ${String(fn.cognitive).padStart(3)}  cc ${String(fn.cyclomatic).padStart(3)}  ` +
        `${String(fn.lines).padStart(4)}L  nest ${fn.nesting}  ${fn.name.slice(0, 36).padEnd(36)} ${fn.file}:${fn.line}`
    );
  }
  console.log('\nTOP FILES (by cyclomatic sum):');
  for (const fr of fileRows.slice(0, 15)) {
    console.log(
      `  sum ${String(fr.cyclomaticSum).padStart(4)}  max ${String(fr.maxCyclomatic).padStart(3)}  ` +
        `${String(fr.functions).padStart(3)} fns  ${fr.file}`
    );
  }
}
if (errors.length) {
  console.log(`\nERROR tier: ${errors.length} function(s) over budget:`);
  for (const fn of errors.slice(0, 20)) {
    console.log(
      `  cc ${fn.cyclomatic} cog ${fn.cognitive} ${fn.lines}L  ${fn.name}  ${fn.file}:${fn.line}`
    );
  }
  console.log('\nlargeness-scan: FAIL');
  process.exit(1);
}
if (!quiet)
  console.log(`\nNo error-tier functions. ${warnings.length} in warn tier.`);
process.exit(0);
