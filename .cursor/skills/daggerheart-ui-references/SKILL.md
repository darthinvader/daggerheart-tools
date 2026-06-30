---
name: daggerheart-ui-references
description: >-
  Build or change SRD reference browsers (list + detail + compare). Desktop
  split-pane is the design target. Use for /references routes, CompactList,
  ReferencePage, loaders, and -feature config folders.
---

# References UI (modern desktop)

**Status:** Mature PC pattern — copy this for new SRD routes.

## Architecture

| Piece       | Path                                                                |
| ----------- | ------------------------------------------------------------------- |
| Route shell | `src/routes/references/<topic>.tsx` — loader + `ReferenceRoutePage` |
| Config      | `src/routes/references/-<topic>/{config,detail,helpers}.tsx`        |
| Data        | `reference-loaders.ts` lazy import                                  |
| Shell       | `ReferencePage` → `ReferenceBrowser`                                |

## New reference route checklist

1. Add loader in `src/lib/data/reference-loaders.ts`
2. Thin route: `pendingMs: 0`, `ReferencePageSkeleton`
3. `useLoaderReferenceConfig(items, createXConfig)` in route
4. List: `CompactListItem` + `colorStripe` + `MetaBadge compact`
5. Detail: `DetailBody` / `DetailSection` / `DetailStat` / `DetailProse`
6. Tooltips: `reference-glossary.ts` + `SmartTooltip` (desktop hover only)
7. Filters: `filter-utils.ts` (`parseFilterChips`, `filterBySearchText`)
8. Compare (if needed): `getCompareItem` + `CompareGrid` / `CompareColumn`
9. `pnpm routes:gen`

## Desktop (≥768px)

- Fixed list width (`360px` / `400px` xl), detail fills remainder
- Auto-select first item when list non-empty
- Copy button in detail header when `renderDetailCopyText` set
- Virtual list: `scrollToIndex(0)` for back-to-top — **not** raw `scrollTo`
- **No sticky headers inside virtual rows**

## Mobile (<768px)

- Full-width list; detail in bottom drawer (`vaul`)
- No auto-select first (user picks row)
- Same list row components — do not fork desktop/mobile list markup unless broken

## Do not

- Mount hundreds of Radix tooltips in virtual rows
- Put filter logic inline in route — use `filterConfig` on page config
- Import entire datasets in route shell — use loaders

## Verify

```bash
pnpm routes:gen
pnpm check:fast
# Manual: /references/adversaries — filter, detail, compare, narrow drawer
```
