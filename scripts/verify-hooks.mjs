#!/usr/bin/env node
//
// Verify token-leverage hooks/scripts respond correctly (run after Reload Window).
//
import { spawnSync } from 'child_process';
import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { fileURLToPath } from 'url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');

function run(cmd, args, stdin) {
  const r = spawnSync(cmd, args, {
    cwd: ROOT,
    input: stdin,
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
  });
  return { code: r.status ?? 1, out: (r.stdout || '') + (r.stderr || '') };
}

const checks = [];

function ok(name, pass, detail = '') {
  checks.push({ name, pass, detail });
  const mark = pass ? 'OK' : 'FAIL';
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ''}`);
}

// 1. Hook files + permissions
for (const sh of [
  '.cursor/hooks/pretool-read-guard.sh',
  '.cursor/hooks/format-after-edit.sh',
  '.cursor/hooks/session-start-token-context.sh',
  '.cursor/hooks/pre-compact-brief.sh',
]) {
  const p = resolve(ROOT, sh);
  ok(
    `exists ${sh}`,
    existsSync(p),
    existsSync(p)
      ? readFileSync(p, { encoding: 'utf8' }).startsWith('#!')
        ? 'executable script'
        : 'present'
      : 'missing'
  );
}

ok(
  'hooks.json preToolUse Read',
  readFileSync(resolve(ROOT, '.cursor/hooks.json'), 'utf8').includes(
    'pretool-read-guard'
  )
);

// 2. Read guard deny large file
const denyIn = JSON.stringify({
  tool_name: 'Read',
  tool_input: { path: 'src/lib/schemas/campaign.ts' },
  cwd: ROOT,
});
const deny = run(process.execPath, ['scripts/pretool-read-guard.mjs'], denyIn);
let denyJson;
try {
  denyJson = JSON.parse(deny.out.trim().split('\n').pop());
} catch {
  denyJson = {};
}
ok(
  'read-guard denies campaign.ts whole read',
  denyJson.permission === 'deny',
  denyJson.permission
);

// 3. Read guard allow with limit
const allowIn = JSON.stringify({
  tool_name: 'Read',
  tool_input: { path: 'src/lib/schemas/campaign.ts', limit: 40 },
  cwd: ROOT,
});
const allow = run(
  process.execPath,
  ['scripts/pretool-read-guard.mjs'],
  allowIn
);
let allowJson;
try {
  allowJson = JSON.parse(allow.out.trim().split('\n').pop());
} catch {
  allowJson = {};
}
ok(
  'read-guard allows limited read',
  allowJson.permission === 'allow',
  allowJson.permission
);

// 4. Read guard deny huge data file (whole)
const dataIn = JSON.stringify({
  tool_name: 'Read',
  tool_input: { path: 'src/lib/data/campaign-frames.ts' },
  cwd: ROOT,
});
const data = run(process.execPath, ['scripts/pretool-read-guard.mjs'], dataIn);
let dataJson;
try {
  dataJson = JSON.parse(data.out.trim().split('\n').pop());
} catch {
  dataJson = {};
}
ok(
  'read-guard denies campaign-frames.ts whole read',
  dataJson.permission === 'deny',
  dataJson.permission
);

// 5. sessionStart token briefing emits JSON
const sess = spawnSync(
  'bash',
  ['.cursor/hooks/session-start-token-context.sh'],
  {
    cwd: ROOT,
    encoding: 'utf8',
  }
);
let sessJson;
try {
  sessJson = JSON.parse((sess.stdout || '').trim());
} catch {
  sessJson = {};
}
ok(
  'sessionStart token briefing',
  Boolean(sessJson.additional_context?.includes('mcp:query')),
  sessJson.additional_context ? 'emits additional_context' : 'no output'
);

// 6. MCP query + skeleton smoke
const mcp = run(process.execPath, [
  'scripts/mcp-catalog-scan.mjs',
  '--query',
  'read file',
  '--top',
  '3',
]);
ok('mcp:query', mcp.code === 0 && mcp.out.includes('pnpm mcp:expand'));

const skel = run(process.execPath, [
  'scripts/skeleton-scan.mjs',
  resolve(ROOT, 'src/lib/schemas/campaign.ts'),
]);
ok('skeleton', skel.code === 0 && skel.out.includes('export'));

// 7. Rules file
ok(
  'token-leverage.mdc alwaysApply',
  readFileSync(
    resolve(ROOT, '.cursor/rules/token-leverage.mdc'),
    'utf8'
  ).includes('alwaysApply: true')
);

// 8. Recent hook telemetry (optional — proves live sessions)
const logPath = resolve(ROOT, '.cursor/hook-events.jsonl');
if (existsSync(logPath)) {
  const lines = readFileSync(logPath, 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean);
  const last = lines.slice(-3);
  ok(
    'hook telemetry log',
    lines.length > 0,
    `${lines.length} events; last: ${last
      .map(l => {
        try {
          return JSON.parse(l).event;
        } catch {
          return '?';
        }
      })
      .join(', ')}`
  );
} else {
  ok(
    'hook telemetry log',
    true,
    'no events yet (normal until first blocked Read in agent)'
  );
}

const failed = checks.filter(c => !c.pass);
console.log('');
if (failed.length) {
  console.log(
    `${failed.length} check(s) failed. Fix hooks then Developer → Reload Window.`
  );
  process.exit(1);
}
console.log(
  `All ${checks.length} checks passed. Rules + hooks ready; reload Cursor if you changed hooks.json.`
);
