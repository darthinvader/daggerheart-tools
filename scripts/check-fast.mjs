#!/usr/bin/env node
/**
 * Fast local QA — runs oxlint, type-check, and tests in parallel.
 * Use `pnpm check` for the full gate (Prettier + ESLint + test + production build).
 */
import { spawn } from 'node:child_process';

const tasks = [
  { label: 'oxlint', command: 'pnpm', args: ['run', 'lint:fast'] },
  { label: 'type-check', command: 'pnpm', args: ['run', 'type-check'] },
  { label: 'test', command: 'pnpm', args: ['run', 'test'] },
  {
    label: 'complexity',
    command: 'node',
    args: ['scripts/complexity-scan.mjs', '--quiet'],
  },
];

function runTask({ label, command, args }) {
  return new Promise(resolve => {
    const child = spawn(command, args, {
      stdio: 'inherit',
      shell: false,
      env: process.env,
    });

    child.on('close', code => {
      resolve({ label, code: code ?? 1 });
    });
  });
}

const results = await Promise.all(tasks.map(runTask));
const failed = results.filter(result => result.code !== 0);

if (failed.length > 0) {
  console.error(
    `\n❌ check:fast failed: ${failed.map(result => result.label).join(', ')}`
  );
  process.exit(1);
}

console.log('\n✅ check:fast passed (oxlint + type-check + test + complexity)');
