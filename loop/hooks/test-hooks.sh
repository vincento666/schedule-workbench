#!/usr/bin/env bash
# Non-mutating smoke tests for the generated Hook pair.

set -euo pipefail

repo_root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$repo_root"

fail() {
  printf 'FAIL %s\n' "$1" >&2
  exit 1
}

payload="$(printf '{"cwd":"%s","tool_name":"Read","tool_input":{"file_path":"loop/README.md"}}' "$repo_root")"
printf '%s' "$payload" | loop/hooks/pretool.sh >/dev/null

if printf '%s' "$payload" | LOOP_HOOK_PHASE=unknown loop/hooks/pretool.sh >/dev/null 2>&1; then
  printf 'FAIL pretool accepted an unknown phase\n' >&2
  exit 1
fi

post_output="$(printf '%s' "$payload" | loop/hooks/posttool.sh)" || {
  printf 'FAIL posttool smoke\n' >&2
  exit 1
}
[ -z "$post_output" ] || {
  printf 'FAIL posttool emitted context for a read-only tool\n' >&2
  exit 1
}

source_root=src
if [ "$source_root" != "UNRESOLVED" ]; then
  direct_path="${source_root%/}/.loop-hook-smoke"
  benign_path="${source_root%/}.log"
  nested_path="docs/${source_root%/}/.loop-hook-smoke"

  direct_payload="$(printf '{"cwd":"%s","tool_name":"Bash","tool_input":{"command":"printf x > %s"}}' "$repo_root" "$direct_path")"
  if printf '%s' "$direct_payload" | loop/hooks/pretool.sh >/dev/null 2>&1; then
    fail 'pretool allowed Bash to write the primary source root'
  fi
  stdin_payload="$(printf '{"cwd":"%s","tool_name":"Bash","tool_input":{"command":"python - <<PY"}}' "$repo_root")"
  if printf '%s' "$stdin_payload" | loop/hooks/pretool.sh >/dev/null 2>&1; then
    fail 'pretool allowed stdin-fed interpreter execution'
  fi

  for path in "$benign_path" "$nested_path"; do
    benign_payload="$(printf '{"cwd":"%s","tool_name":"Bash","tool_input":{"command":"printf x > %s"}}' "$repo_root" "$path")"
    printf '%s' "$benign_payload" | loop/hooks/pretool.sh >/dev/null \
      || fail "pretool false-blocked non-source path: $path"
  done

  multiedit_payload="$(printf '{"cwd":"%s","tool_name":"MultiEdit","tool_input":{"file_path":"%s"}}' "$repo_root" "$direct_path")"
  multiedit_output="$(printf '%s' "$multiedit_payload" | loop/hooks/posttool.sh)"
  [ -n "$multiedit_output" ] || fail 'posttool ignored MultiEdit'
fi

loop/hooks/skill-preflight.sh --required tdd >/dev/null || {
  printf 'FAIL mandatory tdd skill unavailable\n' >&2
  exit 1
}

[ -x loop/context-pack.sh ] || {
  printf 'FAIL context pack is unavailable\n' >&2
  exit 1
}
loop/context-pack.sh --role orchestrator >/dev/null || {
  printf 'FAIL context pack smoke\n' >&2
  exit 1
}

printf 'PASS loop hook and context-pack smoke tests\n'
