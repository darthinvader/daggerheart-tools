---
name: toolkit
description: >-
  Daggerheart Tools AI toolkit quick reference — skills, plugins, MCP servers,
  subagents, and QA commands. Use when the user asks what tools are available,
  how to review code, run QA, or improve agent setup.
disable-model-invocation: true
---

# Daggerheart Tools — AI toolkit

## Workflow cheat sheet

| Goal                 | Command / skill                                            |
| -------------------- | ---------------------------------------------------------- |
| Multi-hour feature   | `/plan` → `planning-with-files` → optional `ralph-loop`    |
| Large codebase scan  | `recursive-decomposition` (10+ files / wide search)        |
| Finish & verify      | `/ship` → `ship-loop`                                      |
| CI red               | `/fix-ci` → team-kit `fix-ci` or `ci-investigator`         |
| PR review            | `/review` → `review-bugbot` + optional `code-review`       |
| PR merge-ready       | `/babysit`                                                 |
| UI polish / a11y     | `daggerheart-ui` → domain skill → baseline-ui / a11y       |
| React perf / bundles | `vercel-react-best-practices` + `performance-bundles` rule |
| Extend QA scripts    | `playwright-skill`, `playwright-ci`                        |
| Lib logic / TDD      | `tdd` (creates `.requirements/<date>_<feature>/`)          |
| Deploy safety        | `release-it-pass` + Vercel MCP                             |
| New sheet panel      | `/scaffold-panel`                                          |
| Browser QA           | `/qa` or `browser-qa`                                      |

## Project skills (`.cursor/skills/`)

| Skill                         | When                                                |
| ----------------------------- | --------------------------------------------------- |
| `toolkit`                     | This card                                           |
| **`daggerheart-ui`**          | **Router** — maturity + viewport; pick domain skill |
| `daggerheart-ui-references`   | `/references` SRD browsers (modern desktop)         |
| `daggerheart-ui-rules`        | `/rules` hub + topic browser                        |
| `daggerheart-ui-characters`   | Character sheet PC grid/studios                     |
| `daggerheart-ui-legacy`       | GM, homebrew, campaigns — match old code            |
| `daggerheart-ui-mobile`       | `<768px` maintenance — no redesign                  |
| `planning-with-files`         | Persistent `.planning/<slug>/` plans                |
| `playwright-skill`            | Writing/debugging Playwright & agent QA scripts     |
| `playwright-ci`               | CI workflows for browser tests                      |
| `tdd`                         | REQUIREMENTS.md + test-first steps                  |
| `ship-loop`                   | Format → check:fast → QA (`/ship`)                  |
| `scaffold-panel`              | New character-sheet panel (`/scaffold-panel`)       |
| `open-design-handoff`         | OD → production code                                |
| `character-sheet-sections`    | Grid/studio formula                                 |
| `browser-qa`                  | MCP + `pnpm qa:*`                                   |
| `daggerheart-check`           | `pnpm check:fast` / `pnpm check`                    |
| `refactoring-pass`            | Behavior-preserving refactors (book rules)          |
| `clean-code-review`           | Readability PR lens                                 |
| `release-it-pass`             | Pre-deploy / migration checklist                    |
| `recursive-decomposition`     | Map-reduce across many files / large audits         |
| `baseline-ui`                 | Spacing, hierarchy, typography polish (ibelick)     |
| `fixing-accessibility`        | WCAG, keyboard, focus, forms (ibelick)              |
| `fixing-motion-performance`   | Animation jank, compositor props (ibelick)          |
| `web-design-guidelines`       | Web platform + responsive (ehmo)                    |
| `ui-ux-pro-max`               | Design-system generation (greenfield UI)            |
| `vercel-react-best-practices` | Bundles, waterfalls, rerenders (Vercel)             |
| `vercel-composition-patterns` | Compound components, prop sprawl (Vercel)           |
| `code-review`                 | CodeRabbit CLI review (needs `coderabbit` auth)     |
| Ponytail suite                | `ponytail`, `-review`, `-audit`, `-debt`, `-help`   |

## Slash commands (`daggerheart-dev` plugin)

`/ship` · `/qa` · `/plan` · `/fix-ci` · `/review` · `/babysit` · `/scaffold-panel`

## User skills (`~/.cursor/skills/`)

`review-bugbot` · `review-security` · `babysit` · `split-to-prs`

## Local plugins (auto-loaded)

| Plugin                | Role                                         |
| --------------------- | -------------------------------------------- |
| `daggerheart-dev`     | Project slash commands                       |
| `cursor-team-kit`     | CI, deslop, verify-this, review-and-ship     |
| `planning-with-files` | Plan hooks + completion gate                 |
| `agent-skill-tdd`     | TDD skill                                    |
| `agent-rules-books`   | refactoring / clean-code / release-it skills |
| `ralph-loop`          | Iterate until done                           |
| `continual-learning`  | Update AGENTS.md from chats                  |
| `pr-review-canvas`    | HTML PR walkthrough                          |

Marketplace: enable **Vercel** + **Supabase** plugins.

## Skipped (already covered or wrong fit)

| Source                             | Why skipped                                                |
| ---------------------------------- | ---------------------------------------------------------- |
| `testdino-hq/playwright-skill`     | Already installed                                          |
| `ciembor/agent-rules-books`        | Local plugin `agent-rules-books`                           |
| `officialskills.sh` Vercel next-\* | Vercel marketplace plugin (nextjs, cache, upgrade)         |
| `wshobson/agents` (84 plugins)     | Install individual plugins on demand — too broad to bundle |
| `flyeric0212/cursor-rules`         | Overlaps `frontend-core.mdc`; Chinese-first generic rules  |
| `jnMetaCode/agency-agents-zh`      | Chinese agency templates, not project-specific             |
| ehmo iOS/Android/macOS skills      | Web-only app                                               |
| ui-ux-pro-max `ckm:*` skills       | Marketing/slides/banners — not sheet app scope             |
| coderabbit `autofix`               | Needs open GitHub PR with CodeRabbit threads               |

## MCP (`.cursor/mcp.json`)

`blowback` · `agent-browser` · `cdpilot` · `context7` · `github` · `supabase` · `vercel` · `open-design` (user)

## Hooks

`sessionStart` → dev server · `workspaceOpen` → plugins · `afterFileEdit` → Prettier

Reload Cursor after plugin/hook changes.
