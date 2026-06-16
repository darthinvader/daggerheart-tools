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

| Goal               | Command / skill                                         |
| ------------------ | ------------------------------------------------------- |
| Multi-hour feature | `/plan` → `planning-with-files` → optional `ralph-loop` |
| Finish & verify    | `/ship` → `ship-loop`                                   |
| CI red             | `/fix-ci` → team-kit `fix-ci` or `ci-investigator`      |
| PR review          | `/review` → `review-bugbot` + `clean-code-review`       |
| PR merge-ready     | `/babysit`                                              |
| Extend QA scripts  | `playwright-skill`, `playwright-ci`                     |
| Lib logic / TDD    | `tdd` (creates `.requirements/<date>_<feature>/`)       |
| Deploy safety      | `release-it-pass` + Vercel MCP                          |
| New sheet panel    | `/scaffold-panel`                                       |
| Browser QA         | `/qa` or `browser-qa`                                   |

## Project skills (`.cursor/skills/`)

| Skill                      | When                                              |
| -------------------------- | ------------------------------------------------- |
| `toolkit`                  | This card                                         |
| `planning-with-files`      | Persistent `.planning/<slug>/` plans              |
| `playwright-skill`         | Writing/debugging Playwright & agent QA scripts   |
| `playwright-ci`            | CI workflows for browser tests                    |
| `tdd`                      | REQUIREMENTS.md + test-first steps                |
| `ship-loop`                | Format → check:fast → QA (`/ship`)                |
| `scaffold-panel`           | New character-sheet panel (`/scaffold-panel`)     |
| `open-design-handoff`      | OD → production code                              |
| `character-sheet-sections` | Grid/studio formula                               |
| `browser-qa`               | MCP + `pnpm qa:*`                                 |
| `daggerheart-check`        | `pnpm check:fast` / `pnpm check`                  |
| `refactoring-pass`         | Behavior-preserving refactors (book rules)        |
| `clean-code-review`        | Readability PR lens                               |
| `release-it-pass`          | Pre-deploy / migration checklist                  |
| Ponytail suite             | `ponytail`, `-review`, `-audit`, `-debt`, `-help` |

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

## MCP (`.cursor/mcp.json`)

`blowback` · `agent-browser` · `cdpilot` · `context7` · `github` · `supabase` · `vercel` · `open-design` (user)

## Hooks

`sessionStart` → dev server · `workspaceOpen` → plugins · `afterFileEdit` → Prettier

Reload Cursor after plugin/hook changes.
