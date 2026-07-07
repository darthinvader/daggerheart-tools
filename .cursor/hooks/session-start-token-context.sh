#!/usr/bin/env bash
# Inject a short token-leverage briefing at every agent session start so the
# agent reaches for the cheap MCP summary tier + skeleton selectors instead of
# reading whole files or requesting full MCP schemas up front. (~80 tokens of
# context; prevents much larger default costs.) Companion to session-start-dev.sh.
set -euo pipefail

cat <<'EOF'
{"additional_context":"Token-leverage (auto in this project): MCP → `pnpm mcp:query \"<task>\"` then `pnpm mcp:expand -- <tool>` (not full schemas). Code → `pnpm skeleton:select -- <q> --chat <file>` or `pnpm skeleton <file>`; large Read calls are hook-blocked (>=6000 tok). Budget: warn 6000 / error 12000 (`pnpm tokens`). See .cursor/rules/token-leverage.mdc."}
EOF
