---
name: daggerheart-ui-legacy
description: >-
  UI work in unmigrated domains — GM tools, homebrew, campaigns, battle tracker,
  scheduling. Match existing patterns; do not apply references/rules/studio
  formula. Use for /gm, /homebrew, /campaigns routes.
---

# Legacy UI (GM, homebrew, campaigns)

**Status:** Pre-migration — **not** the new PC standard. Ship fixes; do not wholesale refactor to reference browser or character studio patterns unless user explicitly plans a migration.

## Domains

| Area            | Routes / components                     | Notes                                    |
| --------------- | --------------------------------------- | ---------------------------------------- |
| GM hub          | `/gm`, `/gm/campaigns/*`                | Large route files; tab-heavy             |
| Battle tracker  | `/gm/battle-tracker`, `battle-tracker/` | Roster cards, detail panels — monolithic |
| Homebrew        | `/homebrew/*`, `components/homebrew/`   | Old browse/dashboard UX                  |
| Campaign detail | `campaign-detail/`                      | Session cards, entity modals — dense     |
| Scheduling      | `/schedule`                             | Legacy                                   |

## Agent rules

1. **Read the local file** — copy naming, spacing, and structure from siblings in the **same** folder.
2. **Smallest diff** — bugfix, copy, a11y, or isolated component extract only.
3. **No cross-pollination** — do not import `ReferenceBrowser`, `HubPage`, or `RestStudioPanelShell` into GM/homebrew unless user orders migration.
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

User will say explicitly (e.g. “migrate homebrew browse to reference browser”). Until then, treat this skill as **contain and match**.
