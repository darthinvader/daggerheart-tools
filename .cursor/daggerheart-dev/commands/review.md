---
description: Review current branch changes — bugbot correctness + optional clean-code lens.
---

# Review

Run a structured PR review on current branch work.

## Plan

1. Invoke skill **`review-bugbot`** (correctness, bugs, edge cases).
2. If user asked for style/maintainability, also invoke **`clean-code-review`** or **`ponytail-review`**.
3. Summarize findings in a table: Severity | Location | Finding.

## Verification

List blockers vs nits. Do not auto-fix unless user asks.

## Next steps

Fix blockers → `/fix-ci` → `/ship`.
