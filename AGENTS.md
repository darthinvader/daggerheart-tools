# AGENTS.md — Daggerheart Tools

> This file is intended for AI coding agents. It describes the project's architecture, conventions, and workflows. When modifying files, follow the guidelines below and update this file if the changes affect any described process, tool, or convention.

---

## Project Overview

**Daggerheart Tools** is a fan-made companion web application for the Daggerheart TTRPG by Darrington Press. It is a client-side single-page application (SPA) that provides character building, campaign management, GM battle tracking, SRD reference browsing, and session scheduling.

The app is built **mobile-first** with responsive design, bottom drawers, touch-friendly targets, and offline-ready local storage fallbacks.

- **Language**: TypeScript (strict mode)
- **Framework**: React 19 (functional components + hooks)
- **Build tool**: Next.js 16 (Turbopack dev, webpack production build)
- **Router**: TanStack Router (file-based routing, code splitting)
- **Styling**: Tailwind CSS v4 with utility-first patterns
- **Backend / Auth**: Supabase (PostgreSQL + Row Level Security + Auth)
- **Package manager**: pnpm
- **Node version**: 20 (see `.nvmrc`)

---

## Technology Stack

| Layer                   | Libraries / Tools                                                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| UI Framework            | React 19, React DOM 19                                                                                                                  |
| Router                  | `@tanstack/react-router`, `@tanstack/router-cli` (`tsr`)                                                                                |
| Data Fetching / Caching | `@tanstack/react-query`                                                                                                                 |
| Forms                   | `@tanstack/react-form`                                                                                                                  |
| Virtualization          | `@tanstack/react-virtual` (reference list browsers)                                                                                     |
| Styling                 | Tailwind CSS v4, `tailwind-merge`, `clsx`, `class-variance-authority`                                                                   |
| UI Primitives           | Radix UI (`radix-ui`), `vaul` (drawers), `sonner` (toasts)                                                                              |
| Icons                   | `lucide-react`                                                                                                                          |
| Validation              | Zod v4                                                                                                                                  |
| Backend                 | Supabase JS client (`@supabase/supabase-js`)                                                                                            |
| Build / Dev             | Next.js 16 — **Turbopack** for `pnpm dev`, **webpack** for `pnpm build`                                                                 |
| Test Runner             | Vitest 4 with jsdom, `@testing-library/react`                                                                                           |
| Linting                 | ESLint 9 flat config, `typescript-eslint`, plus plugins for React, hooks, accessibility, regexp, sonarjs, perfectionist, unused imports |
| Formatting              | Prettier 3 + `prettier-plugin-tailwindcss`                                                                                              |
| Git Hooks               | Husky + lint-staged (pre-commit only)                                                                                                   |
| Bundle Analysis         | `@size-limit/file`, `pnpm size:report`                                                                                                  |
| Dependency Analysis     | `dependency-cruiser`, `knip`                                                                                                            |
| Spell Check             | `cspell`                                                                                                                                |

---

## Project Structure

```
src/
├── components/           # React components organized by feature or page
│   ├── ui/               # Shared UI primitives (Button, Input, Dialog, etc.)
│   ├── shared/           # Cross-cutting reusable components
│   ├── character-sheet/  # Character sheet UI
│   ├── character-creation/ # Full-page character creation (/character/$id/create)
│   ├── battle-tracker/   # GM combat tools
│   ├── campaign-detail/  # Campaign management + calendar + relationship map
│   ├── references/       # SRD reference browsers (see Reference Browser below)
│   ├── rules/            # Rules guide UI
│   └── ...
├── features/             # Feature-specific logic (not UI)
├── hooks/                # Custom React hooks
├── lib/                  # Core business logic, schemas, data, utilities
│   ├── api/              # Query client, query keys, API helpers
│   ├── data/             # Static SRD data + reference-loaders.ts, reference-counts.ts
│   ├── schemas/          # Zod schemas
│   ├── utils/            # General utilities (reference-colors.ts, etc.)
│   └── ...
├── routes/               # TanStack Router file-based routes
│   ├── references/       # SRD reference routes (see below)
│   ├── character/        # Character builder routes
│   ├── gm/               # GM tools routes
│   ├── campaigns/        # Campaign routes
│   ├── rules/            # Rules guide routes
│   └── ...
├── utils/                # Additional utilities
├── index.css             # Global styles + Tailwind imports
├── routeTree.gen.ts      # Auto-generated route tree (do not edit manually)
└── global-error-log.ts   # Global error / unhandled rejection capture
app/
└── [[...slug]]/          # Next.js catch-all — renders SPA client-side only
scripts/                  # dev-clean.mjs, ensure-dev-env.mjs, check.sh, etc.
tests/                    # Vitest tests (not inside src/)
supabase/migrations/      # PostgreSQL schema + RLS
```

### Key Directories Explained

- **`src/components/ui/`** — Low-level presentational components (CVA + Radix + `cn()`).
- **`src/components/references/browser/`** — Unified reference browser shell (list + detail + compare + filters). See **Reference Browser** section.
- **`src/lib/`** — Pure logic, schemas, static data. **Must not** import from `src/components/` or `src/routes/`.
- **`src/routes/references/`** — Thin route shells; heavy config lives in subfolders `-classes/`, `-equipment/`, `-inventory/`.
- **`src/routeTree.gen.ts`** — Generated by `pnpm routes:gen` or `pnpm routes:watch`.

---

## Reference Browser

The SRD reference UI uses a shared **browser pattern** under `src/components/references/browser/`.

### Architecture

| Piece                             | Role                                                                |
| --------------------------------- | ------------------------------------------------------------------- |
| `ReferencePage`                   | State, URL sync, filtering, sorting, compare drawer                 |
| `ReferenceRoutePage`              | Wires route search params → `ReferencePage`                         |
| `ReferenceBrowser`                | Split list/detail layout (desktop + mobile drawer)                  |
| `CompactList` + `CompactListItem` | Virtualized list (>16 rows), back-to-top                            |
| `reference-detail-layout.tsx`     | `DetailBody`, `DetailSection`, `DetailStat`, `MetaBadge`, `RefTerm` |
| `reference-glossary.ts`           | SRD-aligned tooltip copy + dynamic value hints                      |
| `filter-utils.ts`                 | Shared filter chip parsing and search helpers                       |
| `reference-loaders.ts`            | Lazy `import()` loaders for each reference dataset                  |
| `reference-counts.ts`             | Lazy counts for `/references` index                                 |

### Route pattern

Each reference route should:

1. Use a **loader** via `reference-loaders.ts` (keeps route chunks small).
2. Set `pendingMs: 0` and `pendingComponent: () => <ReferencePageSkeleton />`.
3. Build config with `useLoaderReferenceConfig(items, createXConfig)`.
4. Keep route files thin; put list/detail/config in `-feature/` subfolders when large.

Example shells: `classes.tsx`, `equipment.tsx`, `inventory.tsx` → `-classes/config.tsx`, etc.

### UI conventions

- **List rows**: `colorStripe` per category/item, `MetaBadge compact` for list badges (native `title`, not Radix).
- **Detail panel**: `DetailSection` / `DetailStat`; use `RefTerm` / `SmartTooltip` for glossary hints.
- **Tooltips**: `SmartTooltip` lazy-mounts Radix on desktop hover (avoids virtual-list render storms).
- **Filters**: `filterConfig.generateChips` + `apply` using `parseFilterChips` / `filterBySearchText` from `filter-utils.ts`.
- **Compare**: `getCompareItem` + `renderComparison` with `CompareGrid` / `CompareColumn`.
- **Virtual scroll to top**: use `virtualizer.scrollToIndex(0, { behavior: 'smooth' })` — do not use raw `scrollTo` on virtual lists.

### Reference routes

`adversaries`, `ancestries`, `classes`, `communities`, `domain-cards`, `environments`, `equipment`, `gm-moves`, `inventory` — all use the browser pattern.

---

## Build & Development Commands

All commands use **pnpm**.

| Command                                                                    | Description                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm dev`                                                                 | Start Next.js dev server on port 5173 (**Turbopack**)                                                                                                                                                                                                                                                                                                                                                                                                  |
| `pnpm dev:webpack`                                                         | Dev server with webpack (fallback if Turbopack issues)                                                                                                                                                                                                                                                                                                                                                                                                 |
| `pnpm dev:clean`                                                           | Kill port 5173 + stale Playwright Chrome, then `pnpm dev`                                                                                                                                                                                                                                                                                                                                                                                              |
| `pnpm ensure:dev`                                                          | Ensure dev server is running (used by agent browser workflow)                                                                                                                                                                                                                                                                                                                                                                                          |
| `pnpm dev:agent`                                                           | `pnpm dev` + cdpilot launcher (concurrent)                                                                                                                                                                                                                                                                                                                                                                                                             |
| `pnpm build`                                                               | Production build (`next build --webpack`) → `.next/`                                                                                                                                                                                                                                                                                                                                                                                                   |
| `pnpm start`                                                               | Serve production build locally (port 5173)                                                                                                                                                                                                                                                                                                                                                                                                             |
| `pnpm preview:build`                                                       | Build + start in one command                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `pnpm type-check`                                                          | TypeScript `--noEmit` (incremental)                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `pnpm test`                                                                | Vitest single run (`--run`)                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `pnpm test:backend`                                                        | Supabase/API schema contract tests (`tests/backend/`)                                                                                                                                                                                                                                                                                                                                                                                                  |
| `pnpm supabase:push`                                                       | Apply pending `supabase/migrations/` to linked remote (`SUPABASE_ACCESS_TOKEN` in `.env`; see `.cursor/MCP-LINUX.md`)                                                                                                                                                                                                                                                                                                                                  |
| `pnpm lint` / `lint:fix`                                                   | ESLint (cached; `src app tests scripts` only — never `.next/`)                                                                                                                                                                                                                                                                                                                                                                                         |
| `pnpm lint:fast`                                                           | Oxlint (~2s) — use for quick local feedback                                                                                                                                                                                                                                                                                                                                                                                                            |
| `pnpm check`                                                               | Full gate: type-check + format + ESLint + test + tokens + verify (parallel), then **production build**                                                                                                                                                                                                                                                                                                                                                 |
| `pnpm check:fast`                                                          | Oxlint + type-check + test + complexity in parallel (~40s typical)                                                                                                                                                                                                                                                                                                                                                                                     |
| `pnpm verify`                                                              | Agent-maintainability gate: knip + tokens + orphan-scan + barrel audit + largeness (`scripts/ponytail-verify.mjs`)                                                                                                                                                                                                                                                                                                                                     |
| `pnpm complexity`                                                          | File-size budget scan (`scripts/complexity-scan.mjs`); warn ≥500, error ≥800 lines                                                                                                                                                                                                                                                                                                                                                                     |
| `pnpm largeness` / `largeness:quiet` / `largeness:json`                    | Per-function structural complexity scan (`scripts/largeness-scan.mjs`, TS compiler): cyclomatic + cognitive + nesting + length. Warn cc≥15/cog≥20/nest≥4/≥80 lines; error cc≥25/cog≥40/nest≥5 (or ≥200 lines with cc≥20). `:quiet` = gate mode (also a `pnpm verify` probe). Companion skill: `largeness` (`.agents/skills/largeness/SKILL.md`)                                                                                                        |
| `pnpm tokens`                                                              | LLM token-cost scan (`scripts/token-scan.mjs`, `gpt-tokenizer` o200k_base); warn ≥6000, error ≥12000 tokens                                                                                                                                                                                                                                                                                                                                            |
| `pnpm skeleton` / `skeleton:map` / `skeleton:select`                       | AST skeleton generator (`scripts/skeleton-scan.mjs`, real TS compiler). Signatures + elided bodies (~60–75% off function-heavy files); `:map` → repo map (file → exported symbols); `:select -- <q> --budget N` → budget-constrained symbol-graph selection (import + call graph + PageRank + cohesion; mincut-style smallest provably-relevant context); `--chat <file>` seeds personalized PageRank from files being edited (Aider repo-map pattern) |
| `pnpm mcp:catalog` / `mcp:names` / `mcp:full` / `mcp:query` / `mcp:expand` | Tiered MCP tool catalog (`scripts/mcp-catalog-scan.mjs`) — the "MCP Tools Tax" fix. Summary tier = 21% of full-schema cost (79% saved) for this repo's 7 servers / 119 tools; `mcp:query "<task>"` → Tool-Attention top-k relevant tools (keyword overlap, no embeddings); `mcp:expand -- <tool>` hydrates one full schema on demand                                                                                                                   |
| `pnpm format`                                                              | Prettier write                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `pnpm routes:gen`                                                          | Regenerate `routeTree.gen.ts` **required after route file changes**                                                                                                                                                                                                                                                                                                                                                                                    |
| `pnpm routes:watch`                                                        | Watch mode for route generation                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `scripts/check.sh`                                                         | Same as `pnpm check` (parallel checks, then production build)                                                                                                                                                                                                                                                                                                                                                                                          |

**Agent browser QA** (requires `pnpm ensure:dev` first): `pnpm qa:character-sheet`, `pnpm qa:stats-section`, `pnpm qa:rest-studio`, `pnpm qa:rest-studio:responsive`, `pnpm qa:rest-dice`, `pnpm qa:downtime-projects`. Shared bootstrap: `scripts/qa/_bootstrap.mjs`. Stats batch audit: `scripts/qa/batch-audit.mjs` (grid + flow layouts, one browser session).

**Backend security QA** (no dev server needed; hits the linked Supabase project): `pnpm qa:security` — live anon/authenticated/cross-user RLS + storage checks (`scripts/qa/security-rls-qa.mjs`). Requires the QA user (`dev:auth:seed`) and the throwaway user B (`rls-qa-b@daggerheart-qa.invalid`, created via Management API SQL — see the script header).

**Site-wide QA** (requires `pnpm ensure:dev`): `pnpm qa:seed` (idempotent demo data: 3 QA accounts — `qa-gm`/`qa-player1`/`qa-player2` `@daggerheart-qa.invalid` — campaign with members/NPCs/quests, homebrew, soundboard, poll, battle) then `pnpm qa:site` (`scripts/qa/site-wide-qa.mjs`) — logs in as qa-gm, sweeps every major route desktop + anon + mobile smoke, screenshots to `visual-qa/<ts>/`, fails on console/page/network errors. Companions: `pnpm qa:edge` (bad IDs, invalid invite/poll codes, empty states, permission boundaries, overflow scan) and `pnpm qa:features` (real clicks: sheet tabs, damage calculator, dice, search/compare/palette, poll vote, homebrew star/split, theme). Known-noise filters: the TanStack Router `useInsertionEffect` dev warning (upstream, stripped in prod) and aborted dice-audio preloads on tab switch (`@3d-dice` logs "Unable to load audio" when its preload is cancelled).

**Performance tips**

- Prefer `pnpm preview:build` when reviewing UI without editing (no dev compile wait).
- `.vscode/settings.json` excludes `.next/` and `node_modules/` from file watchers.
- First dev visit to a route compiles that chunk; subsequent loads are fast with Turbopack.

---

## Code Style & Conventions

### Formatting (Prettier)

- Print width 80, semicolons, single quotes, 2-space indent, Tailwind class sorting via `cn`/`clsx`/`cva`.

### Import Alias

Use `@/` → `./src`. Avoid deep relative paths (`../../../`).

### Component Patterns

- Functional components with explicit prop interfaces.
- `cn()` for conditional classes; CVA for variants.
- Radix UI + `asChild` where established.
- Mobile-first: drawers (`vaul`) before desktop modals.

### Accessibility

- Skip-to-content link in root layout; `aria-live` announcer; `jsx-a11y` ESLint plugin.

---

## Testing

- **Vitest 4** + jsdom, `tests/` at repo root, `vitest.setup.ts` stubs `matchMedia`.
- Do not commit `.only` tests.

```bash
pnpm test
pnpm test:backend
pnpm test:ui
pnpm test:coverage
```

---

## Routing

TanStack Router file-based routing in `src/routes/`.

- `src/routes/__root.tsx` — root layout (Navbar, Toaster, `TooltipProvider`).
- `src/routeTree.gen.ts` — **auto-generated; do not edit**.
- After adding/renaming route files: `pnpm routes:gen`.
- Router config in `app/[[...slug]]/spa-layout.tsx`:
  - `defaultPreload: 'intent'`
  - `defaultPendingMs: 50`
  - `defaultPendingMinMs: 0`

---

## State Management & Data Fetching

- **Server state**: TanStack Query (`staleTime` 1 min, `retry` 1, no refetch on focus).
- **Client state**: React hooks / component state (no Redux/Zustand).
- **Forms**: TanStack Form; validation via Zod in `src/lib/schemas/`.

---

## Backend & Database

Supabase: Auth + PostgreSQL + RLS. Migrations in `supabase/migrations/` — consolidated (July 2026) into 4 files applied in order: `000_reset.sql` (dev-only full wipe), `001_schema.sql` (tables/enums/indexes), `002_functions.sql` (functions + triggers), `003_policies.sql` (RLS + grants + storage bucket). Apply to the linked remote with `pnpm supabase:apply:sql supabase/migrations/<file>` (Management API; no CLI needed). After mass DDL, refresh PostgREST with `NOTIFY pgrst, 'reload schema';`.

```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

No server-side app code in this repo — client SPA only.

---

## Deployment

**Next.js wraps a TanStack Router SPA.**

- Dev: `pnpm dev` → `next dev -p 5173` (Turbopack)
- Build: `pnpm build` → `next build --webpack`
- Output: `.next/` (not `dist/`)
- `app/[[...slug]]/client-wrapper.tsx` loads SPA with `ssr: false`

---

## CI

GitHub Actions workflow: `.github/workflows/ci.yml` — runs on push/PR.

---

## VS Code / Cursor Setup

Checked in under `.vscode/`:

**`settings.json`** — watcher/search excludes for `.next` and `node_modules`; `typescript.tsserver.maxTsServerMemory: 4096`.

**`extensions.json`** — Prettier, ESLint, Tailwind IntelliSense, Vitest, Error Lens, Path Intellisense.

**Cursor rules** — `.cursor/rules/frontend-core.mdc`, `browser-testing.mdc`, `react-components.mdc`, `ponytail.mdc`.

---

## AI tooling (Cursor)

Full map: skill **`toolkit`** (`.cursor/skills/toolkit/SKILL.md`).

| Layer                        | What                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Slash commands               | **`/plan`**, **`/ship`**, **`/qa`**, **`/fix-ci`**, **`/review`**, **`/babysit`**, **`/scaffold-panel`**                                                                                                                                                                                                                                                                                                                     |
| Project skills               | **`daggerheart-ui`** (+ `daggerheart-ui-references`, `-rules`, `-characters`, `-legacy`, `-mobile`), `character-sheet-sections`, `planning-with-files`, `playwright-skill`, `playwright-ci`, `tdd`, `ship-loop`, `refactoring-pass`, `release-it-pass`, `clean-code-review`, `recursive-decomposition`, ibelick UI skills, `vercel-react-best-practices`, `vercel-composition-patterns`, `code-review`, + QA/ponytail        |
| Installed via `skills-lock`  | `.agents/skills/` — restore with `npx skills experimental_install`                                                                                                                                                                                                                                                                                                                                                           |
| User skills                  | `review-bugbot`, `review-security`, `babysit`, `split-to-prs`                                                                                                                                                                                                                                                                                                                                                                |
| Local plugins                | `daggerheart-dev`, `cursor-team-kit`, `planning-with-files`, `agent-skill-tdd`, `agent-rules-books`, `ralph-loop`, `continual-learning`, `pr-review-canvas`                                                                                                                                                                                                                                                                  |
| Cursor rules                 | `frontend-core`, `react-components`, `browser-testing`, `performance-bundles`, `token-leverage` (auto, guardrail-style negative constraints: MCP summary tier + `mcp:query` + skeleton selectors over whole files/full schemas; keep rules/AGENTS.md stable = cached prompt prefix)                                                                                                                                          |
| Hooks                        | `sessionStart` → dev server + token briefing (best-effort); `preToolUse` (Read) → **auto skeleton** on files >=6000 tok (`scripts/pretool-read-guard.mjs`); `afterFileEdit` → Prettier + token gate (`scripts/token-check-file.mjs`); `preCompact` → re-anchor reminder. **Dependable layer** = `.cursor/rules/token-leverage.mdc` + `pnpm check` tokens step (hook `additional_context` is often dropped by a Cursor race). |
| Indexing                     | `.cursorindexingignore` — keeps `src/lib/data/**`, migrations, `routeTree.gen.ts` out of `@codebase` semantic search (still `@file`-able)                                                                                                                                                                                                                                                                                    |
| Agent artifacts (gitignored) | `.planning/`, `.requirements/`                                                                                                                                                                                                                                                                                                                                                                                               |
| Marketplace                  | Enable **Vercel** + **Supabase** plugins (Next.js/Turbopack/shadcn + Postgres/RLS skills)                                                                                                                                                                                                                                                                                                                                    |
| MCP                          | `.cursor/mcp.json` — blowback, agent-browser, cdpilot, context7, github, supabase (stdio + PAT), vercel (`mcp-remote`); Linux OAuth issues: `.cursor/MCP-LINUX.md`; **Open Design** is user-scoped                                                                                                                                                                                                                           |
| Subagents                    | `bugbot`, `security-review`, `ci-investigator`, `explore`, `performance-optimizer`, `deployment-expert`                                                                                                                                                                                                                                                                                                                      |
| Optional marketplace         | `wshobson/agents` (84 plugins — install à la carte); CodeRabbit plugin if using `code-review` skill                                                                                                                                                                                                                                                                                                                          |

After plugin or hook changes: **Developer → Reload Window**.

### Token leverage stack (installed in-repo — no extra npm packages)

All of this runs on existing deps (`gpt-tokenizer`, TypeScript compiler API). **Nothing to `pnpm install`** beyond what the repo already has.

| Tool            | Command                                                  | Role                                                |
| --------------- | -------------------------------------------------------- | --------------------------------------------------- |
| MCP catalog     | `pnpm mcp:catalog`                                       | Summary tier (~6.2k tok vs ~29k full for 119 tools) |
| MCP query       | `pnpm mcp:query "<task>"`                                | Top-k relevant tools (Tool-Attention keyword proxy) |
| MCP expand      | `pnpm mcp:expand -- <tool>`                              | One full schema on demand                           |
| Skeleton        | `pnpm skeleton <path>`                                   | AST signatures + elided bodies                      |
| Skeleton select | `pnpm skeleton:select -- <q> [--chat <file>] --budget N` | Import + call graph, PageRank min-cut selection     |
| Token scan      | `pnpm tokens` / `pnpm tokens:file`                       | Per-file budgets (warn 6000 / error 12000)          |
| Read guard      | automatic via `preToolUse` hook                          | Blocks whole-file Read >=6000 tok; returns skeleton |

**Optional external tools** (not installed — invoke on demand):

| Tool           | Command                                                                                  | When                                                                    |
| -------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| mincut-context | `pnpm mincut:pack -- "<task>" --budget 4000`                                             | Symbol-level min-cut (finer than our file-level `skeleton:select`)      |
| token-pilot    | [github.com/Digital-Threads/token-pilot](https://github.com/Digital-Threads/token-pilot) | Full smart_read MCP suite if you outgrow hooks                          |
| sqz / squeez   | [github.com/ojuschugh1/sqz](https://github.com/ojuschugh1/sqz)                           | Tool-output compression (needs reliable `afterMCPExecution`)            |
| SWE-Pruner     | `pnpm swe:prune -- "<query>" <file>` + local daemon (`SWE_PRUNER_URL`)                   | Line-level pruning on **hook-blocked** large reads only (~2–3 GiB VRAM) |
| ACE playbook   | `pnpm ace:reflect` / `ACE_AUTO_REFLECT=1` on compact                                     | ≤1 LLM reflect per compaction; see `docs/swe-pruner-ace-budget.md`      |

Cursor does not have Claude Code's native MCP Tool Search — our `mcp:catalog` / `mcp:query` layer replaces that.

**GPU/API budget (3080):** SWE-Pruner ~2–3 GiB VRAM, &lt;100 ms × ~5–15 blocked reads/session.
ACE is API-bound — run manually or on compact, not every tool call. Full math:
[`docs/swe-pruner-ace-budget.md`](../docs/swe-pruner-ace-budget.md).

### Ponytail mega-refactor (agent-maintainability)

When the owner asks for repo-wide simplification (`/ponytail-audit`, "fix all",
"audit and fix"), use skill **`ponytail-audit`** (`.cursor/skills/ponytail-audit/SKILL.md`):

1. **Deep discovery** — knip, orphan files, largest files, demo imports, barrels, `git status` (never blind `git checkout src/`).
2. **Ledger with tiers A/B/C/D** — execute **all A+B in one session**; defer C/D with reason.
3. **Verify** — `pnpm check:fast` after each batch; **`pnpm check`** (incl. build) once before ship; domain QA when sync/search/grid touched.
4. **Report** — done / deferred / commit recommendation (owner may not read code).

Report-only (`/ponytail-audit report`) only when explicitly requested. Do not
stop after findings and wait for another "fix all".

### Token budget (agent context cost)

When the owner asks to count/minimize LLM tokens (`/ponytail-tokens`, "minimize
tokens", "make it cheaper for AI"), use skill **`ponytail-tokens`**
(`.cursor/skills/ponytail-tokens/SKILL.md`) — the token-focused companion to
ponytail-audit:

1. **Measure** — `pnpm tokens` (per-file `gpt-tokenizer` `o200k_base` counts;
   proxy for Claude, ±10% absolute, accurate ranking + gates) + a comment-density probe.
2. **Classify, don't minify** — strip comments that only narrate the code
   (`// Return the result`, `/** Get the user */`, section banners, `@param`
   that restates the type); **keep** intent (SRD rules, non-obvious WHY,
   constraints, disambiguation, lifecycle semantics). Never shorten identifier
   names or whitespace — that is the minification trap (hurts agent search,
   ~12% resolution drop) and is tier D.
3. **Execute A/B** — top ~15–20 comment-dense files, `pnpm check:fast` per batch.
4. **Verify + report** — `pnpm tokens` delta + **`pnpm check`** (tokens step is
   in the gate) + measured before→after per file.

Budgets: `token-scan.config.json` (`warn` 6000, `error` 12000). Excludes
`src/lib/data/**`, `src/types/**`, `routeTree.gen.ts`; `src/lib/schemas/**` is
warn-only (splitting cohesive Zod hurts more than it saves).

### UI skills (product maturity)

| Tier            | Routes                                      | Skill                                                                                                                                                                                                                                                                                                                 |
| --------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Modern desktop  | `/references/*`, `/rules/*`, `/character/*` | `daggerheart-ui-references`, `-rules`, `-characters`                                                                                                                                                                                                                                                                  |
| Modern desktop  | `/gm/*`                                     | GM chrome: `GmWorkspacePage` + `gm-surface.tsx` primitives                                                                                                                                                                                                                                                            |
| Modern desktop  | `/homebrew/*`                               | Workshop chrome: full-bleed shell, left sidebar tab nav (`HomebrewSidebarNav`, chips on mobile), `HomebrewChipTabs` + `HomebrewToolbar`, canonical `CONTENT_TYPE_CONFIG` (stripe + tone icon square), `MetaBadge compact` chips, `GmEmptyState`/`GmStatTile`; user-facing copy says "split" (DB fields stay `fork_*`) |
| Legacy          | campaigns, `/schedule`                      | `daggerheart-ui-legacy` — match existing; no forced migration                                                                                                                                                                                                                                                         |
| Mobile (<768px) | All                                         | `daggerheart-ui-mobile` — smoke/regression only until mobile pass                                                                                                                                                                                                                                                     |

Router: **`daggerheart-ui`**. Desktop/laptop/tablet (≥768px) share the same patterns.

---

## Notes for Agents

1. **Next.js + TanStack Router SPA** — not Vite; not Next.js App Router pages for features.
2. **Keep `src/lib/` free of React/route imports.**
3. **Prefer `@/` imports.**
4. **Run `pnpm routes:gen`** after `src/routes/` changes.
5. **Reference routes**: use loaders + `ReferenceRoutePage`; align tooltips with `reference-glossary.ts` / SRD.
6. **Mobile-first** UI; touch targets; drawers on narrow viewports.
7. **Browser QA**: run `pnpm ensure:dev` first; use blowback/cdpilot/agent-browser MCP (see `browser-testing.mdc`).
8. **Update this file** when changing dev workflow, reference architecture, or conventions agents rely on.
9. **Character sheet sections**: follow the unified grid + flow formula in [`docs/character-sheet-section-formula.md`](../docs/character-sheet-section-formula.md). Use `equipment-section.tsx` as the multi-panel orchestrator template; each panel follows the `*-studio.tsx` shell + `use-*-studio-core` + `*-studio-parts` layering (see shop, inventory, gold, worn gear). Do not reimplement grid/shelve/breakpoints per section.
10. **Backend schema contract**: when changing `src/lib/api/characters.ts` writes or `supabase/migrations/` for `characters`, update `src/lib/api/characters-db-schema.ts` and run `pnpm test:backend`. Optional late-migration columns go in `CHARACTER_DB_OPTIONAL_COLUMNS`. **Apply migrations to hosted Supabase** after adding SQL: `supabase login` then `pnpm supabase:push` (or Supabase MCP `apply_migration` when MCP is connected). Migrations in git are **not** auto-applied to remote.
11. **Equipment subsection pattern**: shop/inventory use `GearBazaar` + shared `gear-bazaar` primitives; gold uses `GoldVault` + `useGoldStudioCore`; worn gear uses `EquipmentKitHub` + `useEquipmentKitStudioCore`. Gold display prefs: always `resolveGoldDisplayPrefs(gold, campaignShowCoins)` for badges and shop labels.
12. **AI toolkit**: `/plan` for multi-hour work (`.planning/`); `/ship` before finishing; `/fix-ci` + `/review` + `/babysit` for PR flow; `daggerheart-ui` routes UI/a11y/perf skills; `playwright-skill` for QA scripts; `tdd` for lib logic; `recursive-decomposition` for wide codebase audits; invoke `toolkit` skill for full map.
13. **Homebrew visibility & history**: Homebrew uses a three-state visibility model (`private`, `draft`, `public`) managed in `src/lib/schemas/homebrew.ts`; new creations default to `draft` and the dashboard has its own Drafts tab (draft ≠ private — don't lump them). Drafts/private are owner-only unless shared with collaborators; public = released to everyone. The `campaign_only` visibility is retired (now in the consolidated `supabase/migrations/001_schema.sql` CHECK + `002_functions.sql`/`003_policies.sql` homebrew functions/policies). Every meaningful update records a linear revision in `homebrew_revisions`, shown in the view/edit panel sidebars; owners/collaborators always see history, and released items' history is world-readable. **Apply migrations to hosted Supabase** after adding SQL: `pnpm supabase:apply:sql supabase/migrations/<file>`.
14. **Token budget** (`pnpm tokens`, `gpt-tokenizer` o200k_base): keep source files under **6000 tokens warn / 12000 error**. Schemas (`src/lib/schemas/**`) and SRD data (`src/lib/data/**`) are excluded/warn-only — cohesion beats token savings there. The tokenizer is a Claude proxy (±10% absolute, accurate ranking). Prefer **intent-only comments** — strip JSDoc that narrates an obvious function/field name (the `frontend-core` rule already forbids it); KEEP SRD-rule explanations, behavior parentheticals ("resets on long rest"), and `@public` dynamic-import tags. Do NOT minify names/whitespace — research shows minification cuts ~12% of agent resolution rate.
