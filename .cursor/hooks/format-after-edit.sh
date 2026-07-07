#!/usr/bin/env bash
# Auto-format files the agent just edited — keeps check/CI from failing on Prettier.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

input="$(cat)"
file_path="$(python3 - <<'PY' "$input"
import json, sys
print(json.loads(sys.argv[1]).get("file_path", ""))
PY
)"

[[ -z "$file_path" ]] && exit 0

case "$file_path" in
  "$ROOT"/src/*|"$ROOT"/app/*|"$ROOT"/tests/*|"$ROOT"/scripts/*) ;;
  *) exit 0 ;;
esac

case "$file_path" in
  *.ts|*.tsx|*.js|*.jsx|*.css|*.md|*.json|*.mjs) ;;
  *) exit 0 ;;
esac

case "$file_path" in
  *routeTree.gen.ts) exit 0 ;;
esac

pnpm exec prettier --write "$file_path" >/tmp/daggerheart-format-hook.log 2>&1 || true

node "$ROOT/scripts/agent-session-state.mjs" edit "$file_path" 2>/dev/null || true

# Token gate: automatically warn the agent if the edited file blew past budget.
# Mirrors token-scan.config.json (excludes data/types/d.ts; schemas warn-only).
tok_out="$(node "$ROOT/scripts/token-check-file.mjs" "$file_path" 2>/dev/null || true)"
if [[ -n "$tok_out" ]]; then
  tier="$(printf '%s' "$tok_out" | cut -f1)"
  n="$(printf '%s' "$tok_out" | cut -f2)"
  rel="${file_path#"$ROOT"/}"
  if [[ "$tier" == "ERROR" ]]; then
    cat <<EOF
{"additional_context":"Token gate: ${rel} is ${n} tokens (>=12000 ERROR budget). Split it before continuing — run \`/ponytail-tokens\` or see .cursor/skills/ponytail-tokens/SKILL.md."}
EOF
  elif [[ "$tier" == "WARN" ]]; then
    cat <<EOF
{"additional_context":"Token note: ${rel} is ${n} tokens (>=6000 warn). Prefer \`pnpm skeleton\` for readers and avoid growing it further."}
EOF
  fi
fi
