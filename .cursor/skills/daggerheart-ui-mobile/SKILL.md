---
name: daggerheart-ui-mobile
description: >-
  Mobile viewport maintenance for Daggerheart Tools (<768px). Touch targets,
  drawers, no regressions. Not a redesign pass — use after domain skills. All
  domains still carry legacy mobile UX except references/rules list drawers.
---

# Mobile UI (maintenance mode)

**Breakpoint:** `useIsMobile` → `<768px` (same for phone and small tablet portrait).

**Policy:** Mobile is **not** being redesigned app-wide yet. After a future pass, this skill will be upgraded. For now: **don’t break, don’t redesign.**

## Universal rules

| Rule                                           | Why                   |
| ---------------------------------------------- | --------------------- |
| Touch targets ≥44px                            | WCAG / coarse pointer |
| Modals → `vaul` drawers when file already does | Established pattern   |
| No new mobile-only component trees             | Duplication debt      |
| No sticky inside virtual list rows             | Breaks virtualizer    |
| Test drawer open/close + back                  | Common regression     |

## By domain

| Domain          | Mobile behavior today                     | Your job                                     |
| --------------- | ----------------------------------------- | -------------------------------------------- |
| References      | List full screen; detail drawer           | Keep; match `ReferenceBrowser` mobile branch |
| Rules           | Browser stacks / drawer                   | Keep existing `useIsMobile` branches         |
| Character sheet | Flow zones, bottom nav, simplified panels | **Do not** redesign grid → mobile            |
| GM / homebrew   | Old responsive layouts                    | Fix bugs only                                |

## Desktop-first workflow (modern domains)

1. Implement and QA at **≥1024px** width
2. Resize to **375px** — smoke test: navigate, one primary action, drawer if applicable
3. File mobile redesign ideas as follow-up — do not expand scope

## Skill pairing

- A11y fixes: `fixing-accessibility`
- Drawer/focus bugs: fix in place, read `react-components.mdc`
- Visual QA: `browser-qa` at narrow width (smoke only)

## Do not

- “Mobile-first” greenfield layouts for character sheet or GM tools
- Separate `*-mobile.tsx` files unless route already uses that split
- Block shipping desktop work on mobile polish
