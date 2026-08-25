#!/usr/bin/env bash
# Project Loop PostTool hook: advisory post-write diff and scope signals.

set -euo pipefail

SOURCE_ROOTS=(src packages web/app)
TEST_ROOTS=(tests web/e2e)
input="$(cat)"

use_jq() {
  [ "${LOOP_JSON_PARSER:-auto}" != "python" ] && command -v jq >/dev/null 2>&1
}

use_python() {
  command -v python3 >/dev/null 2>&1
}

json_value() {
  local path="$1"
  if use_jq; then
    printf '%s' "$input" | jq -r "$path // empty" 2>/dev/null || true
  elif use_python; then
    INPUT_JSON="$input" python3 -c '
import json, os, sys
try:
    value = json.loads(os.environ.get("INPUT_JSON", "{}"))
    for key in sys.argv[1].lstrip(".").split("."):
        value = value.get(key, "") if isinstance(value, dict) else ""
    print(value if isinstance(value, (str, int, float)) else "")
except Exception:
    pass
' "$path"
  fi
}

emit() {
  local message="$1"
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$message" | jq -Rs '{hookSpecificOutput:{hookEventName:"PostToolUse",additionalContext:.}}'
  else
    printf '%s\n' "$message" >&2
  fi
}

if ! use_jq && ! use_python; then
  printf 'postwrite: hook input parser unavailable; expected jq or python3\n' >&2
  exit 0
fi

path_in_roots() {
  local candidate="${1#./}"
  shift
  local root
  for root in "$@"; do
    root="${root%/}"
    case "$candidate" in
      "$root"|"$root"/*) return 0 ;;
    esac
  done
  return 1
}

list_touches_roots() {
  local list="$1"
  shift
  local path
  while IFS= read -r path; do
    [ -n "$path" ] && path_in_roots "$path" "$@" && return 0
  done <<EOF
$list
EOF
  return 1
}

hook_cwd="$(json_value '.cwd')"
tool_name="$(json_value '.tool_name')"
command_text="$(json_value '.tool_input.command')"
file_path="$(json_value '.tool_input.file_path')"
patch_text="$(json_value '.tool_input.patchText')"
if [ -n "$hook_cwd" ] && [ -d "$hook_cwd" ]; then
  cd "$hook_cwd"
fi
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

case "$tool_name" in
  apply_patch|Edit|MultiEdit|Write|edit|write) ;;
  *)
    [ "${LOOP_POSTTOOL_FORCE:-0}" = "1" ] || exit 0
    ;;
esac

touched="$file_path"
patch_input="$patch_text"
[ -n "$patch_input" ] || patch_input="$command_text"
patch_paths="$(
  printf '%s\n' "$patch_input" \
    | sed -nE 's#^\*\*\* (Add|Update|Delete|Move) File: (.+)$#\2#p; s#^\*\*\* Move to: (.+)$#\1#p'
)"
touched="$(printf '%s\n%s\n' "$touched" "$patch_paths" | sed '/^$/d' | sort -u)"

if [ -z "$touched" ] && [ "${LOOP_POSTTOOL_FORCE:-0}" = "1" ]; then
  touched="$({ git diff --name-only; git diff --cached --name-only; git ls-files --others --exclude-standard; } | sort -u)"
fi
[ -n "$touched" ] || exit 0

changed="$({ git diff --name-only; git diff --cached --name-only; git ls-files --others --exclude-standard; } | sort -u)"

warnings=""
scope_args=()
while IFS= read -r path; do
  [ -n "$path" ] && scope_args+=("$path")
done <<EOF
$touched
EOF
if [ "${#scope_args[@]}" -gt 0 ] && ! git diff --check -- "${scope_args[@]}" >/dev/null 2>&1; then
  warnings="${warnings} diff-check-failed"
fi
if list_touches_roots "$touched" "${SOURCE_ROOTS[@]}" \
  && ! list_touches_roots "$changed" "${TEST_ROOTS[@]}"; then
  warnings="${warnings} source-without-test-change"
fi

scope=""
if [ -f loop/CURRENT.md ]; then
  scope="$(sed -nE 's#^[[:space:]]*frozen_scope:[[:space:]]*(.+)[[:space:]]*$#\1#p' loop/CURRENT.md | head -n 1)"
fi
if [ -z "$scope" ] || [ "$scope" = "UNRESOLVED" ]; then
  warnings="${warnings} frozen-scope-unresolved"
else
  while IFS= read -r path; do
    [ -n "$path" ] || continue
    in_scope=false
    while IFS= read -r allowed; do
      allowed="$(printf '%s' "$allowed" | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')"
      [ -n "$allowed" ] || continue
      case "$path" in
        "$allowed"|"$allowed"/*) in_scope=true ;;
      esac
      [ "$in_scope" = true ] && break
    done <<EOF
$(printf '%s\n' "$scope" | tr ',' '\n')
EOF
    if [ "$in_scope" = false ]; then
      warnings="${warnings} possible-scope-drift:${path}"
      break
    fi
  done <<EOF
$touched
EOF
fi

count="$(printf '%s\n' "$touched" | wc -l | tr -d ' ')"
if [ -n "$warnings" ]; then
  emit "postwrite: ${count} changed path(s); review:${warnings# }"
fi
