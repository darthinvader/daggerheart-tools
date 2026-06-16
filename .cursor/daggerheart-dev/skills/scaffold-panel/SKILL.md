---
name: scaffold-panel
description: >-
  Scaffold a new character-sheet panel using the studio + bazaar formula. Use
  when adding a grid panel, stats/identity studio, or equipment-style
  subsection — copies the established pattern instead of inventing layout.
---

# Scaffold panel

Read `docs/character-sheet-section-formula.md` first. Clone the closest sibling; do not greenfield grid CSS.

## Pick a template

| Kind             | Copy from                                                  |
| ---------------- | ---------------------------------------------------------- |
| Catalog + cart   | `shop-studio` + `use-shop-studio-core` + `ShopBazaar`      |
| Browse + focus   | `inventory-studio`                                         |
| Simple vault     | `gold-studio` + `GoldVault`                                |
| Slot hub         | `equipment-kit-studio`                                     |
| Stats / identity | `stats-studio`, `identity-studio`, `stats-heritage-studio` |

## Files to create (rename `<feature>`)

1. `src/components/<feature>/<feature>-studio.tsx` — panel shell + `RestStudioMeasure`
2. `src/components/<feature>/<feature>-studio-parts.tsx` — presentation
3. `src/features/<feature>/use-<feature>-studio-core.ts` OR colocated hook — **no React in lib/**
4. `src/components/character-sheet/sections/<section>-section.tsx` — wire panel into orchestrator (or extend existing)

## Registry (required)

1. `src/lib/character-sheet/section-grid/registry.ts` — panel id, label, default span
2. `src/lib/character-sheet/section-zones.ts` — flow zone id if mobile rail needs it
3. `src/lib/character-sheet/sections.ts` + `character-section-renderer.tsx` — render path
4. `tests/character-sheet-sections.test.ts` — minimal registration test

## Shell skeleton

```tsx
function PanelBody(props: PanelProps) {
  const layoutTier = useRestStudioPanelLayout(props.surface ?? 'grid');
  const studio = useFeatureStudioCore({ ...props }, true);
  return (
    <RestStudioPanelShell
      layoutTier={layoutTier}
      className="rest-studio-<feature>"
    >
      <div className="<feature>-studio-scroll">
        <FeatureParts studio={studio} layoutTier={layoutTier} />
      </div>
    </RestStudioPanelShell>
  );
}

export function FeaturePanel(props: PanelProps) {
  return (
    <RestStudioMeasure surface={props.surface ?? 'grid'}>
      <PanelBody {...props} />
    </RestStudioMeasure>
  );
}
```

## Checklist before done

- [ ] `pnpm routes:gen` if routes touched
- [ ] `pnpm check:fast`
- [ ] `pnpm qa:character-sheet:sections` or domain-specific QA
- [ ] No new breakpoint CSS unless sibling panels lack a tier
