---
name: largeness
description: Measure and reduce the repo's "largeness cost" — per-function cyclomatic/cognitive complexity, nesting depth, and function length. Use when asked to reduce complexity, shrink big functions, or run the largeness gate.
---

# Largeness

Token cost (`pnpm tokens`) measures what an agent pays to _read_ a file.
**Largeness cost** measures how hard the code is to _reason about_: branchy,
deeply nested, long functions are where bugs hide and where agents make
mistakes.

## Metrics (industry standard)

| Metric                   | What                                    | Warn | Error           |
| ------------------------ | --------------------------------------- | ---- | --------------- |
| Cyclomatic (McCabe)      | decision points + 1 (independent paths) | ≥15  | ≥25             |
| Cognitive (Sonar approx) | flow breaks + nesting increment         | ≥20  | ≥40             |
| Nesting depth            | max block depth                         | ≥4   | ≥5              |
| Function lines           | span                                    | ≥80  | ≥200 with cc≥20 |
| Params                   | parameter count                         | ≥6   | —               |

References: McCabe (1976) keep ≤10, refactor >20; SonarSource Cognitive
Complexity whitepaper (nesting-weighted). `src/lib/schemas/**`, `src/lib/data/**`,
`src/types/**`, `routeTree.gen.ts`, `*.d.ts` excluded or warn-only (same
precedent as `token-scan.config.json`).

## Commands

```bash
pnpm largeness          # report: summary + top functions/files + error tier
pnpm largeness:quiet    # gate mode: exit 1 if any error-tier function
pnpm largeness:json     # machine-readable (errors, warnings, top50)
node scripts/largeness-scan.mjs <path>   # single file/dir
```

## Workflow (execute mode)

1. **Measure** — `pnpm largeness:json > /tmp/largeness.json`; the `errors`
   array is the work list.
2. **Rank** — sort by cognitive complexity; fix error tier first, worst first.
3. **Fix** — per function, apply the playbook below. No behavior changes.
4. **Verify** — after each batch: `pnpm check:fast` +
   `node scripts/largeness-scan.mjs --quiet`. Finish with full `pnpm check`.
5. **Report** — before/after error-tier count, cyclomatic total, per-fix list.

## Fix playbook (pick the smallest that works)

- **Guard clauses** — invert `if (ok) { 40 lines }` into `if (!ok) return;` +
  flat body. Kills one nesting level per inversion.
- **Extract function** — a cohesive block (a render section, a validation
  branch, a mapping loop) becomes a named helper in the same file, or a
  `*-parts.tsx` / `use-*-core.ts` sibling per repo convention.
- **Table-driven dispatch** — replace if/else or switch chains that map keys →
  values/behaviors with a `Record` lookup.
- **Split event handlers** — a handler doing validation + transform + commit
  becomes three small functions called in sequence.
- **Early-exit loops** — `for` + `if (match) { ...break }` → `.find()` /
  `.some()` where it reads better.
- **Do NOT**: split purely to satisfy the number (cohesion > score), rename
  identifiers, change behavior, or touch excluded dirs to dodge the gate.

## Batch guidance

- Group by directory (agents own disjoint file sets — no shared-file edits).
- Each agent: `rg` callers before changing any signature; keep public APIs.
- JSX-heavy components: extract render sections to `*-parts.tsx` (repo
  convention), not micro-components per line.
- Lib functions with cc≥30: extract per-branch helpers; add/keep tests if the
  area has them (`tests/` mirrors lib areas — run the matching test file).

## Report format

```text
largeness before: <N> error-tier, total cc <T>
largeness after:  <M> error-tier, total cc <T'>
gate: <pass/fail>
```
