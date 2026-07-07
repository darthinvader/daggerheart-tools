# ACE playbook (daggerheart-tools)

<!-- Agent/session lessons. Curator: deterministic trim + optional LLM. -->

- [helpful] Token leverage: MCP `pnpm mcp:query "<task>"` then `pnpm mcp:expand -- <tool>`; code `pnpm skeleton:select -- <symbol> --chat <file> --budget 6000`.
- [helpful] Large whole-file Read (≥6000 tok) is hook-blocked; use skeleton, slice Read with limit+offset, or SWE-Pruner when `SWE_PRUNER_URL` is set.
- [helpful] After context compaction, re-anchor with `pnpm skeleton:select` on recently edited files (see preCompact brief).
- [helpful] Session focus: token leverage stack review
- [helpful] Files touched this session: scripts/pretool-read-guard.mjs, scripts/ace-reflect.mjs, scripts/swe-pruner-prune.mjs, src/routes/references/classes.tsx, src/lib/api/characters.ts
- [helpful] Token leverage: MCP `pnpm mcp:query`, code `pnpm skeleton:select -- <q> --chat <file>`; large Read hook-blocked.
