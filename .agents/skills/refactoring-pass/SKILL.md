---
name: refactoring-pass
description: Refactoring pass guided by Fowler's Refactoring (mini). Use for structural cleanup, extract method, rename, simplify conditionals — not greenfield features.
disable-model-invocation: true
---

# Refactoring pass

Follow the rules in the bundled reference. Small behavior-preserving steps; test after each step.

Read: `refactoring/refactoring.mini.md` in the agent-rules-books plugin root (same repo as this skill).

Workflow:

1. Run existing tests (`pnpm test` or targeted files).
2. One refactoring at a time.
3. Re-run tests before the next change.
4. Prefer ponytail scope — no speculative abstractions.
