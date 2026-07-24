---
name: ponytail-tokens
description: >
  Repo-wide LLM-token audit that measures real token cost per file and minimizes
  it without hurting agent comprehension. Default: scan → rank → strip
  narrating comments / dup strings / redundant annotations → re-measure → prove
  green → report. Report-only when user says "audit only" or "findings only".
  Use for "minimize tokens", "count tokens", "token audit", "shrink context",
  "make it cheaper for AI", or as the token-focused companion to ponytail-audit.
  One session, not ten.
license: MIT
---

# Ponytail Tokens

Repo-wide token pass: **measure real LLM token cost, cut what's narrating,
keep what's intent, prove green, report the delta.**

Default is **execute**, not a findings PDF. The user should not need to say
"minimize tokens" ten times after one audit.

This is the token-focused companion to **ponytail-audit**. Ponytail-audit cuts
_bloat_ (dead code, barrels, duplication, mega-files). This skill cuts _token
cost_ — the literal BPE tokens an agent pays to read each file. Run
ponytail-audit first for structure; run ponytail-tokens for context-budget
discipline.

## Modes

| Trigger                                              | Mode                  | Behavior                                                   |
| ---------------------------------------------------- | --------------------- | ---------------------------------------------------------- |
| `/ponytail-tokens`, "minimize tokens", "token audit" | **execute** (default) | Phases 1–5 below                                           |
| `/ponytail-tokens report`, "count tokens only"       | **report**            | Phase 1–2 only, no edits                                   |
| `/ponytail-tokens resume`                            | **resume**            | Read `.planning/ponytail-ledger.md`, finish A/B, re-verify |

## Objective (optimize for this)

Success = **lower real token cost per file** while keeping (or improving) agent
comprehension. Optimize for the agent reading the file, not for line count:

- Every file under the warn/error token budget (`token-scan.config.json`)
- No comment that merely narrates what the code already says
- Every remaining comment explains **intent** an agent can't derive from the code
- No duplicate long string literals that could be one hoisted constant
- No redundant type annotations the compiler already infers
- Green gate after each batch; **full gate incl. build** once before report

When ranking, prefer **agent comprehension preserved** over raw token count.
A 200-token SRD rule block is not bloat; a 200-token section banner is.

### The one rule that does the work

> A comment earns its tokens only if it says something the code cannot.
> If deleting the comment leaves an agent _no less able_ to read, write, and
> search the file — delete it.

---

## Phase 1 — Deep discovery (mandatory, parallel)

### Phase 1 starter block

```bash
pnpm tokens                              # per-file token counts, error tier fails
pnpm tokens --json > /tmp/tokens.json    # machine-readable for ranking
git status --short
```

Then a comment-density probe (counts `//` and `/* */` tokens per file so you
can target the highest-yield files, not the biggest files):

```bash
node --input-type=module -e '
import { readFileSync } from "fs";
import { encode } from "gpt-tokenizer/encoding/o200k_base";
import { execSync } from "child_process";
const files = execSync("git ls-files \"src/**/*.{ts,tsx}\"").toString().trim().split("\n");
const rows = [];
for (const f of files) {
  const src = readFileSync(f, "utf8");
  const total = encode(src).length;
  if (total < 400) continue;
  const comments = src.match(/\/\*[\s\S]*?\*\/|\/\/.*$/gm) ?? [];
  const cTokens = encode(comments.join("\n")).length;
  rows.push({ f, total, cTokens, pct: Math.round(cTokens / total * 100) });
}
rows.sort((a, b) => b.cTokens - a.cTokens);
for (const r of rows.slice(0, 30)) console.log(
  String(r.cTokens).padStart(5) + " (" + String(r.pct).padStart(2) + "%)  " + r.f);
'
```

**Output of Phase 1:** the token leaderboard (error tier → warn tier → ok) plus
the top ~30 comment-dense files. Target the **comment-dense** list first — that
is where safe yield lives. A 6000-token file with 3% comments has almost no
safe yield; a 1500-token file with 30% comments may shed 15–20%.

---

## Phase 2 — Ranked ledger (every finding)

One row per finding, **highest safe token yield first**. Format:

```text
<tier> <tag> <what to cut>. <replacement>. [<path>]
yield: ~<N> tokens
risk: <one line>
```

### Tags

- `strip:` narrating comment / section banner / `@param` that restates the type
- `dedup:` repeated long string literal → one hoisted module constant
- `infer:` redundant type annotation the compiler already infers → remove
- `merge:` two identical helpers → one (overlaps ponytail-audit; tag there if structural)
- `shrink:` same behavior, fewer tokens (e.g. collapse a verbose switch)

### Tiers (required — drives execution)

| Tier  | Meaning                                                           | Execute in this session? |
| ----- | ----------------------------------------------------------------- | ------------------------ |
| **A** | Pure comment/annotation strip; no behavior change; tsc clean      | **Yes — immediately**    |
| **B** | Mechanical but wide (many files, or a dup-string codemod)         | **Yes — in batches**     |
| **C** | Behavior-adjacent: renaming, signature trim, schema cohesion risk | **No — document only**   |
| **D** | Minification that hurts AI (name shortening, whitespace)          | **No — never do this**   |

Examples:

- **A:** strip `// Return the result`, `/** Get the user */`, `// ===== X =====` banners, `@param` blocks that restate the type
- **B:** 20 files each with narrating JSDoc → batch; or one long string literal repeated 15× → hoist to a constant
- **C:** rename `calculateCharacterStats` → `calcStats` (saves tokens but hurts search); collapse two Zod schemas into one (cohesion loss)
- **D:** shorten identifiers, strip whitespace, mangle formatting — **never**; this is the minification trap

End Phase 2 with:

```text
ledger: <N> items (A:a, B:b, C:c, D:d)
yield estimate: ~<N> tokens
```

Persist to `.planning/ponytail-ledger.md` (append a "Token pass" section).
Report-only mode stops here.

---

## Phase 3 — Execute (default mode)

**Rule: finish all tier A and B in one session before returning a report.**

### The classification table (read before every edit)

| KEEP — comment says something the code cannot                                      | STRIP — comment restates the code                        |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------- |
| SRD rule quotes + page refs (`Per SRD Page 28: ...`)                               | `// Handle the error`                                    |
| Non-obvious WHY (`to avoid double-counting`)                                       | `// Return the result`                                   |
| Non-obvious constraints (`must be in an effect per React 19`)                      | `// Loop over items` then `for (...)`                    |
| Regex/grammar docs (`Supported patterns: ...`)                                     | `/** Get the user */` on `function getUser()`            |
| Disambiguation of similar names (`Remove by id field (the involvement record id)`) | `@param name - the name` when the type is `name: string` |
| Reset/lifecycle semantics (`resets on new session`)                                | Field comment that restates the field name               |
| Empty-catch rationale (`Cache invalidation failure is non-critical`)               | `// Add Fear gain if present` narrating the next `if`    |
| Ordering constraints (`setResources runs before setHopeWithScars`)                 | Section banners `// ===== X =====` / `// --- X ---`      |
| "Useful for X" when X is non-obvious                                               | `// Create empty modifiers` on `createEmptyModifiers()`  |

When in doubt, **keep**. A 20-token intent comment is cheap insurance; stripping
it to hit a number is tier D thinking.

### Edit order

1. **Snapshot safety** — ensure user has a commit or explicit OK on dirty tree
2. **Tier A** — strip narrating comments + redundant annotations, smallest diffs first
3. **Tier B** — batch the wide comment strips; after **each** batch: `pnpm check:fast`
4. **Never** in one pass:
   - Shorten identifier names to save tokens (tier D — hurts agent search)
   - Strip whitespace or reformat (Prettier owns this)
   - Split a cohesive Zod schema across files to dodge the budget
   - Strip a comment you haven't classified — read it first

### Safe-yield checklist (per file)

1. Section banners (`// =====`, `// ---`) → strip unless the banner text itself
   states a constraint the code doesn't
2. One-line JSDoc that restate the function name → strip
3. `@param` / `@returns` that restate the type signature → strip (keep only if
   they add a constraint, e.g. `@param partySize - only used for long rest`)
4. Inline comments narrating the very next line → strip
5. Interface field comments that restate the field name → strip (keep if they
   state a default, a unit, or a lifecycle)
6. Repeated long string literals (≥3 occurrences) → hoist to a module constant
7. Redundant annotations (`const x: string = 'y'`) → drop the annotation

### What is off-limits (tier C/D — document, don't do)

- **SRD data files** (`src/lib/data/**`) — not prose, not yours to compress
- **Cohesive Zod schemas** — splitting hurts cohesion more than it saves tokens
- **Identifier names** — descriptive names are how agents grep; shortening is the
  minification trap (research: aggressive minification drops agent resolution
  rates ~12%; intent-only comment stripping has no measured comprehension loss)
- **Whitespace / formatting** — Prettier is the authority
- **File-header intent blocks** (the SRD rules / calculation-rules / supported-
  patterns block at the top of a module) — these are the highest-value comments;
  never strip them

---

## Phase 4 — Verify (mandatory)

### Gate ladder (Daggerheart; adapt equivalents elsewhere)

| When                                   | Command                                                       |
| -------------------------------------- | ------------------------------------------------------------- |
| After each tier-B batch during execute | `pnpm check:fast`                                             |
| **Once** before Phase 5 report         | `pnpm check` (type + format + ESLint + test + tokens + build) |

The `tokens` step is now part of `pnpm check` — a file over the error budget
fails the gate. So re-measurement is automatic.

Run until green or blocked:

1. Re-run **`pnpm tokens`** — confirm no file regressed over budget, print the delta
2. Final **`pnpm check`** (must pass for execute mode)
3. Domain QA for touched areas (rest, character stats, battle tracker, etc.)
4. Update ledger: mark completed items `done`, record the measured token delta

If red: fix forward. **Do not** start a new audit. **Do not** ask the user to
run "minimize tokens" again — that's this skill's job.

---

## Phase 5 — User report (non-coder friendly)

Short summary:

1. **Done** — files trimmed + per-file before→after token counts
2. **Total saved** — measured delta across all edited files (run the git
   before/after snippet below), plus the codebase-wide total from `pnpm tokens`
3. **Skipped (tier C/D)** — with one-line why (e.g. "calendar-engine is mostly
   SRD math — low yield, kept")
4. **Budget status** — files still over warn/error, and the headroom
5. **Commit recommendation** — "commit now" if large uncommitted diff

Measured-delta snippet (run it, paste the last line):

```bash
node --input-type=module -e '
import { execSync } from "child_process";
import { encode } from "gpt-tokenizer/encoding/o200k_base";
import { readFileSync } from "fs";
const files = [ /* edited paths */ ];
let b=0,a=0;
for (const f of files){ b+=encode(execSync("git show HEAD:"+f).toString()).length;
  a+=encode(readFileSync(f,"utf8")).length; }
console.log("before",b,"after",a,"saved",b-a,"(" + ((b-a)/b*100).toFixed(1) + "%)");'
```

End with:

```text
net: -<N> tokens (executed), <M> items deferred
gate: <pass/fail>
```

Nothing executed and nothing tier C/D: `Already token-lean. Ship.`

---

## Comprehension improvement (the other half of the objective)

Token cost is half the objective; the other half is **agent comprehension**.
The single highest-leverage comprehension move is **AST skeleton + on-demand
hydration**: feed the agent a file's signatures + types + imports (its API
surface) with function bodies elided, then let it re-read the one file it
actually edits to hydrate a body. The agent sees structure it _could not_ see
if the full file blew its context budget — so this **improves** comprehension
while cutting read cost ~60–75% on function-heavy files.

`scripts/skeleton-scan.mjs` (this repo) does this with the real TS compiler:

```bash
node scripts/skeleton-scan.mjs <file>        # skeleton: signatures, elided bodies
node scripts/skeleton-scan.mjs <dir>         # per-file full→skeleton token ratio
node scripts/skeleton-scan.mjs src --map     # repo map: file → exported symbols
```

Safe by construction (mirrors this skill's rules): never drops a top-level
declaration, signature, type, interface, enum, or import; never shortens
identifiers; preserves intent JSDoc. Only function/method/constructor/accessor
block bodies are elided, each marked `/* … elided … */` with the symbol name
visible in the signature above (expand handle = file + symbol). Type-only files
show ~94% (correct — types ARE the contract); function-heavy files show ~25%
(74% saved). Measured on `src/components/battle-tracker`: 118k → 31k tokens.

When to use: planning a change across an unfamiliar area (map → skeletons),
reviewing a mega-file's API without paying for bodies, packing context for an
external model. **Not** for files you're about to edit — read those in full.

### Symbol-graph selection — smallest provably-relevant context

Skeletonizing a whole directory still pays for files you won't touch. For a
specific task, prefer **budget-constrained symbol-graph selection** (the
mincut-context / cxpak pattern): build a file-level import + call graph via the TS
AST, rank files with PageRank, seed from your query (a path fragment **or** a
declared/exported symbol name), then greedily grow the smallest set of
skeletons that fits a token budget — scoring candidates by seed proximity +
PageRank + cohesion (share of the candidate's imports already in the
selection, so each addition turns boundary import edges into internal edges).

```bash
pnpm skeleton:select -- calculateHp        # seed by symbol name; --budget defaults 6000
pnpm skeleton:select -- stress-hp --budget 2500   # seed by path fragment; cap tokens
pnpm skeleton:select -- --chat src/lib/api/characters.ts   # Aider-style: seed personalized PageRank from files being edited
```

Output is the selected skeletons (seed first, then by hop distance) with a
header reporting files selected, tokens used vs budget, and **import edges:
internal / boundary (dangling)**. A high boundary count means the selector ran
out of budget before closing the subgraph — re-run with a larger budget or
`pnpm skeleton <file>` the specific dangling import. This is the
comprehension-maximizer: the agent gets the minimal context that still covers
the task's dependency neighborhood.

`--chat` (Aider repo-map pattern) re-seeds personalized PageRank from the file(s)
you're actively editing, so their import cone ranks highest — use it when you
already have a file open and want its neighborhood rather than a keyword match.

### MCP Tools Tax — tiered catalog + on-demand schema hydration

This workspace runs 7 MCP servers / 119 tools. Eagerly injecting every tool's
full JSON schema into the agent context is the documented "MCP Tools Tax"
(10k–60k tokens/turn in multi-server setups; see Tool Attention, mcp-lazy,
Claude Code Tool Search). The fix is **tiered loading**: keep only a compact
summary pool in context, then hydrate one tool's full schema on demand.

`scripts/mcp-catalog-scan.mjs` emits three tiers and quantifies the tax:

```bash
pnpm mcp:catalog                 # summary tier + tax report (default)
pnpm mcp:names                   # names-only tier (cheapest discovery index)
pnpm mcp:full                    # full schemas (what eager injection costs)
pnpm mcp:query "screenshot click"   # Tool-Attention: top-k tools for a task (default 8)
pnpm mcp:expand -- browser_click # on-demand: ONE tool's full schema
pnpm mcp:catalog -- --server github   # filter to one server
```

Measured on this repo: full 29,047 tok → summary 6,244 tok (21%, **79%
saved**) → names 1,462 tok (5%). Workflow: read `pnpm mcp:catalog` to pick a
tool, then `pnpm mcp:expand -- <tool>` for the one tool you're about to call.
Expand handle = tool name (globally unique across the catalog).

`pnpm mcp:query "<task>"` is a lightweight Tool-Attention pass (arXiv 2604.21816,
asadani/tool-attention): it ranks tools by keyword overlap between the task and
each tool's name + description + required params, returning the top-k so the
agent gets 2–8 candidates instead of browsing all 119 — a further cut on top of
the summary tier. (No embeddings / no API; trade-off vs ISO scoring is lower
recall on paraphrased intents.)

### Research-backed dimensions (surveyed, applied where reliable)

A broad sweep of 2026 agent-context work surfaced these dimensions; the
high-leverage + reliable ones are wired in, the rest are documented so they are
not re-litigated.

- **Prompt-cache discipline** (Anthropic "Lessons from building Claude Code";
  AgentPatterns): keep a **static prefix** (rules, AGENTS.md, tool list) and put
  **dynamic state last**; changing tools/models mid-session or editing the
  cached prefix busts the KV cache (10× price delta). **Applied**: the
  `token-leverage` rule + AGENTS.md are the static prefix — don't churn them
  mid-session; the rule says so.
- **Cursor hook-injection reliability caveat**: `additional_context` from
  `sessionStart` / `postToolUse` is **frequently dropped** by a race condition
  (Cursor forum, confirmed bug). Dependable injection = `.cursor/rules` files
  (always-applied). **Applied**: the `token-leverage` rule carries the
  agent-facing instructions; the `sessionStart` / `afterFileEdit` hooks are
  best-effort supplements + filesystem side-effects (Prettier). The hard token
  gate stays `pnpm check` (tokens step), which is reliable regardless.
- **Rule polarity — guardrails beat guidance** (arXiv 2604.11088, 5,000+
  Claude Code runs): **negative constraints** ("do NOT X") help; positive
  directives ("follow X") hurt; always-apply rules should be short (<200 words).
  **Applied**: `token-leverage.mdc` is written as negative constraints, ~150
  words.
- **Aider repo-map** (tree-sitter + personalized PageRank seeded from edited
  files + binary-search budget fit): **Applied** via `skeleton:select --chat`
  (seed personalized PageRank from files being edited). Not applied: full
  call/reference edges (import + call graph now covers most of the dependency cone;
  full symbol-level: `pnpm mincut:pack`)
  and binary-search fit (greedy already lands ~96–100% of budget).
- **Tool Attention** (arXiv 2604.21816, ISO scoring + two-phase lazy loader,
  47.3k→2.4k tool tokens): **Applied** as `mcp:query` (keyword-overlap proxy,
  no embeddings). Full ISO with sentence embeddings is the upgrade path if
  recall on paraphrased intents becomes a problem.
- **ACE — evolving playbook** (arXiv 2510.04618, ICLR 2026; ace-agent/ace):
  treat context as a versioned playbook updated by Generator/Reflector/Curator.
  **Not applied** — requires per-session LLM reflection calls; heavy for this
  repo. Manual equivalent: keep this SKILL.md + `token-leverage.mdc` as the
  playbook and revise them when a new failure pattern repeats 3×.
- **Tool-output compression** (sqz, compressmcp, TOON; 40–95% on repeated
  reads / JSON): intercepts MCP/shell output and dedups / TOON-encodes it.
  **Not applied** — Cursor's `afterMCPExecution` output-rewrite is not
  confirmed reliable. Revisit when Cursor confirms output-rewrite hooks.
- **preToolUse Read guard** (token-pilot pattern): **Applied** —
  `scripts/pretool-read-guard.mjs` + `.cursor/hooks/pretool-read-guard.sh`
  deny whole-file Read >=6000 tok **or** >=400 lines (no limit/offset) and return
  skeleton in `agent_message`. Read with `limit`+`offset` still allowed for editing.
- **preCompact recovery brief**: **Applied** — `scripts/agent-session-state.mjs`
  tracks edited files from `afterFileEdit`; `pre-compact-brief.sh` emits recovery
  line with `--chat` hint.
- **Call-graph edges in skeleton:select**: **Applied** — `importBindings` +
  `callTargets` add callee-file edges beyond imports (mincut-context lite).
- **mincut-context (optional external)**: **Wrapped** — `pnpm mincut:pack` runs
  `npx mincut-context@latest pack` for symbol-level selection when file-level
  `skeleton:select` is not enough.
- **`.cursorindexingignore`**: **Applied** — SRD data, migrations, and
  `routeTree.gen.ts` excluded from `@codebase` semantic search.

### Axes measured as already-optimal (document, don't re-attack)

- **Redundant primitive annotations** (`const x: string = 'y'`): **0 found**
  repo-wide. Lint already enforces inference. No yield — this axis is done.
- **String-literal dedup**: top repeats are import paths (not dedup-able — each
  is a separate `import` statement) and Tailwind class strings (hoisting to a
  constant hurts grep-ability → tier C). SRD-text duplicates live in
  `src/lib/data/**`, which is off-limits. Low safe yield; document, don't
  mass-execute.
- **Aggressive minification** (LLMLingua-style perplexity dropping): destroys
  code identifiers, JSON keys, and log patterns — tier D. The AST-skeleton
  approach above is the comprehension-safe alternative.

---

## Boundaries

- Token cost only — not correctness/security/perf (use normal review)
- **Never** minify names or whitespace to hit a budget (tier D)
- Does not replace **ponytail-audit** for structural bloat (dead code, barrels)
- Does not replace `/plan` for multi-day features
- Report-only when explicitly requested
- A file over budget that is _all intent_ (SRD engine, schema) → document as
  tier C; do not split it just to pass the gate

---

## Anti-patterns

1. **Chasing the number** → stripping intent comments to hit a budget. The
   number is a gate, not a score. Comprehension is the score.
2. **Minifying identifiers** → `calcStats` saves 8 tokens and costs grep-ability.
   Never. This is the #1 way to _hurt_ the agent you're optimizing for.
3. **Splitting cohesive schemas** → two files under budget ≠ one good schema.
   Cohesion > per-file budget. Mark tier C.
4. **One-file pass** → the yield is in the long tail of comment-dense files, not
   the single biggest file. Process the top ~15–20 comment-dense files.
5. **Strip without classifying** → read every comment against the table before
   deleting. "Looks narrating" is not classification.
6. **Skipping re-measure** → the gate measures for you; run `pnpm tokens` and
   paste the real delta. Don't estimate the report number.
7. **Treating data files as prose** → `src/lib/data/**` is SRD data, not
   commentable source. Excluded by config; leave it.
8. **Type-check-only finale** → run full `pnpm check` incl. build; CI does too.
9. **Re-auditing completed files** → use ledger + resume mode.

---

## Quick reference

```text
/ponytail-tokens             → scan + strip A/B + re-measure + verify + report
/ponytail-tokens report      → counts + ledger only, no edits
/ponytail-tokens resume      → finish ledger

pnpm tokens                  → per-file counts; error tier (>=12000) exits 1
pnpm tokens:quiet            → quiet (errors only)
pnpm tokens:all              → include warn tier + excluded-in-warn files
pnpm check                   → full gate, tokens step included
pnpm skeleton <path>         → AST skeleton (signatures, elided bodies)
pnpm skeleton:map            → repo map (file → exported symbols)
pnpm skeleton:select -- <q>  → budget-constrained symbol-graph selection (mincut-style)
pnpm skeleton:select -- --chat <file>  → Aider-style: seed personalized PageRank from edited file(s)
pnpm mcp:catalog             → tiered MCP tool catalog + tax report (names→summary→full)
pnpm mcp:query "<task>"      → Tool-Attention: top-k relevant tools for a task (no full schemas)
pnpm mcp:expand -- <tool>    → on-demand full schema for one MCP tool
pnpm mincut:pack -- "<task>" --budget N  → optional symbol-level min-cut (npx mincut-context)
```

Pair with **ponytail-audit** (structural bloat) and **ponytail** (how to write
minimal code in the first place).

---

## Daggerheart Tools (this repo)

| Tool                              | Role                                                                                                                                                                                                                                                                               |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/token-scan.mjs`          | Counts tokens per file via `gpt-tokenizer` (`o200k_base`). Proxy for Claude (±10% absolute, accurate ranking + gates).                                                                                                                                                             |
| `token-scan.config.json`          | Budgets (`warnTokens` 6000, `errorTokens` 12000), exclusions (`src/lib/data/**`, `src/types/**`, `routeTree.gen.ts`, `**/*.d.ts`), warn-only for `src/lib/schemas/**`                                                                                                              |
| `pnpm tokens`                     | Run the scan; wired into `pnpm check` and `scripts/ponytail-verify.mjs`                                                                                                                                                                                                            |
| `scripts/complexity-scan.mjs`     | Zero-dependency line-count gate, used by `pnpm check:fast` only (quick feedback, no `gpt-tokenizer` dep)                                                                                                                                                                           |
| `scripts/skeleton-scan.mjs`       | AST skeleton generator (real TS compiler). Signatures + elided bodies + expand handles. `pnpm skeleton` / `skeleton:map` / `skeleton:select` (import + call graph + PageRank + cohesion; `--chat` Aider-style)                                                                     |
| `scripts/pretool-read-guard.mjs`  | preToolUse Read guard: deny >=6000 tok or >=400 lines; returns skeleton                                                                                                                                                                                                            |
| `scripts/agent-session-state.mjs` | Session edited-file list for preCompact recovery brief                                                                                                                                                                                                                             |
| `scripts/mcp-catalog-scan.mjs`    | Tiered MCP tool catalog + on-demand schema hydration (the "MCP Tools Tax" fix). summary tier 6,244 tok vs full 29,047 tok = **79% saved** for this repo's 7 servers / 119 tools. `pnpm mcp:catalog` / `mcp:names` / `mcp:full` / `mcp:query` (Tool-Attention top-k) / `mcp:expand` |

### Philosophy (from the repo's own rules)

`frontend-core.mdc` already forbids narrating comments ("Do not add comments
that just narrate what the code does"). This skill is the _enforcement_ of that
rule at token-grain. The codebase is ~1.37M tokens; comment overhead is ~4.3%.
A safe pass on the top comment-dense files yields ~15–20% off those files
(~3–5k tokens total) — the durable win is the **budget gate** that prevents
regression, not a one-time minification.

### Where the yield was (real numbers from the first pass)

| File                                                        | Before | After | Saved |
| ----------------------------------------------------------- | ------ | ----- | ----- |
| `src/lib/character-stats-engine/calculate.ts`               | 2235   | 1822  | -413  |
| `src/components/campaign-detail/entity-card-utils.tsx`      | 3974   | 3573  | -401  |
| `src/lib/equipment-feature-parser/parse-feature.ts`         | 1743   | 1378  | -365  |
| `src/lib/equipment-feature-parser/normalize-equipment.ts`   | 2296   | 1967  | -329  |
| `src/components/rest/rest-utils.ts`                         | 1392   | 1051  | -341  |
| `src/lib/equipment-feature-parser/equipment-stats-utils.ts` | 1279   | 956   | -323  |
| `src/lib/mechanics/dice-engine.ts`                          | 1778   | 1485  | -293  |
| `src/components/rest/types.ts`                              | 844    | 550   | -294  |
| `src/components/battle-tracker/use-campaign-battle.ts`      | ~3700  | ~3300 | ~-400 |
| `src/components/battle-tracker/use-character-realtime.ts`   | 1719   | 1440  | -279  |

**Total: ~3.5k tokens (16.9% on the touched files), 0 comprehension loss, full gate green.**

Known tier-C (do not strip to hit budget): `calendar-engine.ts` (mostly SRD
math intent), `src/lib/schemas/**` (cohesive Zod), `use-undoable-character-state.ts`
(SSoT + ordering-constraint intent). These are warn-only or document-only.
