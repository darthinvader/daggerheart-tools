---
name: ship-loop
description: >-
  Fast dev loop for Daggerheart Tools — format touched files, run check:fast,
  route to the right QA script from the diff, fix failures, repeat until green.
  Use when finishing a task, before a PR, or when the user says ship, loop, or
  "make it green".
---

# Ship loop

Minimize round-trips. One tight cycle beats three chat turns.

## Loop

Repeat until green or blocked:

1. **Format** touched source files only:

   ```bash
   pnpm exec prettier --write <paths from diff>
   ```

   Limit to `src/`, `app/`, `tests/`, `scripts/` — skip generated files (`routeTree.gen.ts`).

2. **Gate**:

   ```bash
   pnpm check:fast
   ```

3. **QA route** — from changed paths, run **one** targeted script (skip if change is lib-only with good unit tests):

   | Diff touches                                 | Run                                                            |
   | -------------------------------------------- | -------------------------------------------------------------- |
   | `character-sheet/`, `stats/`, `identity/`    | `pnpm qa:stats-identity` or `pnpm qa:character-sheet:sections` |
   | `rest-studio`, `rest-dice`                   | `pnpm qa:rest-studio`                                          |
   | `equipment/`, `shop/`, `inventory/`, `gold/` | `pnpm qa:character-sheet:sections`                             |
   | Broad sheet UI                               | `pnpm qa:sheet-visual`                                         |
   | `references/`                                | Manual spot-check or blowback on `/references/adversaries`     |

   Run `pnpm ensure:dev` once before browser QA.

4. **Fix** the first actionable failure only; go back to step 1.

## Stop conditions

- `check:fast` passes and QA passes (or UI change was trivial/types-only)
- Blocked on auth, env, or user-only MCP (say what to configure)
- Same error twice — stop and report root cause

## Output

```
Ship loop: PASS | FAIL | BLOCKED
- check:fast: …
- qa: …
- fixes: …
```

Do not run full `pnpm check` or `pnpm build` unless the user asks or webpack/Next config changed.
