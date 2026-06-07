#!/usr/bin/env bash
# Auto-start dev server + cdpilot when a Cursor agent session begins.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

# Load optional MCP tokens from .env without failing if missing.
if [[ -f "$ROOT/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT/.env"
  set +a
fi

node "$ROOT/scripts/ensure-dev-env.mjs" >/tmp/daggerheart-ensure-dev-env.log 2>&1 &

cat <<'EOF'
{"additional_context":"Dev environment bootstrap started automatically (Next.js :5173 + cdpilot). Use blowback/agent-browser/cdpilot MCP tools for browser testing. If GitHub or Context7 MCP calls fail, add GITHUB_PERSONAL_ACCESS_TOKEN and CONTEXT7_API_KEY to .env."}
EOF
