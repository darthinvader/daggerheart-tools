---
name: daggerheart-check
description: >-
  Run Daggerheart Tools quality gates — type-check, lint, format, tests. Use
  before finishing a task, after refactors, or when CI fails locally.
---

# Daggerheart check

## Fast gate (typical agent loop)

```bash
pnpm check:fast
```

Runs oxlint + type-check + vitest in parallel (~35s).

## Full gate (pre-PR)

```bash
pnpm check
```

Type-check + Prettier + ESLint + tests in parallel.

## Targeted fixes

| Failure | Command                                     |
| ------- | ------------------------------------------- |
| Types   | `pnpm type-check`                           |
| Lint    | `pnpm lint:fix`                             |
| Format  | `pnpm format`                               |
| Tests   | `pnpm test`                                 |
| Routes  | `pnpm routes:gen` after `src/routes/` edits |

## CI alignment

GitHub Actions runs the same `pnpm check` via `scripts/check.sh`. For failing PR checks, use **cursor-team-kit** skill `fix-ci` or subagent `ci-investigator`.

## Scope discipline

- Do not run full `pnpm build` unless the change touches Next/webpack config or you need production bundle verification
- For UI-only changes, `pnpm check:fast` + targeted browser QA is usually enough

## Output

Summarize: which commands ran, pass/fail counts, first actionable error with file:line, and whether fixes were applied.
