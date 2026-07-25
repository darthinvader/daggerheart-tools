---
name: daggerheart-ui-legacy
description: >-
  UI work in unmigrated domains — campaigns and scheduling. Match existing
  patterns; do not apply references/rules/studio formula. GM tools and
  homebrew are MIGRATED (GM workspace chrome) — do not use this skill there.
---

# Legacy UI (campaigns, scheduling)

**Status:** Pre-migration — **not** the new PC standard. Ship fixes; do not wholesale refactor to reference browser or character studio patterns unless user explicitly plans a migration.

> GM tools (`/gm/*`, battle tracker) and homebrew (`/homebrew/*`) were migrated
> to the GM workspace chrome (`GmWorkspacePage`, `src/components/gm/gm-surface.tsx`).
> For those, match the migrated patterns — this skill no longer applies there.

## Domains

| Area            | Routes / components | Notes                                |
| --------------- | ------------------- | ------------------------------------ |
| Campaign detail | `campaign-detail/`  | Session cards, entity modals — dense |
| Scheduling      | `/schedule`         | Legacy                               |

## Agent rules

1. **Read the local file** — copy naming, spacing, and structure from siblings in the **same** folder.
2. **Smallest diff** — bugfix, copy, a11y, or isolated component extract only.
3. **No cross-pollination** — do not import `ReferenceBrowser`, `HubPage`, or `RestStudioPanelShell` into legacy domains unless user orders migration.
4. **Desktop and mobile** — both legacy; do not prioritize desktop polish here over modern domains.
5. **Ponytail audit** — tier C for “migrate X to reference pattern” unless scoped project.

## Allowed improvements

- `baseline-ui` spacing/type **within** existing layout
- `fixing-accessibility` on broken focus/contrast
- Extract pure logic to `src/lib/` (no React)
- Tests for behavior you change

## Verify

```bash
pnpm check:fast
# Manual smoke on touched route only — no qa:* script assumes legacy parity
```

## When migration starts (future)

User will say explicitly (e.g. “migrate campaign detail to reference browser”). Until then, treat this skill as **contain and match**.
