# AGENTS.md — Daggerheart Tools

> This file is intended for AI coding agents. It describes the project's architecture, conventions, and workflows. When modifying files, follow the guidelines below and update this file if the changes affect any described process, tool, or convention.

---

## Project Overview

**Daggerheart Tools** is a fan-made companion web application for the Daggerheart TTRPG by Darrington Press. It is a client-side single-page application (SPA) that provides character building, campaign management, GM battle tracking, SRD reference browsing, and session scheduling.

The app is built **mobile-first** with responsive design, bottom drawers, touch-friendly targets, and offline-ready local storage fallbacks.

- **Language**: TypeScript (strict mode)
- **Framework**: React 19 (functional components + hooks)
- **Build tool**: Next.js 16 (dev server + production build)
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
| Router                  | `@tanstack/react-router`, `@tanstack/router-plugin/vite`                                                                                |
| Data Fetching / Caching | `@tanstack/react-query`                                                                                                                 |
| Forms                   | `@tanstack/react-form`                                                                                                                  |
| Virtualization          | `@tanstack/react-virtual`                                                                                                               |
| Styling                 | Tailwind CSS v4, `tailwind-merge`, `clsx`, `class-variance-authority`                                                                   |
| UI Primitives           | Radix UI (`radix-ui`), `vaul` (drawers), `sonner` (toasts)                                                                              |
| Icons                   | `lucide-react`                                                                                                                          |
| Validation              | Zod v4                                                                                                                                  |
| Backend                 | Supabase JS client (`@supabase/supabase-js`)                                                                                            |
| Build / Dev             | Next.js 16 — Turbopack for `next dev`, webpack for `next build`                                                                         |
| Test Runner             | Vitest 4 with jsdom, `@testing-library/react`, `@testing-library/jest-dom`                                                              |
| Linting                 | ESLint 9 flat config, `typescript-eslint`, plus plugins for React, hooks, accessibility, regexp, sonarjs, perfectionist, unused imports |
| Formatting              | Prettier 3 + `prettier-plugin-tailwindcss`                                                                                              |
| Git Hooks               | Husky + lint-staged                                                                                                                     |
| Commit Messages         | Commitlint with conventional-commit base (all rules relaxed to permissive)                                                              |
| Bundle Analysis         | `rollup-plugin-visualizer`, `@size-limit/file`                                                                                          |
| Dependency Analysis     | `dependency-cruiser`, `madge`, `knip`                                                                                                   |
| Spell Check             | `cspell`                                                                                                                                |

---

## Project Structure

```
src/
├── components/           # React components organized by feature or page
│   ├── ui/               # Shared UI primitives (Button, Input, Dialog, etc.)
│   ├── shared/           # Cross-cutting reusable components
│   ├── character-sheet/  # Character sheet UI
│   ├── character-onboarding/
│   ├── battle-tracker/   # GM combat tools
│   ├── campaign-detail/  # Campaign management + calendar + relationship map
│   ├── references/       # SRD reference browsers
│   ├── rules/            # Rules guide UI
│   └── ...               # Other feature folders (equipment, inventory, rest, etc.)
├── features/             # Feature-specific logic (not UI)
│   ├── campaigns/
│   ├── characters/
│   ├── homebrew/
│   ├── shop/
│   └── ...
├── hooks/                # Custom React hooks
├── lib/                  # Core business logic, schemas, data, utilities
│   ├── api/              # Query client, query keys, API helpers
│   ├── calendar/         # Campaign calendar engine
│   ├── character-stats-engine/
│   ├── data/             # Static SRD data (classes, equipment, domains, etc.)
│   ├── schemas/          # Zod schemas (characters, campaigns, adversaries, etc.)
│   ├── types/            # Shared TypeScript types
│   ├── utils/            # General utility functions
│   └── ...
├── routes/               # TanStack Router file-based routes
│   ├── index.tsx         # Home page
│   ├── character/        # Character builder routes
│   ├── gm/               # GM tools routes
│   ├── campaigns/        # Campaign routes
│   ├── references/       # SRD reference routes
│   ├── rules/            # Rules guide routes
│   ├── schedule/         # Session scheduling routes
│   └── ...
├── utils/                # Additional utilities (search, etc.)
├── index.css             # Global styles + Tailwind imports
├── index.css             # Global styles + Tailwind imports
├── routeTree.gen.ts      # Auto-generated route tree (do not edit manually)
└── global-error-log.ts   # Global error / unhandled rejection capture
```

### Key Directories Explained

- **`src/components/ui/`** — Low-level presentational components styled with Tailwind and CVA (e.g., Button, Input, Dialog, Sheet). These are the closest thing to a "design system" in the project.
- **`src/components/shared/`** — Reusable mid-level components used across multiple features (e.g., search inputs, editable sections, responsive modals).
- **`src/lib/`** — Pure logic, schemas, and static data. This should not import from `src/components/` or `src/routes/` to keep it dependency-clean.
- **`src/features/`** — Domain-specific logic that doesn't fit neatly into a single component (e.g., campaign CRUD logic, shop state machines).
- **`src/routes/`** — Every file here becomes a route via TanStack Router's file-based convention. The `routeTree.gen.ts` is generated by `tsr generate` or `tsr watch`.
- **`tests/`** — Co-located test files (not inside `src/`). Uses Vitest + jsdom.
- **`supabase/migrations/`** — SQL migration files for the Supabase PostgreSQL schema and RLS policies.

---

## Build & Development Commands

All commands use **pnpm**.

| Command               | Description                                                |
| --------------------- | ---------------------------------------------------------- |
| `pnpm dev`            | Start Next.js dev server (port 5173)                       |
| `pnpm build`          | Build production bundle to `.next/`                        |
| `pnpm preview`        | Preview the production build locally (port 5173)           |
| `pnpm preview:build`  | Build + preview in one command                             |
| `pnpm type-check`     | Run TypeScript compiler in no-emit mode                    |
| `pnpm test`           | Run Vitest tests once (`--run`)                            |
| `pnpm test:ui`        | Run Vitest with interactive UI                             |
| `pnpm test:coverage`  | Run tests with V8 coverage report                          |
| `pnpm lint`           | Run ESLint across the project                              |
| `pnpm lint:fix`       | Auto-fix ESLint issues                                     |
| `pnpm format`         | Format all files with Prettier                             |
| `pnpm format:check`   | Check formatting without writing                           |
| `pnpm routes:gen`     | Generate TanStack Router route tree manually               |
| `pnpm routes:watch`   | Watch mode for route generation                            |
| `pnpm analyze:bundle` | Build with Rollup visualizer (`ANALYZE=true`)              |
| `pnpm analyze:deps`   | Check for circular dependencies with `madge`               |
| `pnpm analyze:unused` | Find unused exports with `knip`                            |
| `pnpm analyze:size`   | Build and run `size-limit` (limit: 500 KB for JS assets)   |
| `pnpm complexity`     | Run custom complexity report script                        |
| `pnpm spell`          | Run `cspell` on source files                               |
| `pnpm depcruise`      | Run `dependency-cruiser` to detect circular deps / orphans |

There is also a convenience script at `scripts/check.sh` that runs type-check, format-check, lint, and tests sequentially.

---

## Code Style & Conventions

### Formatting (Prettier)

- **Print width**: 80 characters
- **Semicolons**: enabled
- **Quotes**: single
- **Trailing commas**: ES5
- **Tabs**: 2 spaces (no tabs)
- **Tailwind class sorting**: enabled via `prettier-plugin-tailwindcss`
- Tailwind utility functions recognized: `clsx`, `cn`, `cva`

### Linting (ESLint 9 Flat Config)

Key rules enforced:

- TypeScript `no-explicit-any` is a **warning** (not error).
- `no-console` is a **warning**, but `info`, `warn`, and `error` are allowed.
- `prefer-const`, `no-var`, `object-shorthand`, `prefer-template` are **errors**.
- **Module size guardrails**: `max-lines` (1400), `max-lines-per-function` (220), and `complexity` (15) are warnings.
- React Hooks rules are enforced (`exhaustive-deps`, `rules-of-hooks`).
- `react-refresh/only-export-components` warns if non-component exports block Fast Refresh.
- `unused-imports/no-unused-imports` and `no-unused-vars` (via unused-imports plugin) warn on dead code; prefix with `_` to ignore.
- `perfectionist/sort-imports` auto-sorts imports into groups: builtin → external → internal → relative.
- Test files (`*.test.{ts,tsx}`) disable `no-console` and `no-explicit-any`, and forbid `.only` tests.

### TypeScript

- Strict mode enabled.
- `noUnusedLocals` and `noUnusedParameters` are **true**.
- `verbatimModuleSyntax` is enabled; use `import type { ... }` for type-only imports.
- Target: ES2022, DOM libraries.
- Module resolution: `bundler`.

### Import Alias

The project uses `@/` as the sole path alias mapping to `./src`.

```ts
// Preferred
import { cn } from '@/lib/utils';

// Avoid deep relative paths when possible
```

### Component Patterns

- Functional components with explicit prop interfaces.
- Use `cn()` from `@/lib/utils` for conditional Tailwind class merging.
- Use `class-variance-authority` (CVA) for component variants (e.g., button sizes/colors).
- Use Radix UI primitives for accessibility (dialogs, dropdowns, tabs, etc.).
- `asChild` pattern is used in several components for polymorphic rendering.
- Loading states: use `isLoading` + `loadingText` props on buttons; show skeletons for deferred UI.

### Accessibility

- A skip-to-content link is present in the root layout.
- `aria-live` announcer component exists for screen-reader notifications.
- `jsx-a11y` ESLint plugin is installed.

---

## Testing

- **Framework**: Vitest 4 with jsdom environment.
- **Setup file**: `vitest.setup.ts` (stubs `window.matchMedia` for responsive hooks).
- **Globals**: enabled (no need to import `describe`, `it`, `expect`).
- **Location**: `tests/` directory at project root.
- **Coverage**: `@vitest/coverage-v8`.

### Writing Tests

- Import the code under test from `../src/...` paths.
- Use helper factories for complex test data (common pattern in existing tests).
- Do not commit `.only` — it is blocked by `eslint-plugin-no-only-tests`.

### Running Tests

```bash
pnpm test          # CI mode (single run)
pnpm test:ui       # Interactive browser UI
pnpm test:coverage # With coverage report
```

---

## Routing

The app uses **TanStack Router** with **file-based routing**.

- Routes live in `src/routes/`.
- `src/routes/__root.tsx` is the root layout (contains Navbar, Toaster, skip-to-content link, error boundaries).
- `src/routeTree.gen.ts` is auto-generated — **do not edit it manually**.
- After adding or renaming route files, run `pnpm routes:gen` (or keep `pnpm routes:watch` running in dev).
- Router config in `app/[[...slug]]/spa-layout.tsx` sets:
  - `defaultPreload: 'intent'`
  - `defaultPendingMs: 100`
  - `defaultPendingMinMs: 200`

---

## State Management & Data Fetching

- **Server state**: TanStack Query (`@tanstack/react-query`) with a global `QueryClient` configured in `src/lib/api/query-client.ts`.
  - `staleTime`: 1 minute
  - `retry`: 1
  - `refetchOnWindowFocus`: false
  - Typed query keys are defined for major domains (e.g., `characterQueryKeys`).
- **Client / local state**: React hooks and component state. No global state library (Zustand, Redux, etc.) is used.
- **Forms**: TanStack Form (`@tanstack/react-form`) for complex form UIs.
- **Validation**: Zod schemas in `src/lib/schemas/` are the source of truth for data shapes.

---

## Backend & Database

The app uses **Supabase** as its backend:

- **Auth**: Supabase Auth (email/password, magic links, OAuth as needed).
- **Database**: PostgreSQL with Row Level Security (RLS) policies.
- **Migrations**: SQL files in `supabase/migrations/` (numbered sequentially). The project has 14+ migrations covering schema, RLS, functions, campaign entities, calendars, beastforms, scheduling, soundboard, shop settings, and security fixes.
- **Realtime**: Some features may use Supabase Realtime (see `scripts/enable-realtime.sql`).

### Environment Variables

Required in `.env` (see `.env.example`):

```
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

These are the **only** runtime secrets. No server-side code runs in this repo.

---

## Deployment

The project is a **Next.js app** that wraps a **TanStack Router SPA**.

- Next.js provides the dev server (`pnpm dev` → `next dev -p 5173`, Turbopack default) and build pipeline
- The `app/[[...slug]]/` catch-all route renders the SPA client-side only (`ssr: false` via `next/dynamic`)
- TanStack Router handles all client-side routing via `src/routes/`
- **Build command**: `pnpm build` → `next build --webpack`
- **Output directory**: `.next`

---

## Security Considerations

- **All data access goes through Supabase RLS policies** — never trust the client.
- **No secrets are baked into the bundle** except the Supabase anon key, which is public by design.
- **Zod validation** is used on both client inputs and (ideally) any edge functions.
- **Console logging**: `no-console` ESLint rule warns against stray logs; `info`/`warn`/`error` are permitted.
- **Global error capture**: `src/global-error-log.ts` pushes errors to `window.__APP_ERRORS__` for production diagnostics.

---

## Git Workflow & Commit Conventions

- **Pre-commit hook** (Husky + lint-staged):
  - Staged `*.{ts,tsx,js,jsx}` files are auto-fixed by ESLint.
  - Staged `*.{ts,tsx,js,jsx,json,css,scss,md}` files are formatted by Prettier.
- **Commit-msg hook**: Commitlint runs but **all conventional-commit rules are disabled** (`type-enum`, `subject-case`, `header-max-length`, etc. are set to `0`). This means commit messages are mostly free-form, though the conventional-commit parser is still loaded.

There are no GitHub Actions workflows in `.github/workflows/` at this time.

---

## Analysis & Quality Tools

| Tool                 | Purpose                                                                                      | Config File                |
| -------------------- | -------------------------------------------------------------------------------------------- | -------------------------- |
| `dependency-cruiser` | Detect circular deps, orphans, JS in `src`                                                   | `.dependency-cruiser.cjs`  |
| `madge`              | Circular dependency summary / graph                                                          | CLI flags                  |
| `knip`               | Find unused exports / dependencies                                                           | CLI flags (`--production`) |
| `size-limit`         | Enforce bundle size budget (500 KB JS)                                                       | `package.json`             |
| `cspell`             | Spell checking                                                                               | `.cspell.json`             |
| `type-coverage`      | Type coverage report (target: 90%+)                                                          | CLI flags                  |
| Custom scripts       | Complexity report (`scripts/complexity-report.mjs`), size report (`scripts/size-report.mjs`) | —                          |

---

## VS Code Setup

Recommended settings are checked in under `.vscode/`:

- **Format on save**: enabled
- **Default formatter**: Prettier
- **Fix on save**: ESLint `source.fixAll.eslint`
- **Import style**: relative module specifiers
- **Ruler**: 80 characters
- **Extensions**: Prettier, ESLint, Tailwind CSS IntelliSense, Vitest, Error Lens, Path Intellisense

---

## Notes for Agents

1. **This is a Next.js project wrapping a TanStack Router SPA** — `pnpm dev` starts Next.js on port 5173. The SPA is loaded via `app/[[...slug]]/client-wrapper.tsx` with `ssr: false`.
2. **Do not assume backend code exists in this repo** — the backend is Supabase. Any new tables, RLS policies, or functions should be added via SQL migration files in `supabase/migrations/`.
3. **Keep `src/lib/` dependency-free from UI layers** — it should not import React components or route definitions. This keeps the dependency graph clean and ensures `dependency-cruiser` stays happy.
4. **Prefer `@/` imports** over deep relative paths (`../../../`) whenever possible.
5. **Add tests for business logic** in `tests/`; use `@testing-library/react` for component tests.
6. **Update `routeTree.gen.ts`** by running `pnpm routes:gen` after changing files in `src/routes/`.
7. **Run `pnpm check.sh`** (or the individual quality commands) before finishing a significant change.
8. **Mobile-first**: when building new UI, assume a narrow viewport first. Use drawers (`vaul`) for editing flows and ensure touch targets are large.
9. **Do not use `any` unnecessarily** — it triggers an ESLint warning. Use proper types or `unknown`.
