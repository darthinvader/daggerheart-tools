#!/usr/bin/env bash
# preCompact: recovery brief with recently edited files (from agent-session-state).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
input="$(cat)"
brief="$(node "$ROOT/scripts/agent-session-state.mjs" brief 2>/dev/null || true)"

if [[ "${ACE_AUTO_REFLECT:-}" == "1" ]]; then
  node "$ROOT/scripts/ace-reflect.mjs" "context compaction" >/dev/null 2>&1 || true
  brief="${brief} Playbook: .cursor/ace-playbook.md"
fi

python3 - "$input" "$brief" <<'PY'
import json, sys
inp = json.loads(sys.argv[1]) if sys.argv[1].strip() else {}
brief = sys.argv[2] or "Re-anchor: pnpm skeleton:select / pnpm mcp:query / token-leverage.mdc."
pct = inp.get("context_usage_percent")
msg = "Context compacting"
if pct not in (None, ""):
    msg += f" at {pct}%"
msg += f". {brief}"
print(json.dumps({"user_message": msg}))
PY
