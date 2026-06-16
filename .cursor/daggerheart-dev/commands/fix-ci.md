---
description: Fix failing GitHub Actions / CI checks for the current branch or PR.
---

# Fix CI

Use **cursor-team-kit** skill `fix-ci` (or subagent `ci-investigator` for one check).

## Plan

1. `gh pr checks --json name,bucket,state,workflow,link` (or `pnpm check` locally first).
2. Fix one failure at a time — types, lint, format, tests.
3. Push and re-check until green.

Local alignment: `pnpm check:fast` during iteration; `pnpm check` before push.

## Verification

Report failing job name, root error, fix applied, current status.

## Next steps

If green: `/ship` or `/review`.
