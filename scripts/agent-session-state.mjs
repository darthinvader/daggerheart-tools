#!/usr/bin/env node
//
// Ephemeral session state for Cursor hooks (edited files → preCompact recovery brief).
// State file: .cursor/agent-session.json (gitignored).
//
// Usage:
//   node scripts/agent-session-state.mjs edit <abs-or-rel-path>
//   node scripts/agent-session-state.mjs brief
//
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { dirname, resolve, relative } from 'path';
import { fileURLToPath } from 'url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const STATE = resolve(ROOT, '.cursor/agent-session.json');
const MAX_EDITED = 12;

function load() {
  try {
    return JSON.parse(readFileSync(STATE, 'utf8'));
  } catch {
    return { edited: [], updatedAt: null };
  }
}

function save(state) {
  mkdirSync(dirname(STATE), { recursive: true });
  state.updatedAt = new Date().toISOString();
  writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');
}

const cmd = process.argv[2];
const arg = process.argv[3];

if (cmd === 'edit' && arg) {
  const abs = resolve(ROOT, arg);
  const rel = relative(ROOT, abs).replaceAll('\\', '/');
  if (!rel.startsWith('..')) {
    const s = load();
    s.edited = [rel, ...(s.edited ?? []).filter(f => f !== rel)].slice(
      0,
      MAX_EDITED
    );
    save(s);
  }
  process.exit(0);
}

if (cmd === 'brief') {
  const s = load();
  const edited = s.edited ?? [];
  const recent = edited.slice(0, 5).join(', ') || '(none this session)';
  const chat = edited[0] ?? '<file-you-were-editing>';
  const line =
    `Recovery: recently edited [${recent}]. ` +
    `Re-anchor: pnpm skeleton:select -- <symbol> --chat ${chat} --budget 6000; ` +
    `MCP: pnpm mcp:query "<task>"; rule: token-leverage.mdc.`;
  process.stdout.write(line);
  process.exit(0);
}

process.exit(0);
