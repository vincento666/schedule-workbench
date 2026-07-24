#!/usr/bin/env bash
# Non-mutating smoke tests for the generated Hook pair.

set -euo pipefail

repo_root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$repo_root"

payload="$(printf '{"cwd":"%s","tool_name":"Read","tool_input":{"file_path":"loop/README.md"}}' "$repo_root")"
printf '%s' "$payload" | loop/hooks/pretool.sh >/dev/null

source_write_payload="$(printf '{"cwd":"%s","tool_name":"Write","tool_input":{"file_path":"src/domain/workspace.ts"}}' "$repo_root")"
printf '%s' "$source_write_payload" | loop/hooks/pretool.sh >/dev/null || {
  printf 'FAIL pretool rejected a source write with an accepted RED/TDD contract\n' >&2
  exit 1
}

if printf '%s' "$payload" | LOOP_HOOK_PHASE=unknown loop/hooks/pretool.sh >/dev/null 2>&1; then
  printf 'FAIL pretool accepted an unknown phase\n' >&2
  exit 1
fi

printf '%s' "$payload" | loop/hooks/posttool.sh >/dev/null || {
  printf 'FAIL posttool smoke\n' >&2
  exit 1
}

loop/hooks/skill-preflight.sh --required tdd >/dev/null || {
  printf 'FAIL mandatory tdd skill unavailable\n' >&2
  exit 1
}

printf 'PASS loop hook smoke tests\n'
