# Development Guide

Setup and quality tooling for Daggerheart Tools. For architecture and agent conventions, see **`AGENTS.md`**.

---

## Quick start

```bash
pnpm install
cp .env.example .env
pnpm dev              # http://localhost:5173 (Turbopack)
```

**Stuck dev server or slow IDE?**

```bash
pnpm dev:clean        # kills port 5173 + stale headless Chrome, restarts dev
```

**Review UI without dev compile wait:**

```bash
pnpm preview:build
```

---

## Dev scripts

| Script               | Description                                        |
| -------------------- | -------------------------------------------------- |
| `pnpm dev`           | Next.js dev (Turbopack, port 5173)                 |
| `pnpm dev:webpack`   | Webpack dev (fallback)                             |
| `pnpm dev:clean`     | Clean processes + `pnpm dev`                       |
| `pnpm redev`         | Kill port, delete `.next`, restart dev             |
| `pnpm ensure:dev`    | Ensure dev server running (agent/browser workflow) |
| `pnpm dev:agent`     | Dev + cdpilot launcher                             |
| `pnpm build`         | `next build --webpack` → `.next/`                  |
| `pnpm preview`       | Serve production build                             |
| `pnpm preview:build` | Build + preview                                    |
| `pnpm routes:gen`    | Regenerate `src/routeTree.gen.ts`                  |
| `pnpm routes:watch`  | Watch route files and regenerate                   |

Run **`scripts/check.sh`** for type-check + format + lint + test in one go.

---

## Code quality

### Prettier (`.prettierrc.json`)

- 80-char width, single quotes, semicolons, Tailwind class sorting

```bash
pnpm format
pnpm format:check
```

### ESLint (`eslint.config.js`)

```bash
pnpm lint
pnpm lint:fix
```

### TypeScript

```bash
pnpm type-check
```

### Tests (Vitest)

```bash
pnpm test            # single run (--run)
pnpm test:ui
pnpm test:coverage
```

---

## Git hooks

**Husky + lint-staged** on pre-commit: ESLint fix + Prettier on staged files.

**Commitlint** is installed but conventional-commit rules are **disabled** — commit messages are mostly free-form.

---

## VS Code / Cursor

### `settings.json`

- Excludes `.next/` and `node_modules/` from file watchers (reduces CPU)
- `typescript.tsserver.maxTsServerMemory: 4096`

### Recommended extensions (`extensions.json`)

Prettier, ESLint, Tailwind CSS IntelliSense, Vitest, Error Lens, Path Intellisense

### Cursor rules (`.cursor/rules/`)

- `frontend-core.mdc` — always-on conventions
- `browser-testing.mdc` — MCP browser verification workflow
- `react-components.mdc` — component patterns (references browser, tooltips, virtual lists)

---

## Route changes

After adding or renaming files in `src/routes/`:

```bash
pnpm routes:gen
```

Do not edit `src/routeTree.gen.ts` manually.

---

## Reference browser development

When adding or editing SRD reference pages:

1. Add lazy loader in `src/lib/data/reference-loaders.ts`
2. Thin route in `src/routes/references/<name>.tsx` with loader + `ReferenceRoutePage`
3. Config/detail in `-<name>/` subfolder if the route grows large
4. Tooltip copy in `reference-glossary.ts` (align with SRD / `rules-content.ts`)
5. Shared colors in `src/lib/utils/reference-colors.ts`

See **Reference Browser** section in `AGENTS.md`.

---

## CI

`.github/workflows/ci.yml` runs on push/PR.

---

## Troubleshooting

| Issue                       | Fix                                                                       |
| --------------------------- | ------------------------------------------------------------------------- |
| Port 5173 in use            | `pnpm dev:clean` or `fuser -k 5173/tcp`                                   |
| Slow Cursor/IDE             | Reload window; ensure `.vscode/settings.json` watcher excludes are active |
| Route types missing         | `pnpm routes:gen`                                                         |
| Turbopack oddity            | `pnpm dev:webpack`                                                        |
| First page load slow in dev | Normal — first compile per route; use `preview:build` for review          |
