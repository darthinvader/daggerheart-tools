---
description: Run the fast ship loop — format, check:fast, targeted QA — until green.
---

# Ship

Run the **ship-loop** skill end-to-end on current branch changes (committed + uncommitted).

## Plan

1. List changed files vs default branch.
2. Format touched `src/`, `app/`, `tests/`, `scripts/` files.
3. Run `pnpm check:fast`.
4. Pick one QA script from the diff (see ship-loop skill table).
5. Fix failures; repeat until pass or blocked.

## Verification

Report `PASS`, `FAIL`, or `BLOCKED` with the first error if not pass.

## Next steps

- If pass: offer PR via `review-and-ship` (cursor-team-kit) or stop.
- If fail: show file:line for the first failure only.
