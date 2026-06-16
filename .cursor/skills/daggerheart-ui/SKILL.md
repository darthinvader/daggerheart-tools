---
name: daggerheart-ui
description: >-
  Route UI work in Daggerheart Tools to the right skill stack — polish, a11y,
  motion, design systems, performance, and Open Design handoff. Use when building
  or refining character-sheet panels, reference browsers, or any visual React work.
---

# Daggerheart UI — skill router

Mobile-first **Next.js 16 SPA** (TanStack Router, `ssr: false`), **React 19**, **Tailwind v4**, **Radix + vaul**, **Lucide** icons. Match `src/components/ui/` and `frontend-core.mdc`.

## Pick the smallest skill that fits

| Task                                             | Skill                         | Notes                                                              |
| ------------------------------------------------ | ----------------------------- | ------------------------------------------------------------------ |
| Quick spacing/typography/hierarchy polish        | `baseline-ui`                 | Skip `motion/react` unless already in file; prefer CSS transitions |
| WCAG, keyboard, focus, forms, dialogs            | `fixing-accessibility`        | Sheet panels must stay touch-friendly (44px targets)               |
| Janky animations, scroll-linked motion           | `fixing-motion-performance`   | Character sheet: respect `prefers-reduced-motion`                  |
| New panel from Open Design                       | `open-design-handoff`         | OD MCP → studio shell formula                                      |
| Character sheet grid/studio layout               | `character-sheet-sections`    | Do not reinvent grid breakpoints                                   |
| Full design-system pass (colors, type, patterns) | `ui-ux-pro-max`               | Heavy; use for greenfield sections or marketing pages              |
| Web platform + responsive audit                  | `web-design-guidelines`       | ehmo WCAG/responsive rules                                         |
| React perf, bundles, waterfalls                  | `vercel-react-best-practices` | SPA: prioritize `bundle-*`, `rerender-*`, `client-*`               |
| Boolean-prop sprawl, compound components         | `vercel-composition-patterns` | Studios and multi-panel sections                                   |
| Visual QA in browser                             | `browser-qa`                  | After `pnpm ensure:dev`                                            |

## Project overrides (always apply)

- **Primitives**: Radix + existing `src/components/ui/` — do not introduce Base UI or second primitive systems.
- **Motion**: No new animation libraries. Tailwind transitions + existing patterns only unless user requests motion.
- **Virtual lists**: No Radix tooltips inside virtual rows — use `SmartTooltip` / native `title` (see `react-components.mdc`).
- **Imports**: `@/` alias; avoid barrel re-exports that pull unused code into route chunks.
- **Verify**: `pnpm check:fast` + targeted `pnpm qa:*` for touched sheet sections.

## Review stack

| Lens                      | Skill                                            |
| ------------------------- | ------------------------------------------------ |
| Bugs / correctness        | `review-bugbot`                                  |
| CodeRabbit CLI review     | `code-review` (requires `coderabbit auth login`) |
| Readability               | `clean-code-review`                              |
| Over-engineering          | `ponytail-review`                                |
| React perf on changed TSX | `vercel-react-best-practices`                    |
