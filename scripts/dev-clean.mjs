#!/usr/bin/env node
import { execSync } from 'node:child_process';

function run(cmd) {
  try {
    execSync(cmd, { stdio: 'inherit' });
  } catch {
    // Best-effort cleanup — missing processes are fine.
  }
}

console.info('Cleaning dev environment…');
run('fuser -k 5173/tcp 2>/dev/null || true');
run('pkill -f "chrome-headless-shell.*playwright" 2>/dev/null || true');
console.info('Done. Starting fresh dev server…');
