---
name: daggerheart-ui
description: >-
  Route UI work by product maturity and viewport. Desktop (≥768px) patterns for
  references, rules, and character sheet are the source of truth. GM tools and
  homebrew are legacy — match existing code. Mobile is minimal/legacy until a
  dedicated mobile pass. Use for any visual React work in Daggerheart Tools.
---

# Daggerheart UI — router

**Next.js 16 SPA** · TanStack Router · React 19 · Tailwind v4 · Radix + vaul · Lucide direct imports.

## Product maturity (read this first)

| Tier                     | Domains                                     | Agent rule                                                                                           |
| ------------------------ | ------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Modern (desktop)**     | `/references/*`, `/rules/*`, `/character/*` | Copy these patterns. Polish desktop first.                                                           |
| **Modern (GM chrome)**   | `/gm/*`, `/homebrew/*`                      | Migrated to the GM workspace chrome (`GmWorkspacePage`, `gm-surface.tsx`). Match those patterns.     |
| **Legacy**               | `/campaigns/*`, scheduling                  | **Do not** force reference-browser / hub / studio formula. Match local code; small fixes only.       |
| **Mobile (all domains)** | `<768px` (`useIsMobile`)                    | Keep working; drawers + touch targets. **Do not** redesign mobile layouts yet — separate pass later. |

Laptop and tablet (≥768px) use the **same desktop** skills below.

---

## Step 1 — Pick domain skill

| You are editing…       | Load skill                                                       | Canonical docs / entry                                              |
| ---------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------- |
| SRD reference routes   | **`daggerheart-ui-references`**                                  | `AGENTS.md` Reference Browser; `src/components/references/browser/` |
| Rules guide            | **`daggerheart-ui-rules`**                                       | `rules-browser.tsx`, `rules-content.ts`, hub layout                 |
| Character sheet        | **`daggerheart-ui-characters`** + **`character-sheet-sections`** | `docs/character-sheet-section-formula.md`                           |
| GM / homebrew          | GM workspace chrome (`gm-surface.tsx`, `gm-page-shell.tsx`)      | `gm-workspace-page.tsx`, `src/components/homebrew/`                 |
| Campaigns / scheduling | **`daggerheart-ui-legacy`**                                      | Existing route + component only                                     |
| Mobile-only behavior   | **`daggerheart-ui-mobile`**                                      | After domain skill; maintenance mode                                |

If the task spans domains (e.g. shared hub component), use the **modern** domain that owns the component.

---

## Step 2 — Pick polish skill (smallest fit)

| Task                                      | Skill                         |
| ----------------------------------------- | ----------------------------- |
| Spacing, type, hierarchy                  | `baseline-ui`                 |
| WCAG, keyboard, focus, forms              | `fixing-accessibility`        |
| Animation jank                            | `fixing-motion-performance`   |
| Greenfield marketing / full design system | `ui-ux-pro-max` (rare here)   |
| Web platform audit                        | `web-design-guidelines`       |
| Bundles, rerenders, waterfalls            | `vercel-react-best-practices` |
| Boolean props / compound components       | `vercel-composition-patterns` |
| Browser verification                      | `browser-qa`                  |
| Quality gate                              | `daggerheart-check`           |

---

## Viewport rule (critical)

```
Desktop (≥768px)  → design target for modern domains; split panes, virtual lists, hub cards
Mobile (<768px)   → preserve drawers, 44px targets, no sticky in virtual rows; no mobile redesign
```

For **modern** domains: implement and QA **desktop first**, then smoke-test mobile does not regress (drawer opens, list tappable). Do **not** spend a session “harmonizing” mobile sheet/GM UI to desktop patterns.

---

## Project overrides (always)

- Primitives: `src/components/ui/` + Radix — no second component library.
- Motion: Tailwind/CSS only unless file already uses motion.
- Virtual lists: no Radix tooltips in rows — `SmartTooltip` / native `title`.
- `@/` imports; avoid barrels that bloat route chunks.
- `src/lib/` — no React/route imports.
- After `src/routes/` changes: `pnpm routes:gen`.

---

## Review stack

| Lens             | Skill                         |
| ---------------- | ----------------------------- |
| Bugs             | `review-bugbot`               |
| Over-engineering | `ponytail-review`             |
| Readability      | `clean-code-review`           |
| React perf       | `vercel-react-best-practices` |

---

## Anti-patterns

1. Applying reference-browser shell to campaign/scheduling pages — legacy domains.
2. Rebuilding GM/homebrew pages in any idiom other than the GM workspace chrome.
3. Mobile-first redesign of character grid → flow — mobile pass is later.
4. New breakpoint CSS in one panel without matching sibling studios (characters only).
5. Calling `ui-ux-pro-max` for a list row tweak — use `baseline-ui`.
