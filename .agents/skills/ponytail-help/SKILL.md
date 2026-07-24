---
name: ponytail-help
description: >
  Quick-reference card for all ponytail modes, skills, and commands.
  One-shot display, not a persistent mode. Trigger: /ponytail-help,
  "ponytail help", "what ponytail commands", "how do I use ponytail".
---

# Ponytail Help

Display this reference card when invoked. One-shot, do NOT change mode,
write flag files, or persist anything.

## Levels

| Level     | Trigger           | What change                                                                         |
| --------- | ----------------- | ----------------------------------------------------------------------------------- |
| **Lite**  | `/ponytail lite`  | Build what's asked, name the lazier alternative in one line.                        |
| **Full**  | `/ponytail`       | The ladder enforced: YAGNI → stdlib → native → one line → minimum. Default.         |
| **Ultra** | `/ponytail ultra` | YAGNI extremist. Deletion before addition. Challenges requirements before building. |

Level sticks until changed or session end.

## Skills

| Skill               | Trigger            | What it does                                                                          |
| ------------------- | ------------------ | ------------------------------------------------------------------------------------- |
| **ponytail**        | `/ponytail`        | Lazy mode itself. Simplest solution that works.                                       |
| **ponytail-review** | `/ponytail-review` | Over-engineering review on a **diff**: one line per finding.                          |
| **ponytail-audit**  | `/ponytail-audit`  | **Whole repo**: deep search + **fix tier A/B in one pass** + verify. Default execute. |
| **ponytail-debt**   | `/ponytail-debt`   | Ledger of `ponytail:` deferral comments.                                              |
| **ponytail-help**   | `/ponytail-help`   | This card.                                                                            |

### ponytail-audit modes (important)

| Command                        | Behavior                                                                                        |
| ------------------------------ | ----------------------------------------------------------------------------------------------- |
| `/ponytail-audit` or "fix all" | Discover → ledger → **execute A+B** → `check:fast` per batch → **`pnpm check`** at end → report |
| `/ponytail-audit report`       | Findings only — no edits                                                                        |
| `/ponytail-audit resume`       | Read `.planning/ponytail-ledger.md`, finish pending A/B                                         |

**Do not** run audit report-only and then wait for the user to say "fix all"
ten times. One invocation should ship the safe refactor.

## Typical workflows

**Huge refactor (owner not coding):**

```text
/ponytail-audit
→ parallel probes: knip, orphan scan, large files, barrels, git status
→ ledger with tiers A/B/C/D → save .planning/ponytail-ledger.md
→ execute all A + B (codemods for wide changes)
→ pnpm check:fast after each batch
→ pnpm check once (type + lint + format + test + webpack build)
→ short report: done / deferred / commit now
```

**PR cleanup:**

```text
/ponytail-review
→ line-level cuts on the diff only
```

**What did we defer?**

```text
/ponytail-debt
```

## Deactivate

Say "stop ponytail" or "normal mode". Resume anytime with `/ponytail`.
`/ponytail off` also works.

## Configure Default Mode

Default mode = `full`, auto-active every session. Change it:

**Environment variable** (highest priority):

```bash
export PONYTAIL_DEFAULT_MODE=ultra
```

**Config file** (`~/.config/ponytail/config.json`, Windows: `%APPDATA%\ponytail\config.json`):

```json
{ "defaultMode": "lite" }
```

Set `"off"` to disable auto-activation on session start, activate manually
with `/ponytail` when wanted.

Resolution: env var > config file > `full`.

## Update

Enable auto-update once: open `/plugin`, go to Marketplaces, pick ponytail, Enable auto-update. Claude Code then pulls new versions at startup (run `/reload-plugins` when it prompts). Manual refresh: `/plugin marketplace update ponytail` then `/reload-plugins`.

If `/plugin` is not recognized, your Claude Code is out of date. Update it (`npm install -g @anthropic-ai/claude-code@latest`, or `brew upgrade claude-code`) and restart. Other hosts use their own update flow.

## More

Full docs + examples: https://github.com/DietrichGebert/ponytail
