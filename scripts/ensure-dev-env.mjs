#!/usr/bin/env node
/**
 * Idempotent dev-environment bootstrap for agent browser MCPs.
 * - Starts Next.js dev server on :5173 if not already running
 * - Launches cdpilot browser session if not connected
 */
import { spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DEV_PORT = 5173;

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host: '127.0.0.1' });
    socket.setTimeout(1500);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.on('error', () => resolve(false));
  });
}

function spawnDetached(command, args) {
  const child = spawn(command, args, {
    cwd: rootDir,
    detached: true,
    stdio: 'ignore',
    env: process.env,
  });
  child.unref();
  return child;
}

function run(command, args) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: rootDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env,
    });
    let stdout = '';
    let stderr = '';
    child.stdout?.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr?.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('close', (code) => resolve({ code, stdout, stderr }));
  });
}

async function waitForPort(port, attempts = 30, delayMs = 1000) {
  for (let i = 0; i < attempts; i += 1) {
    if (await isPortOpen(port)) return true;
    await new Promise((r) => setTimeout(r, delayMs));
  }
  return false;
}

async function main() {
  const devRunning = await isPortOpen(DEV_PORT);
  if (!devRunning) {
    console.log(`[ensure-dev-env] Starting dev server on :${DEV_PORT}...`);
    spawnDetached('pnpm', ['dev']);
    const ready = await waitForPort(DEV_PORT);
    console.log(
      ready
        ? `[ensure-dev-env] Dev server ready at http://localhost:${DEV_PORT}`
        : `[ensure-dev-env] Dev server still starting (check logs)`
    );
  } else {
    console.log(
      `[ensure-dev-env] Dev server already running at http://localhost:${DEV_PORT}`
    );
  }

  const status = await run('npx', ['-y', 'cdpilot', 'status']);
  const cdpilotConnected =
    status.code === 0 && !status.stdout.includes('No browser connected');

  if (!cdpilotConnected) {
    console.log('[ensure-dev-env] Launching cdpilot browser...');
    spawnDetached('npx', ['-y', 'cdpilot', 'launch']);
    await new Promise((r) => setTimeout(r, 3000));
    const recheck = await run('npx', ['-y', 'cdpilot', 'status']);
    const ok =
      recheck.code === 0 && !recheck.stdout.includes('No browser connected');
    console.log(
      ok
        ? '[ensure-dev-env] cdpilot browser connected'
        : '[ensure-dev-env] cdpilot launch issued (may need a few more seconds)'
    );
  } else {
    console.log('[ensure-dev-env] cdpilot browser already connected');
  }
}

main().catch((error) => {
  console.error('[ensure-dev-env] Failed:', error);
  process.exit(1);
});
