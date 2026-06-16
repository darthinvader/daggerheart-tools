---
description: Scaffold a new character-sheet panel from the studio formula (pass feature name as argument).
---

# Scaffold panel

Use the **scaffold-panel** skill with feature name from "$ARGUMENTS".

## Plan

1. Confirm feature name and closest template (shop / inventory / gold / kit / stats / identity).
2. Create studio + core hook + parts + section wiring + registry entries.
3. Add or extend a test in `tests/character-sheet-sections.test.ts`.

## Verification

`pnpm check:fast` then the matching `pnpm qa:*` script.

## Next steps

Run `/ship` when the panel renders in grid and flow.
