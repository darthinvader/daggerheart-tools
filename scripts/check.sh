#!/bin/bash
set -euo pipefail

echo "🔍 Running code quality checks (parallel, then build)..."

pids=()
labels=()

run_step() {
  local label="$1"
  shift
  echo "▶️  Starting ${label}..."
  (
    if "$@"; then
      echo "✅ ${label} passed"
      exit 0
    fi
    echo "❌ ${label} failed"
    exit 1
  ) &
  pids+=("$!")
  labels+=("$label")
}

run_step "type-check" pnpm type-check
run_step "format" pnpm format:check
run_step "eslint" pnpm lint
run_step "test" pnpm test
run_step "tokens" pnpm tokens:quiet
run_step "verify" pnpm verify:quiet

failed=0
for i in "${!pids[@]}"; do
  if ! wait "${pids[$i]}"; then
    echo "❌ ${labels[$i]} failed"
    failed=1
  fi
done

if [ "$failed" -ne 0 ]; then
  echo "❌ One or more checks failed"
  exit 1
fi

echo "▶️  Starting production build..."
if pnpm build; then
  echo "✅ build passed"
else
  echo "❌ build failed"
  exit 1
fi

echo "✅ All checks passed!"
