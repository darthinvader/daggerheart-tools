---
description: Review current branch changes — bugbot correctness + optional clean-code lens.
---

# Review

Run a structured PR review on current branch work.

## Plan

1. Invoke skill **`review-bugbot`** (correctness, bugs, edge cases).
2. If TSX/UI changed, also skim with **`vercel-react-best-practices`** (bundles, rerenders).
3. If user has CodeRabbit CLI (`coderabbit auth login`), optional **`code-review`** skill.
4. If user asked for style/maintainability, also invoke **`clean-code-review`** or **`ponytail-review`**.
5. If a11y/interaction touched, invoke **`fixing-accessibility`** on changed components.
6. Summarize findings in a table: Severity | Location | Finding.

## Verification

List blockers vs nits. Do not auto-fix unless user asks.

## Next steps

Fix blockers → `/fix-ci` → `/ship`.
