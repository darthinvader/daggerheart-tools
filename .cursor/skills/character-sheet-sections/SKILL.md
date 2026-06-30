---
name: character-sheet-sections
description: >-
  Build or refactor character sheet subsections using the unified grid + studio
  formula. Desktop grid is the design target; mobile flow is maintenance-only.
  Use for equipment panels, stats/identity studios, rest studios, combat blocks,
  section-grid registry, or flow zones.
---

# Character sheet sections

Follow the unified formula — do **not** reimplement grid/shelve/breakpoints per section.

**Viewport:** Desktop grid is the **modern** design surface. Mobile flow zones (`section-zones.ts`) are wired but **not** being redesigned — preserve behavior. See **`daggerheart-ui-characters`** + **`daggerheart-ui-mobile`**.

## Read first

1. `docs/character-sheet-section-formula.md` — architecture, checklists, CSS tiers
2. `src/components/character-sheet/sections/equipment-section.tsx` — orchestrator template
3. `src/lib/character-sheet/section-grid/registry.ts` — panel ids and spans
4. `src/lib/character-sheet/section-zones.ts` — mobile flow zones

## Layering (in order)

| Layer        | Pattern                                                                          |
| ------------ | -------------------------------------------------------------------------------- |
| Orchestrator | `*-section.tsx` — grid shell + panel map + flow zones                            |
| Panel shell  | `*-studio.tsx` — `RestStudioPanelShell` / `StatsStudioPanelShell` / shared shell |
| Core hook    | `use-*-studio-core.ts` — ephemeral UI, derived data, patch handlers              |
| Parts        | `*-studio-parts.tsx` — presentation only                                         |
| Pure logic   | `src/lib/` or `src/features/` — **no React imports**                             |

Reference implementations: shop (`ShopBazaar`), inventory, gold (`GoldVault`), worn gear (`EquipmentKitHub`).

## Panel checklist

- [ ] `RestStudioMeasure` + layout tier from `useRestStudioPanelLayout(surface)`
- [ ] Core hook gets `active: true` (or visibility-driven `active`)
- [ ] Register panel in `section-grid/registry.ts` and `section-zones.ts` if new
- [ ] Wire renderer in `character-section-renderer.tsx` / `sections.ts`
- [ ] Gold badges: `resolveGoldDisplayPrefs(gold, campaignShowCoins)`
- [ ] Tests: `tests/character-sheet-sections.test.ts`, `tests/section-grid-layout.test.ts`

## Breakpoints

Use existing `rest-studio-*` / studio tier classes (`compact`, `sliver`, `flow`). Match sibling panels before inventing new CSS.

## Guardrails

- Prefer extending shared shells (`studio-panel-shell.tsx`, gear-bazaar primitives)
- One focused panel per grid cell; studios orchestrate, parts render
- After route changes under `src/routes/`, run `pnpm routes:gen`
