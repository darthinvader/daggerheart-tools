---
name: open-design-handoff
description: >-
  Pull an Open Design artifact into Daggerheart Tools code with minimal drift.
  Use when the user has a design in Open Design, wants OD → production UI, or
  says "implement this design" with OD context.
---

# Open Design handoff

Bridge design workspace → this repo. Open Design MCP is **user-scoped** (`open-design` server).

## Pull design (once)

```
get_artifact()                    # full bundle — prefer over many get_file calls
get_active_context()            # confirm project/file if ambiguous
```

Do **not** cancel an in-flight `start_run` to shortcut with hand-written UI — wait for OD or ask the user.

## Map to this codebase

| OD output       | Implement with                                                        |
| --------------- | --------------------------------------------------------------------- |
| Layout / tokens | Tailwind v4 + existing `index.css` tokens; match `src/components/ui/` |
| Forms           | TanStack Form + Zod in `src/lib/schemas/`                             |
| Sheet panels    | Studio shell formula — see `scaffold-panel` skill                     |
| Lists           | `CompactList` / virtual list if >16 rows                              |
| Mobile          | Drawers (`vaul`) first; match `frontend-core.mdc`                     |

## Handoff rules

1. **One vertical slice** — one panel or route, not the whole sheet at once
2. **Reuse** — grep for existing components before copying OD markup verbatim
3. **No OD-only deps** — strip design-tool imports; only ship production deps
4. **Verify** — `pnpm check:fast` + `browser-qa` on the touched route

## Ambiguous deliverables

If the user asked for PPT/PDF/deck vs HTML preview, ask which they want before `start_run`.

## Output

- OD project/file used
- Files created or changed in this repo
- Screenshot or QA result for the implemented slice
