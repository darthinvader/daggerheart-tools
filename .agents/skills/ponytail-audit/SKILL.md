---
name: ponytail-audit
description: >
  Whole-repo over-engineering audit that searches deep and fixes in one pass.
  Default: discover → rank → execute safe cuts → verify → report remainder.
  Report-only when user says "audit only", "findings only", or "/ponytail-audit
  report". Use for "ponytail-audit", "fix all", "audit and fix", "find bloat",
  "what can I delete", huge refactors, or when the owner is not hand-coding and
  needs agent-maintainable code. One session, not ten.
license: MIT
---

# Ponytail Audit

Repo-wide ponytail pass: **find bloat, cut it, prove green, list what's left.**

Default is **execute**, not a findings PDF. The user should not need to say
"fix all" ten times after one audit.

## Modes

| Trigger                                                       | Mode                  | Behavior                                                   |
| ------------------------------------------------------------- | --------------------- | ---------------------------------------------------------- |
| `/ponytail-audit`, "audit and fix", "fix all", "ponytail fix" | **execute** (default) | Phases 1–5 below                                           |
| `/ponytail-audit report`, "findings only", "audit only"       | **report**            | Phase 1–2 only, no edits                                   |
| `/ponytail-audit resume`                                      | **resume**            | Read `.planning/ponytail-ledger.md`, finish A/B, re-verify |

If the user already ran a report-only pass, **do not re-audit from scratch** —
load prior ledger (chat history or `.planning/ponytail-ledger.md`), execute
remaining tiers, verify.

## Objective (optimize for this)

The owner may not read code. Success = **agents** can read, write, and search
the repo faster afterward:

- Fewer dead paths and duplicate implementations in grep/semantic search
- Obvious module boundaries (one place per concern)
- Smaller barrels; direct imports where cheap
- Docs (`AGENTS.md`, feature formulas) match where code actually lives
- Green gate after each batch; **full gate incl. build** once before report

When ranking cuts, prefer **agent search clarity** over theoretical line count.

### Phase 1 starter block (run in parallel)

```bash
pnpm knip
node scripts/ponytail-orphan-scan.mjs   # when present
git status --short
rg -l "export \* from" src
rg -l "components/demo" src/routes
find src \( -name '*.ts' -o -name '*.tsx' \) | xargs wc -l | sort -rn | head -40
rg "ponytail:" src --count-matches | rg ":0$" -v || rg "ponytail:" src -l
```

Also use semantic search for duplication (sync guards, grid overlap, studio labels).

---

## Phase 1 — Deep discovery (mandatory, parallel)

Do not rely on diff-only review or a quick grep. Run **all** applicable probes:

### A. Structure & size

- Largest files: `find src -name '*.ts' -o -name '*.tsx' | xargs wc -l | sort -rn | head -40`
- Files **>800 lines** → candidate `shrink` / split (note in ledger, tier B/C)
- Read `AGENTS.md` + any `.cursor/rules/*` + feature docs for **intended** architecture

### B. Dead & orphaned code

- `pnpm knip` (or project equivalent) — **never** `knip --fix` without commit/backup
- Zero-importer scan: `node scripts/ponytail-orphan-scan.mjs` (supplemental; knip is authoritative; excludes file routes)
- `@/components/demo/` or `**/demo/**` imported from **production** routes — flag `delete`
- Deleted-in-git but still on disk → reconcile (remove or restore)

### C. Barrels & indirection

- `export * from` hubs (especially re-exporting entire libraries)
- `index.ts` barrels with one consumer → `delete` barrel, direct import
- Wrappers that only delegate (`DynamicIcon`, `getIcon`, `formatX` → one-liner util)

### D. Duplication

- Same helper in 2+ places (overlap checks, merge maps, damage format, sync guards)
- Parallel stacks (custom search + match-sorter + inverted index)
- Registry copy duplicated in studio-parts (labels/hints)

### E. Prior work & WIP

- `ponytail:` comments → `ponytail-debt` ledger rows
- `git status` — large uncommitted diff: **never** `git checkout src/` wholesale
- Untracked new modules: include in mental map, don't delete as "orphans"

### F. Focus areas (when relevant)

Ask or infer from repo type; for SPA/React also check:

- Icon hubs, schema re-export barrels, section-grid/combat-grid prefs
- Sync/offline layer, character record bridge, reference browser pattern
- Test gaps on refactored domains

**Output of Phase 1:** raw candidate list (internal), not user-facing yet.

---

## Phase 2 — Ranked ledger (every finding)

One row per finding, **biggest agent-impact first**. Format:

```text
<tier> <tag> <what to cut>. <replacement>. [<path>]
verify: <command or test>
risk: <one line>
```

### Tags (unchanged)

- `delete:` dead code, unused flexibility — replacement: nothing
- `stdlib:` hand-rolled stdlib — name the function
- `native:` dependency/platform duplicate — name the feature
- `yagni:` one implementation, one caller, speculative config
- `shrink:` same behavior, fewer lines — show shorter form

### Tiers (required — drives execution)

| Tier  | Meaning                                                            | Execute in this session?      |
| ----- | ------------------------------------------------------------------ | ----------------------------- |
| **A** | Safe, localized, reversible; tests cover it                        | **Yes — immediately**         |
| **B** | Mechanical but wide (codemod, 20+ files); needs batch + type-check | **Yes — in batches**          |
| **C** | Design choice, TS-unfriendly dynamic refactor, behavior risk       | **No — document only**        |
| **D** | Low ROI / user must decide                                         | **No — ask once if blocking** |

Examples from real huge refactors:

- **A:** remove dead export, inline 2-caller wrapper, delete orphan file, fold 80-line hook into parent
- **B:** remove `export * from 'lucide-react'` via codemod; split 1.6k campaign file into folder
- **C:** loop-driven merge over strict TS record; unify two prefs systems; collapse entire search stack
- **D:** delete demo folder on disk when user might still use it for QA

End Phase 2 with:

```text
ledger: <N> items (A:a, B:b, C:c, D:d)
net estimate: -<lines> lines, -<deps> deps
```

**Persist the ledger** to `.planning/ponytail-ledger.md` (create dir if needed).
Mark items `done` / `pending` / `deferred` as you execute — enables `/ponytail-audit resume` without re-discovery.

Report-only mode stops here.

---

## Phase 3 — Execute (default mode)

**Rule: finish all tier A and B in one session before returning a report.**

Order:

1. **Snapshot safety** — ensure user has commit or explicit OK to proceed on dirty tree
2. **Tier A** — all items, smallest diffs first
3. **Tier B** — one batch per item; after **each** batch: `pnpm check:fast` (or project fast gate)
4. **Never** in one pass:
   - `knip --fix` / mass export strip without restoration plan
   - `git checkout .` on large dirs with mixed WIP
   - Delete files still imported (grep importers first)
   - Dynamic TS refactors that fail `tsc` — downgrade to tier C, keep explicit merge

### Batch playbook (tier B)

| Pattern                 | Tooling                                                           |
| ----------------------- | ----------------------------------------------------------------- |
| 50+ import path changes | Write `scripts/*-codemod.mjs`, run once, delete script if one-off |
| Mega-file split         | New file for hook/parts; thin shell re-exports; same public API   |
| Barrel removal          | Grep all importers → update → delete barrel → type-check          |
| Schema re-export cut    | Grep consumers → direct import from source schema                 |

### Agent-maintainability checks while editing

- Prefer **direct paths** over new barrels
- Put shared pure logic in `lib/`, not components
- Match existing studio pattern docs when touching sheet sections
- Leave `ponytail:` comment only when deliberately deferring (tier C with trigger)

---

## Phase 4 — Verify (mandatory)

### Gate ladder (Daggerheart; adapt equivalents elsewhere)

| When                                   | Command                                                             |
| -------------------------------------- | ------------------------------------------------------------------- |
| After each tier-B batch during execute | `pnpm check:fast`                                                   |
| **Once** before Phase 5 report         | `pnpm check` (type + format + ESLint + test + **production build**) |

`tsc` alone is not enough — webpack build catches bad imports, client/server boundaries, and chunk issues.

Run until green or blocked:

1. Final **`pnpm check`** (must pass for execute mode)
2. Domain QA for touched areas (sync, search, grid, character sheet, etc.)
3. Re-grep: no production imports of deleted modules
4. Orphan scan again — confirm intentional deletes only
5. Update ledger file: mark completed items `done`

If red: fix forward. **Do not** start a new audit. **Do not** ask user to run
"fix all" again — that's this skill's job.

---

## Phase 5 — User report (non-coder friendly)

Short summary:

1. **Done** — bullet list of what was cut/merged (agent benefit in plain language)
2. **Skipped (tier C/D)** — with one-line why; no jargon wall
3. **Agent readability** — before/after 1–10 estimate + what improved search
4. **Next single pass** — only tier C/D worth a follow-up (not "run audit again")
5. **Commit recommendation** — "commit now" if large uncommitted diff

End with:

```text
net: -<N> lines (executed), <M> items deferred
gate: <pass/fail>
```

Nothing executed and nothing tier C/D: `Lean already. Ship.`

---

## Boundaries

- Complexity only — not correctness/security/perf (use normal review)
- Does not replace `/plan` for multi-day features
- Report-only when explicitly requested
- "stop ponytail-audit" / "normal mode" → revert tone, no forced execution

---

## Anti-patterns (learned from failed mega-refactors)

1. **Audit without execute** → user runs "fix all" in a loop. Default is execute.
2. **Shallow grep** → miss demo parallel app, orphans, barrels. Run Phase 1 probes.
3. **Knip autofix holocaust** → restore from git, tier B with codemod instead.
4. **Skipping B because "90 files"** → script the codemod; that's exactly tier B.
5. **Re-auditing completed items** → use ledger + resume mode.
6. **Deleting utils still imported** → always grep importers before delete.
7. **Stopping at first type error on C item** → revert that item, document C, continue A/B.
8. **Ten tiny PRs in chat** → one session, batched verification, one summary.
9. **Type-check-only finale** → run full `pnpm check` incl. build; CI does too.

---

## Quick reference

```text
/ponytail-audit              → discover + fix A/B + verify + report
/ponytail-audit report       → findings only
/ponytail-audit resume       → finish ledger
/ponytail-debt               → list ponytail: deferrals
```

Pair with **ponytail** (how to write minimal code) and **ponytail-review** (diff-only cuts).

---

## Daggerheart Tools (this repo)

When auditing here, also read `AGENTS.md`, `docs/character-sheet-section-formula.md`, and skill **`daggerheart-check`** for the gate ladder.

| Area            | Probe                                                                       |
| --------------- | --------------------------------------------------------------------------- |
| Character sheet | `*-section.tsx`, `*-studio.tsx`, `section-grid/registry.ts`                 |
| Sync            | `src/lib/local-characters/*`, `pnpm qa:character-sync`                      |
| Reference UI    | `components/references/browser/`, no sticky headers in virtual rows         |
| Icons           | `@/lib/icons` = maps only; generic icons from `lucide-react`                |
| Gate            | `check:fast` per batch → **`pnpm check`** once at end (incl. webpack build) |

Known tier-C items (do not block A/B): loop merge of `CharacterRecord`, full
`section-grid/prefs` + `combat-grid-prefs` unify, beastform panel split if
behavior-sensitive.
