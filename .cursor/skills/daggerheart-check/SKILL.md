---
name: daggerheart-check
description: >-
  Run Daggerheart Tools quality gates — type-check, lint, format, tests, and
  production build. Use before finishing a task, after refactors, ponytail
  audits, or when CI fails locally.
---

# Daggerheart check

## Gate ladder

| Command           | When                               | What runs                                                                           |
| ----------------- | ---------------------------------- | ----------------------------------------------------------------------------------- |
| `pnpm check:fast` | Agent loop, audit **batches**      | oxlint + type-check + vitest (parallel, ~35s)                                       |
| `pnpm check`      | Pre-PR, ship, audit **finale**, CI | type-check + Prettier + ESLint + vitest (parallel), then **`pnpm build`** (webpack) |

**Rule:** use `check:fast` while iterating; run **`pnpm check` once** before declaring done. CI runs the same full gate via `scripts/check.sh`.

## Commands

```bash
pnpm check:fast   # fast loop
pnpm check        # full gate incl. production build
```

## Targeted fixes

| Failure | Command                                                        |
| ------- | -------------------------------------------------------------- |
| Types   | `pnpm type-check`                                              |
| Lint    | `pnpm lint:fix`                                                |
| Format  | `pnpm format`                                                  |
| Tests   | `pnpm test`                                                    |
| Build   | `pnpm build` (webpack; catches import/chunk errors tsc misses) |
| Routes  | `pnpm routes:gen` after `src/routes/` edits                    |

## Comprehension aids (not gates, use when context-budget matters)

| Command                       | What                                                                                                                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm tokens`                 | per-file token counts (warn ≥6000, error ≥12000)                                                                                                                                                       |
| `pnpm skeleton <path>`        | AST skeleton of a file/dir — signatures + elided bodies (~60–75% off function-heavy files)                                                                                                             |
| `pnpm skeleton:map`           | repo map: file → exported symbols (know what's where before reading)                                                                                                                                   |
| `pnpm skeleton:select -- <q>` | budget-constrained symbol-graph selection — seed by symbol/path, grow the minimal skeleton set within `--budget N` (import graph + PageRank + cohesion). Smallest provably-relevant context for a task |
| `pnpm mcp:catalog`            | tiered MCP tool catalog + tax report (names → summary → full). Summary tier = 21% of full-schema cost (79% saved) for this repo's 119 tools                                                            |
| `pnpm mcp:expand -- <tool>`   | on-demand full schema for ONE MCP tool (hydrate only the tool you're about to call)                                                                                                                    |

These are read-time comprehension tools, not quality gates. Use `pnpm skeleton`
when planning across an unfamiliar area or reviewing a mega-file's API without
paying for bodies; read the full file when you're about to edit it.

## CI alignment

GitHub Actions: `pnpm check` then `pnpm routes:gen` + route-tree diff. For failing PR checks, use **fix-ci** or subagent `ci-investigator`.

## With ponytail-audit

- After **each tier-B batch** during execute: `pnpm check:fast`
- **Once at end** of Phase 4 verify: `pnpm check` (must pass before report)
- Do not substitute type-check alone for the full gate

## Output

Summarize: which commands ran, pass/fail counts, first actionable error with file:line, and whether fixes were applied.
