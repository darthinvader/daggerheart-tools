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
