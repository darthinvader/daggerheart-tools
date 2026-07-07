#!/usr/bin/env node
//
// token-check-file.mjs — single-file token gate (cheap: one encode call).
//
// Used by the afterFileEdit hook so token budgets are enforced automatically on
// every edit, not only when someone runs `pnpm check`. Mirrors
// token-scan.config.json: warn >=6000, error >=12000; excludes routeTree.gen.ts,
// the src/lib/data and src/types subtrees, and .d.ts files; src/lib/schemas is
// warn-only (splitting Zod schemas hurts cohesion more than it saves tokens).
//
// Output: `TIER\tN\trelpath` (TIER = OK | WARN | ERROR). Exit 1 only on ERROR
// non-schema files; 0 otherwise. Excluded files exit 0 silently.
//
// Usage: node scripts/token-check-file.mjs <abs-or-rel-path>
//
import { readFileSync } from 'fs';
import { resolve, relative } from 'path';
import { fileURLToPath } from 'url';
import { encode } from 'gpt-tokenizer/encoding/o200k_base';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const file = process.argv[2];
if (!file) process.exit(0);
const rel = relative(resolve(ROOT), resolve(file)).replaceAll('\\', '/');

if (
  rel === 'src/routeTree.gen.ts' ||
  rel.startsWith('src/lib/data/') ||
  rel.startsWith('src/types/') ||
  rel.endsWith('.d.ts')
)
  process.exit(0);

const n = encode(readFileSync(file, 'utf8')).length;
const warnOnly = rel.startsWith('src/lib/schemas/');
const tier = !warnOnly && n >= 12000 ? 'ERROR' : n >= 6000 ? 'WARN' : 'OK';
process.stdout.write(`${tier}\t${n}\t${rel}\n`);
process.exit(tier === 'ERROR' ? 1 : 0);
