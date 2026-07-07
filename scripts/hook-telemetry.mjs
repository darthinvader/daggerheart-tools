#!/usr/bin/env node
//
// Append-only hook event log for verifying Cursor hooks in real sessions.
// Log: .cursor/hook-events.jsonl (gitignored)
//
import { appendFileSync, mkdirSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const LOG = resolve(ROOT, '.cursor/hook-events.jsonl');

export function logHookEvent(hook, event, detail = {}) {
  try {
    mkdirSync(dirname(LOG), { recursive: true });
    const line = JSON.stringify({
      ts: new Date().toISOString(),
      hook,
      event,
      ...detail,
    });
    appendFileSync(LOG, line + '\n');
  } catch {
    /* best-effort */
  }
}
