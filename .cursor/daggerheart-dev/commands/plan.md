---
description: Start a multi-hour feature plan with persistent task_plan.md (planning-with-files).
---

# Plan

Use skill **`planning-with-files`**.

## Plan

1. Create `.planning/<feature-slug>/` with:
   - `task_plan.md` — phases, status, acceptance criteria
   - `findings.md` — research notes
   - `progress.md` — session log
2. Write `.planning/.active_plan` with the slug.
3. Execute phase by phase; update progress after each tool batch.

For iterative execution until done, combine with **`ralph-loop`** (set max_iterations).

## Verification

All phases in task_plan.md marked complete; `pnpm check:fast` passes.

## Next steps

`/ship` → open PR → `/review`.
