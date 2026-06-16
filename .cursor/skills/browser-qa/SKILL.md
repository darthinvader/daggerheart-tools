---
name: browser-qa
description: >-
  Browser QA for Daggerheart Tools — dev server bootstrap, MCP tool priority,
  character sheet and reference spot-checks, responsive verification. Use when
  verifying UI, running visual QA scripts, or debugging layout in the browser.
---

# Browser QA

## Bootstrap

1. Run `pnpm ensure:dev` (or `pnpm dev:clean` if port 5173 is stuck)
2. Prefer `pnpm preview:build` for review-only sessions (production-like, no Turbopack compile wait)

Session hook `.cursor/hooks/session-start-dev.sh` starts dev + cdpilot automatically for agent sessions.

## MCP priority

1. **blowback** — screenshots, console logs, HMR (fastest feedback)
2. **cdpilot** — accessibility tree, PDF, light CDP
3. **agent-browser** / **cursor-ide-browser** — clicks, forms, full flows

Screenshots land in `.mcp_screenshot/` (gitignored).

## Scripted QA (`package.json`)

```bash
pnpm qa:character-sheet
pnpm qa:character-sheet:sections
pnpm qa:stats-identity
pnpm qa:stats-identity:visual
pnpm qa:rest-studio
pnpm qa:rest-studio:responsive
pnpm qa:rest-dice
pnpm qa:downtime-projects
pnpm qa:sheet-visual
```

Bootstrap shared by `scripts/qa/_bootstrap.mjs`.

## Manual spot-check routes

| Route                     | What to verify                                |
| ------------------------- | --------------------------------------------- |
| `/character/...`          | Sheet sections, studios, drawers, grid → flow |
| `/references`             | Index, lazy counts                            |
| `/references/adversaries` | Virtual list, filters, detail, compare        |
| `/references/classes`     | Domain filter chips                           |
| `/references/equipment`   | Lazy equipment loader                         |

## Character sheet focus

When testing stats/identity/equipment refactors:

- Grid vs flow surfaces (`surface="grid"` vs `surface="flow"`)
- Compact / sliver breakpoints inside studio shells
- Live-save editors (identity) vs modal pickers (class/subclass)
- Touch targets and bottom drawers on narrow viewports

## Open Design

For design-first iteration, use **open-design** MCP (`get_artifact`, `start_run`) — user-scoped server. Pull OD output locally before extending production components.

## Output

Report: route tested, viewport, pass/fail, screenshot path or console errors, and minimal repro steps for failures.
