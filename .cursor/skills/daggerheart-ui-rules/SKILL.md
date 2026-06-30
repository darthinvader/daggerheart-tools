---
name: daggerheart-ui-rules
description: >-
  Build or change the rules guide UI — hub index, topic browser, progress, and
  read view. Desktop split-pane like references. Use for /rules routes and
  components/rules/.
---

# Rules UI (modern desktop)

**Status:** Mature PC pattern — hub + topic browser aligned with references UX.

## Surfaces

| Surface       | Entry                        | Pattern                                                                     |
| ------------- | ---------------------------- | --------------------------------------------------------------------------- |
| Hub index     | `src/routes/rules/index.tsx` | `HubPage`, `HubHero`, `HubCardGrid`, onboarding chips from `hub-onboarding` |
| Topic browser | `rules-browser.tsx`          | List + detail (reuses `useBrowserSelection`); progress badges               |
| Read view     | `rules-read-view.tsx`        | Section content, breadcrumbs                                                |
| Progress      | `rules-progress-context`     | Player vs GM tracks                                                         |

## Hub index checklist

- Cards from `RULES_INDEX_CARDS` / `rules-content.ts`
- Audience toggle (player / GM / all) via `rules-meta`
- Scoped search: `searchRulesHub` + `HubScopedSearchResults`
- Progress summary + resume bar
- Glossary / quick links: `lib/data/hub-onboarding`

## Topic browser checklist

- Desktop: section list + detail pane (mirror reference list/detail spacing)
- Mobile: stack or drawer — match existing `useIsMobile` branches; do not redesign
- Read state: `RulesSectionStatus`, recent vs read borders
- URL sync via route search params (`RulesTopicSearch`)

## Shared with references

- `useBrowserSelection` for selection state
- `SmartTooltip` for glossary hints (desktop)
- `lg:px-6` content gutters on desktop

## Do not

- Invent a third navigation model — extend hub cards or browser sections
- Block desktop polish waiting on mobile redesign

## Verify

```bash
pnpm check:fast
# Manual: /rules — hub search, open topic, section list, progress tick
```
