---
name: daggerheart-ui-characters
description: >-
  Build or change the character sheet PC experience — section grid, studios,
  combat grid, customizer. Desktop grid is modern; mobile flow zones are
  minimal/legacy. Pair with character-sheet-sections for implementation.
---

# Character sheet UI (modern desktop)

**Status:** Desktop grid + studios are the **modern** target. Mobile flow rails are **functional but not redesigned** — preserve behavior, avoid mobile-only redesign sessions.

## Desktop (≥768px) — design here

| System                | Location                                            |
| --------------------- | --------------------------------------------------- |
| Section tabs + layout | `character-sheet-layout.tsx`                        |
| Per-section grid      | `*-section.tsx` + `sheet-section-grid-shell.tsx`    |
| Grid registry         | `section-grid/registry.ts`, `section-grid/prefs.ts` |
| Combat grid           | `combat-grid-*`, `build-combat-editors.tsx`         |
| Customizer            | `sheet-customizer/`                                 |
| Studios               | shop, inventory, gold, kit, stats, identity, rest   |

**Formula:** read `docs/character-sheet-section-formula.md` and skill **`character-sheet-sections`**.

### Desktop priorities

- Panel registry labels/hints in one place (`registry.ts`)
- `RestStudioPanelShell` + layout tiers (`standard` / `compact` / `sliver`) on **grid** surface
- `GearBazaar` primitives for catalog panels
- Gold: `resolveGoldDisplayPrefs(gold, campaignShowCoins)`
- Virtualization only where lists are long — same tooltip rules as references

## Mobile (<768px) — maintenance only

- Flow zones from `section-zones.ts` — wire panels, do not re-layout
- Bottom drawers for modals — already established
- Touch targets 44px — `fixing-accessibility` if touching controls
- **Do not** port desktop grid drag/resize to mobile in ad-hoc work

## Pair skills

| Task                | Skill                                                           |
| ------------------- | --------------------------------------------------------------- |
| New panel / studio  | `character-sheet-sections` + `/scaffold-panel`                  |
| Grid prefs / chrome | `section-grid/*`, `combat-grid-prefs.ts`                        |
| Polish              | `baseline-ui`, `fixing-accessibility`                           |
| QA                  | `pnpm qa:character-sheet`, `qa:stats-section`, `qa:rest-studio` |

## Do not

- Reimplement grid/shelve/breakpoints per section
- Apply reference-browser shell to character sheet
- Treat mobile flow as the primary design surface (desktop is)

## Verify

```bash
pnpm check:fast
pnpm qa:character-sheet:sections   # after section/grid changes
# Desktop: wide viewport — grid drag, customizer, studios
# Mobile: smoke — section switch, one drawer, no layout crash
```
