# Daggerheart Tools

The complete companion web app for **Daggerheart**, the collaborative fantasy TTRPG by Darrington Press. Build characters, run campaigns, track battles, and browse the full SRD—all from your phone or desktop.

Built with React 19, TypeScript, Next.js 16, TanStack Router, Tailwind CSS v4, and Supabase.

---

## Features

### Character Builder

- Guided onboarding (ancestry, community, class, subclass)
- Cloud sync via Supabase auth
- Level-up progression and domain cards

### Combat & Session Tools

- Damage calculator, thresholds, armor slots, conditions
- Rest system, downtime moves, countdown tracker

### Reference Database

Browse the SRD with search, filters, comparison, and mobile-friendly list/detail layout:

- Equipment, Classes & Subclasses, Ancestries, Communities
- Domain Cards, Inventory, Adversaries, Environments, GM Moves

### GM Tools

- Campaign management, battle tracker, world building (NPCs, locations, quests)

See in-app routes under `/references`, `/gm`, `/campaigns`, `/character`.

---

## Getting Started

### Prerequisites

- Node.js 20+ (see `.nvmrc`)
- pnpm

### Installation

```bash
git clone https://github.com/darthinvader/daggerheart-tools.git
cd daggerheart-tools
pnpm install
cp .env.example .env   # add Supabase URL + anon key
pnpm dev
```

Open http://localhost:5173

### Common scripts

| Command              | Description                            |
| -------------------- | -------------------------------------- |
| `pnpm dev`           | Dev server (port 5173, Turbopack)      |
| `pnpm dev:clean`     | Kill stale processes + restart dev     |
| `pnpm dev:webpack`   | Dev with webpack (fallback)            |
| `pnpm build`         | Production build                       |
| `pnpm preview:build` | Build + serve locally (fast UI review) |
| `pnpm test`          | Run tests                              |
| `pnpm type-check`    | TypeScript check                       |
| `pnpm lint`          | ESLint                                 |
| `pnpm routes:gen`    | Regenerate TanStack Router route tree  |

Full command list: see `AGENTS.md` or `package.json`.

---

## Tech Stack

| Layer   | Technology                                        |
| ------- | ------------------------------------------------- |
| UI      | React 19, Radix UI, shadcn-style components       |
| Routing | TanStack Router (file-based, client-side SPA)     |
| Build   | Next.js 16 (Turbopack dev, webpack production)    |
| Styling | Tailwind CSS v4                                   |
| Data    | TanStack Query, Zod, static SRD data in `src/lib` |
| Backend | Supabase (auth + PostgreSQL + RLS)                |

---

## Project Structure

```
src/
├── components/       # Feature UI (references/, battle-tracker/, ui/, …)
├── lib/              # Schemas, SRD data, business logic (no React imports)
├── routes/           # TanStack Router pages
│   └── references/   # SRD browsers (-classes/, -equipment/, -inventory/)
├── hooks/
└── features/
app/[[...slug]]/      # Next.js catch-all → SPA entry
tests/                # Vitest
```

Agent/contributor docs: **`AGENTS.md`** (architecture, conventions, reference browser patterns).

---

## Deployment

Next.js app deployed to Vercel (or similar):

- **Build**: `pnpm build`
- **Output**: `.next/` (not `dist/`)
- Client-side routing handled by TanStack Router inside the SPA

---

## Development

See **`DEVELOPMENT.md`** for linting, formatting, git hooks, and VS Code setup.

---

## License

Fan-made tool for Daggerheart. Daggerheart is a trademark of Darrington Press. Not affiliated with or endorsed by Darrington Press or Critical Role.

## Links

- [Live App](https://daggerheart-tools.vercel.app)
- [Daggerheart Official](https://darringtonpress.com/daggerheart/)
- [Daggerheart SRD](https://darringtonpress.com/daggerheart-srd/)
