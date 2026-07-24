---
name: release-it-pass
description: Production reliability checklist from Release It (mini). Use before deploy, migrations, config changes, or Supabase RLS edits.
disable-model-invocation: true
---

# Release It pass

Read: `release-it/release-it.mini.md` in the agent-rules-books plugin root.

For Daggerheart Tools specifically:

- Run `pnpm check` before merge/deploy.
- Supabase migrations: verify RLS policies in advisors MCP.
- Vercel: preview deploy first; check runtime logs after prod.
- No secrets in client bundle; env vars via VITE\_\* only for public keys.
