---
description: Run the best QA script for current changes or a route the user names.
---

# QA

Route browser/section QA without guessing.

## Preflight

```bash
pnpm ensure:dev
```

## Plan

If "$ARGUMENTS" names a script (e.g. `stats-identity`, `rest-studio`), run `pnpm qa:<name>`.

Otherwise infer from `git diff` against default branch:

| Paths                    | Script                                        |
| ------------------------ | --------------------------------------------- |
| stats, identity          | `pnpm qa:stats-identity`                      |
| character-sheet sections | `pnpm qa:character-sheet:sections`            |
| rest-studio              | `pnpm qa:rest-studio`                         |
| references               | blowback spot-check `/references/adversaries` |

## Verification

Paste pass/fail summary and screenshot path if visual QA ran.

## Next steps

On fail: one minimal fix, then `/ship`.
