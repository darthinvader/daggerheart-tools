---
name: browser-qa
description: >-
  Browser QA for Daggerheart Tools — dev server bootstrap, MCP tools, scripted
  QA. Prioritize desktop (≥768px) for modern domains; mobile smoke only unless
  task is mobile-specific.
---

# Browser QA

## Bootstrap

1. `pnpm ensure:dev` (or `pnpm dev:clean` if port 5173 stuck)
2. `pnpm preview:build` for review-only (production-like)

## MCP priority

1. **blowback** — screenshots, console, HMR
2. **cdpilot** — a11y tree, PDF (attaches to external Chrome from `pnpm dev:agent`; not for Playwright QA)
3. **agent-browser** / **cursor-ide-browser** — flows

**Visual QA (GM):** `pnpm qa:gm:visual` — headless Playwright at 1920×1080 (or `GM_VISUAL_WIDTH`/`HEIGHT`), saves PNGs to `.mcp_screenshot/gm-audit/`. Does **not** open a visible Chrome window unless `GM_VISUAL_HEADED=1`. The external Chrome from session `cdpilot` is for MCP tools only; use Cursor’s built-in browser or the saved PNGs to review.

Screenshots: `.mcp_screenshot/` (gitignored).

---

## By product tier

### Modern desktop (primary QA)

| Route                | Skill                       | Verify                                        |
| -------------------- | --------------------------- | --------------------------------------------- |
| `/references/*`      | `daggerheart-ui-references` | List, filter, detail, compare, virtual scroll |
| `/rules`, `/rules/*` | `daggerheart-ui-rules`      | Hub search, topic browser, progress           |
| `/character/*`       | `daggerheart-ui-characters` | Grid sections, studios, customizer @ ≥1024px  |

Use **viewport ≥1024px** for character sheet and references.

### Legacy (smoke only)

| Route         | Skill                   | Verify                                |
| ------------- | ----------------------- | ------------------------------------- |
| `/gm/*`       | `daggerheart-ui-legacy` | Touched page loads; no console errors |
| `/homebrew/*` | `daggerheart-ui-legacy` | Same                                  |

Do not expect reference-browser UX here.

### Mobile smoke (375px)

After desktop pass on modern routes:

- References: row tap → drawer
- Rules: topic list usable
- Character: section switch + one drawer

Full mobile redesign QA is **out of scope** until mobile pass.

---

## Scripted QA

```bash
pnpm qa:character-sheet
pnpm qa:character-sheet:sections
pnpm qa:stats-identity
pnpm qa:stats-identity:visual
pnpm qa:rest-studio
pnpm qa:rest-studio:responsive   # only when explicitly changing mobile rest
pnpm qa:rest-dice
pnpm qa:downtime-projects
```

Bootstrap: `scripts/qa/_bootstrap.mjs`.

---

## Gate

`pnpm check:fast` before browser; `pnpm check` before ship (includes build). See **`daggerheart-check`**.
