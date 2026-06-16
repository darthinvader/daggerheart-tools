#!/usr/bin/env bash
# Load local Cursor plugins when this workspace opens.
set -euo pipefail

PLUGINS=(
  "$HOME/.cursor/plugins/local/cursor-team-kit"
  "$HOME/.cursor/plugins/local/continual-learning"
  "$HOME/.cursor/plugins/local/pr-review-canvas"
  "$HOME/.cursor/plugins/local/ralph-loop"
  "$HOME/.cursor/plugins/local/planning-with-files"
  "$HOME/.cursor/plugins/local/agent-skill-tdd"
  "$HOME/.cursor/plugins/local/agent-rules-books"
)

# In-repo plugin (version-controlled dev speed commands + skills)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_PLUGIN="$(cd "$SCRIPT_DIR/.." && pwd)/daggerheart-dev"
if [[ -f "$PROJECT_PLUGIN/.cursor-plugin/plugin.json" ]]; then
  PLUGINS+=("$PROJECT_PLUGIN")
fi

paths=()
for p in "${PLUGINS[@]}"; do
  if [[ -d "$p/.cursor-plugin" || -f "$p/.cursor-plugin/plugin.json" ]]; then
    paths+=("$p")
  fi
done

if ((${#paths[@]} == 0)); then
  echo '{}'
  exit 0
fi

python3 - <<'PY' "${paths[@]}"
import json, sys
print(json.dumps({"pluginPaths": sys.argv[1:]}))
PY
