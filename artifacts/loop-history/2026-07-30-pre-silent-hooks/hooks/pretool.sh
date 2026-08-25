#!/usr/bin/env bash
# Project Loop PreTool hook: fast contract, TDD, commit, and push guards.

set -euo pipefail

SOURCE_ROOTS=(src)
TEST_ROOTS=(tests)
input="$(cat)"

json_value() {
  local path="$1"
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$input" | jq -r "$path // empty" 2>/dev/null || true
  elif command -v python3 >/dev/null 2>&1; then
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

emit_allow() {
  local message="$1"
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$message" | jq -Rs '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"allow",additionalContext:.}}'
  else
    printf '%s\n' "$message" >&2
  fi
}

block() {
  printf 'loop pretool blocked: %s\n' "$1" >&2
  exit 2
}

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

patch_touches_roots() {
  local patch_input="$1"
  shift
  local candidate
  while IFS= read -r candidate; do
    [ -n "$candidate" ] && path_in_roots "$candidate" "$@" && return 0
  done <<EOF
$(printf '%s\n' "$patch_input" | sed -nE 's#^\*\*\* (Add|Update|Delete|Move) File: (.+)$#\2#p; s#^\*\*\* Move to: (.+)$#\1#p')
EOF
  return 1
}

staged_touches_roots() {
  local path
  while IFS= read -r path; do
    [ -n "$path" ] && path_in_roots "$path" "$@" && return 0
  done <<EOF
$(git diff --cached --name-only)
EOF
  return 1
}

require_contract() {
  [ -f loop/CURRENT.md ] || block 'missing loop/CURRENT.md'
  [ -f loop/VERIFIERS.md ] || block 'missing loop/VERIFIERS.md'
  local contract
  contract="$(sed -nE 's#^[[:space:]]*contract:[[:space:]]*([^[:space:]]+)[[:space:]]*$#\1#p' loop/CURRENT.md | head -n 1)"
  [ -n "$contract" ] || block 'CURRENT.md has no contract path'
  case "$contract" in
    UNRESOLVED|NONE|N/A|/*|*".."*) block 'CURRENT.md contract is unresolved or unsafe' ;;
  esac
  [ -f "$contract" ] || block "active contract does not exist: $contract"
  printf '%s' "$contract"
}

require_red_plan() {
  local contract="$1"
  grep -Eqi '(^|[^[:alpha:]])red([^[:alpha:]]|$)|test-driven|TDD' "$contract" \
    || block 'active code contract has no explicit RED/TDD plan'
}

require_tdd_skill() {
  [ -x loop/hooks/skill-preflight.sh ] || block 'missing executable skill-preflight.sh'
  loop/hooks/skill-preflight.sh --required tdd >/dev/null \
    || block 'mandatory TDD method skill "tdd" is unavailable'
}

check_staged_secrets() {
  local staged
  staged="$(git diff --cached -U0 -- .)"
  if printf '%s\n' "$staged" | grep -Eq '^\+.*(AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9_-]{20,}|-----BEGIN (RSA|EC|OPENSSH) PRIVATE KEY-----)'; then
    block 'staged diff appears to contain a secret'
  fi
  if printf '%s\n' "$staged" | grep -Eqi '^\+.*(api[_-]?key|token|secret).{0,32}(:|=).{12,}'; then
    block 'staged diff contains a possible credential assignment'
  fi
}

command_text="$(json_value '.tool_input.command')"
file_path="$(json_value '.tool_input.file_path')"
patch_text="$(json_value '.tool_input.patchText')"
tool_name="$(json_value '.tool_name')"
hook_cwd="$(json_value '.cwd')"

if [ -n "$hook_cwd" ] && [ -d "$hook_cwd" ]; then
  cd "$hook_cwd"
fi
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

phase="${LOOP_HOOK_PHASE:-}"
if [ -z "$phase" ]; then
  case "$command_text" in
    *"git commit"*) phase="precommit" ;;
    *"git push"*) phase="prepush" ;;
    *) phase="preflight" ;;
  esac
fi

if [ -z "$patch_text" ] && [ "$tool_name" = "apply_patch" ]; then
  patch_text="$command_text"
fi

case "$phase" in
  preflight)
    if { [ -n "$file_path" ] && path_in_roots "$file_path" "${SOURCE_ROOTS[@]}"; } \
      || patch_touches_roots "$patch_text" "${SOURCE_ROOTS[@]}"; then
      contract="$(require_contract)"
      require_red_plan "$contract"
      require_tdd_skill
      emit_allow 'preflight passed: accepted contract, RED plan, and mandatory tdd skill are present'
    fi
    ;;
  precommit)
    git diff --cached --check || block 'staged diff has whitespace errors'
    check_staged_secrets
    if staged_touches_roots "${SOURCE_ROOTS[@]}"; then
      contract="$(require_contract)"
      require_red_plan "$contract"
      require_tdd_skill
      staged_touches_roots "${TEST_ROOTS[@]}" \
        || block 'staged product source requires a staged test change; Checker decides sufficiency'
    fi
    emit_allow 'precommit passed: staged diff and secret scan are clean; applicable code gates passed'
    ;;
  prepush)
    [ -z "$(git status --porcelain)" ] || block 'worktree is dirty before push'
    git symbolic-ref --quiet --short HEAD >/dev/null || block 'HEAD is detached before push'
    grep -Eqi '^checker:[[:space:]]*PASS|checker.*ALL GREEN' loop/STATE.md \
      || block 'STATE.md lacks Checker PASS for this delivery gate'
    grep -Eqi '^reviewer:[[:space:]]*PASS|reviewer.*PASS' loop/STATE.md \
      || block 'STATE.md lacks Reviewer PASS for this delivery gate'
    emit_allow 'prepush passed: clean attached branch with recorded Checker and Reviewer PASS'
    ;;
  *) block "unknown LOOP_HOOK_PHASE: $phase" ;;
esac
