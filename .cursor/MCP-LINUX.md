# MCP on Linux (KDE / Cursor)

## Symptom

Supabase / Vercel / Figma MCP servers show errors like:

```text
Error while encrypting the text provided to safeStorage.encryptString. Encryption is not available.
```

HTTP OAuth MCP transports store tokens in Cursor’s encrypted vault. On some Linux setups that vault fails even on KDE.

## Fix A — stdio + PAT (recommended for Supabase)

Project `.cursor/mcp.json` uses **stdio** for Supabase with `SUPABASE_ACCESS_TOKEN` from `.env` (not OAuth):

1. Create a token: [Supabase → Account → Access Tokens](https://supabase.com/dashboard/account/tokens)
2. Add to `.env` (gitignored):

   ```env
   SUPABASE_ACCESS_TOKEN=sbp_...
   ```

3. **Cursor → Settings → MCP** → restart the `supabase` server (or reload the window).

Same token powers `pnpm supabase:push` (CLI keyring login is not always visible to agent shells).

## Fix B — OAuth MCPs (Vercel plugin, Supabase marketplace plugin)

Launch Cursor with an explicit password store so OAuth tokens can be saved:

```bash
cursor --password-store=kwallet
```

On GNOME:

```bash
cursor --password-store=gnome-libsecret
```

Add that flag to your desktop launcher / `cursor.desktop` `Exec=` line if you use marketplace HTTP MCPs daily.

Vercel in this repo uses `mcp-remote` (stdio wrapper) instead of raw HTTP to reduce vault issues; first connect may still need OAuth once.

## Verify

1. **Cursor:** Command Palette → `MCP: List Servers` — Supabase should be green.
2. **CLI:** `pnpm supabase:migration:list` — should list local vs remote migrations.
3. **Push:** `pnpm supabase:push` — applies pending SQL to the linked project.

## Manual migration fallback

If `db push` hangs or fails on “Initialising login role…” (common on hosted projects):

```bash
pnpm supabase:apply:sql supabase/migrations/manual-pending-023-024.sql
```

This uses the Management API with `SUPABASE_ACCESS_TOKEN` — no database password required.
Alternatively set `SUPABASE_DB_PASSWORD` in `.env` and retry `pnpm supabase:push`.
