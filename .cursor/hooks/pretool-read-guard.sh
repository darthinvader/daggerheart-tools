#!/usr/bin/env bash
# preToolUse (Read): auto-redirect large whole-file reads to skeleton output.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
exec node "$ROOT/scripts/pretool-read-guard.mjs"
