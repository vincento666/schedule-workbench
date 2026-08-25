#!/usr/bin/env bash
# Project Loop PreTool hook: fast contract, TDD, commit, and push guards.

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

emit_allow() {
  if use_jq; then
    printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"allow"}}\n'
  fi
}

block() {
  printf 'loop pretool blocked: %s\n' "$1" >&2
  exit 2
}

use_jq || use_python || block 'jq or python3 is required to parse hook input'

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

bash_writes_source() {
  local command="$1"
  case "$command" in
    *">"*|*"tee "*|*"git apply"*|patch\ *|*" patch "*|*"sed "*"-i"*|*"perl "*"-pi"*|\
    *"cp "*|*"mv "*|*"rm "*|*"touch "*|*"truncate "*|*"mkdir "*|*"install "*|\
    *"rsync "*|*"dd "*|*"python"*|*"node"*) ;;
    *) return 1 ;;
  esac
  use_python || return 0

  LOOP_COMMAND="$command" LOOP_SOURCE_ROOTS="$(printf '%s\n' "${SOURCE_ROOTS[@]}")" python3 - <<'PY'
import os
import re
import shlex
import sys
from pathlib import Path

command = os.environ["LOOP_COMMAND"]
cwd = Path.cwd().resolve()
root_values = [value for value in os.environ["LOOP_SOURCE_ROOTS"].splitlines() if value]
roots = [(cwd / value).resolve() for value in root_values]

def under_root(value: str) -> bool:
    if not value or value.startswith("-") or "://" in value:
        return False
    if "$" in value or "`" in value:
        return any(f"{root}/" in value or f"{root.name}/" in value for root in roots)
    candidate = Path(value).expanduser()
    candidate = candidate if candidate.is_absolute() else cwd / candidate
    candidate = candidate.resolve(strict=False)
    return any(candidate == root or root in candidate.parents for root in roots)

try:
    lexer = shlex.shlex(command, posix=True, punctuation_chars="|&;<>")
    lexer.whitespace_split = True
    lexer.commenters = ""
    tokens = list(lexer)
except ValueError:
    sys.exit(0)

segments = [[]]
for token in tokens:
    if token in {"|", "||", "&&", ";"}:
        segments.append([])
    else:
        segments[-1].append(token)

for segment in segments:
    if not segment:
        continue
    for index, token in enumerate(segment[:-1]):
        if ">" in token and under_root(segment[index + 1]):
            sys.exit(0)

    names = [Path(token).name for token in segment]
    for index, name in enumerate(names):
        args = segment[index + 1 :]
        operands = [arg for arg in args if not arg.startswith("-")]
        if name in {"tee", "rm", "touch", "truncate", "mkdir", "rmdir", "chmod", "chown"}:
            if any(under_root(arg) for arg in operands):
                sys.exit(0)
        elif name == "mv":
            if any(under_root(arg) for arg in operands):
                sys.exit(0)
        elif name in {"cp", "install", "rsync"}:
            if operands and under_root(operands[-1]):
                sys.exit(0)
        elif name == "sed" and any(arg == "-i" or arg.startswith("-i") for arg in args):
            if any(under_root(arg) for arg in operands):
                sys.exit(0)
        elif name == "perl" and any(arg.startswith("-") and "i" in arg for arg in args):
            if any(under_root(arg) for arg in operands):
                sys.exit(0)
        elif name == "dd":
            if any(arg.startswith("of=") and under_root(arg[3:]) for arg in args):
                sys.exit(0)
        elif name == "git" and args and args[0] == "apply" and "--check" not in args:
            sys.exit(0)
        elif name == "patch" and "--dry-run" not in args:
            sys.exit(0)
        elif name.startswith("python"):
            if not args or args[0] == "-" or any("<<" in arg for arg in args):
                sys.exit(0)
            if "-c" in args:
                code_index = args.index("-c") + 1
                code = args[code_index] if code_index < len(args) else ""
                for root in root_values:
                    if re.search(rf"(?<![\w./-])(?:\./)?{re.escape(root.rstrip('/'))}/", code):
                        sys.exit(0)
        elif name == "node":
            if not args or args[0] == "-" or any("<<" in arg for arg in args):
                sys.exit(0)
            if "-e" in args:
                code_index = args.index("-e") + 1
                code = args[code_index] if code_index < len(args) else ""
                for root in root_values:
                    if re.search(rf"(?<![\w./-])(?:\./)?{re.escape(root.rstrip('/'))}/", code):
                        sys.exit(0)

sys.exit(1)
PY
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

field_value() {
  local file="$1"
  local key="$2"
  sed -nE "s#^[[:space:]]*${key}:[[:space:]]*(.+)[[:space:]]*\$#\\1#Ip" "$file" | head -n 1
}

is_resolved() {
  case "${1:-}" in
    ""|UNRESOLVED|NONE|N/A) return 1 ;;
    *) return 0 ;;
  esac
}

contract_section() {
  local file="$1"
  local anchor="$2"
  if [ "$anchor" = "whole-file" ]; then
    cat "$file"
    return 0
  fi
  awk -v anchor="$anchor" '
    function level(line, copy) {
      copy = line
      sub(/[^#].*$/, "", copy)
      return length(copy)
    }
    function has_anchor(line, anchor, lower_line, lower_anchor, after) {
      lower_line = tolower(line)
      sub(/^#{1,6}[[:space:]]+/, "", lower_line)
      lower_anchor = tolower(anchor)
      if (substr(lower_line, 1, length(lower_anchor)) != lower_anchor) {
        return 0
      }
      after = substr(lower_line, length(lower_anchor) + 1, 1)
      return after == "" || after !~ /[[:alnum:]_]/
    }
    /^#{1,6}[[:space:]]/ {
      current = level($0)
      if (!found && has_anchor($0, anchor)) {
        found = 1
        start = current
        print
        next
      }
      if (found && current <= start) {
        exit
      }
    }
    found { print }
    END { if (!found) exit 3 }
  ' "$file"
}

require_contract() {
  [ -f loop/CURRENT.md ] || block 'missing loop/CURRENT.md'
  [ -f loop/VERIFIERS.md ] || block 'missing loop/VERIFIERS.md'
  local contract contract_anchor contract_text parent_contract parent_anchor work_items work_item_anchor work_item_text
  contract="$(field_value loop/CURRENT.md contract)"
  contract_anchor="$(field_value loop/CURRENT.md contract_anchor)"
  [ -n "$contract" ] || block 'CURRENT.md has no contract path'
  case "$contract" in
    UNRESOLVED|NONE|N/A|/*|*".."*) block 'CURRENT.md contract is unresolved or unsafe' ;;
  esac
  [ "${contract##*/}" != "tasks.md" ] \
    || block 'CURRENT.md contract points to tasks.md; point it to behavior and use work_items for tasks'
  [ -f "$contract" ] || block "active contract does not exist: $contract"
  [ -n "$contract_anchor" ] || block 'CURRENT.md lacks contract_anchor for active-section checks'
  contract_text="$(contract_section "$contract" "$contract_anchor")" \
    || block 'CURRENT.md contract_anchor does not resolve to a contract section'

  parent_contract="$(field_value loop/CURRENT.md parent_contract)"
  parent_anchor="$(field_value loop/CURRENT.md parent_contract_anchor)"
  if is_resolved "$parent_contract"; then
    case "$parent_contract" in /*|*".."*) block 'CURRENT.md parent_contract is unsafe' ;; esac
    [ -f "$parent_contract" ] || block "parent contract does not exist: $parent_contract"
    is_resolved "$parent_anchor" || block 'CURRENT.md lacks parent_contract_anchor'
    contract_section "$parent_contract" "$parent_anchor" >/dev/null \
      || block 'CURRENT.md parent_contract_anchor does not resolve'
  fi

  work_items="$(field_value loop/CURRENT.md work_items)"
  work_item_anchor="$(field_value loop/CURRENT.md work_item_anchor)"
  work_item_text=""
  if is_resolved "$work_items"; then
    case "$work_items" in /*|*".."*) block 'CURRENT.md work_items is unsafe' ;; esac
    [ -f "$work_items" ] || block "work items do not exist: $work_items"
    is_resolved "$work_item_anchor" || block 'CURRENT.md lacks work_item_anchor'
    work_item_text="$(contract_section "$work_items" "$work_item_anchor")" \
      || block 'CURRENT.md work_item_anchor does not resolve'
  fi

  printf '%s\n%s\n' "$contract_text" "$work_item_text" \
    | grep -Eqi '(^|[^[:alpha:]])red([^[:alpha:]]|$)|test-driven|TDD' \
    || block 'active contract section has no explicit RED/TDD plan'
  printf '%s' "$contract"
}

require_tdd_skill() {
  [ -x loop/hooks/skill-preflight.sh ] || block 'missing executable skill-preflight.sh'
  loop/hooks/skill-preflight.sh --required tdd >/dev/null \
    || block 'mandatory TDD method skill "tdd" is unavailable'
}

require_open_write_surface() {
  local status checker reviewer review_fingerprint
  status="$(field_value loop/CURRENT.md status)"
  case "$(printf '%s' "$status" | tr '[:upper:]_' '[:lower:]-')" in
    contracted|active|implementing|closed-loop|repairing) ;;
    *) block 'CURRENT status does not authorize product writes; reset active verdicts and complete the transition first' ;;
  esac
  checker="$(field_value loop/CURRENT.md checker)"
  reviewer="$(field_value loop/CURRENT.md reviewer)"
  review_fingerprint="$(field_value loop/CURRENT.md review_fingerprint)"
  if printf '%s\n' "$checker" | grep -Eqi '^(PASS|ALL GREEN)$' \
    || printf '%s\n' "$reviewer" | grep -Eqi '^PASS$' \
    || printf '%s\n' "$review_fingerprint" | grep -Eq '^[0-9a-fA-F]{64}$'; then
    block 'active surface already has closure evidence; reset active verdicts in CURRENT.md before product writes'
  fi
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
    if { [ "$tool_name" = "Bash" ] || [ "$tool_name" = "bash" ]; } \
      && bash_writes_source "$command_text"; then
      block 'Bash must not modify product source; use a guarded edit tool'
    fi
    if { [ -n "$file_path" ] && path_in_roots "$file_path" "${SOURCE_ROOTS[@]}"; } \
      || patch_touches_roots "$patch_text" "${SOURCE_ROOTS[@]}"; then
      require_contract >/dev/null
      require_tdd_skill
      require_open_write_surface
      emit_allow
    fi
    ;;
  precommit)
    git diff --cached --check || block 'staged diff has whitespace errors'
    check_staged_secrets
    if staged_touches_roots "${SOURCE_ROOTS[@]}"; then
      require_contract >/dev/null
      require_tdd_skill
      staged_touches_roots "${TEST_ROOTS[@]}" \
        || block 'staged product source requires a staged test change; Checker decides sufficiency'
    fi
    emit_allow
    ;;
  prepush)
    [ -z "$(git status --porcelain)" ] || block 'worktree is dirty before push'
    git symbolic-ref --quiet --short HEAD >/dev/null || block 'HEAD is detached before push'
    base="$(field_value loop/CURRENT.md base)"
    printf '%s\n' "$base" | grep -Eq '^[0-9a-fA-F]{7,64}$' \
      || block 'CURRENT.md base must be an immutable commit hash before push'
    git rev-parse --verify "$base^{commit}" >/dev/null 2>&1 \
      || block 'CURRENT.md base commit does not exist'
    current_unit="$(field_value loop/CURRENT.md current_unit)"
    checker="$(field_value loop/CURRENT.md checker)"
    reviewer="$(field_value loop/CURRENT.md reviewer)"
    review_fingerprint="$(field_value loop/CURRENT.md review_fingerprint)"
    evidence_location="$(field_value loop/CURRENT.md evidence_location)"
    [ -n "$current_unit" ] || block 'CURRENT.md has no active unit'
    printf '%s\n' "$checker" | grep -Eqi '^(PASS|ALL GREEN)$' \
      || block 'current unit lacks exact Checker PASS'
    printf '%s\n' "$reviewer" | grep -Eqi '^PASS$' \
      || block 'current unit lacks exact Reviewer PASS'
    printf '%s\n' "$review_fingerprint" | grep -Eq '^[0-9a-fA-F]{64}$' \
      || block 'current unit lacks a reviewed diff fingerprint'
    [ -e "$evidence_location" ] || block 'current unit evidence location does not exist'
    actual_fingerprint="$(loop/context-pack.sh --role reviewer | sed -nE 's/^diff_fingerprint:[[:space:]]*(.+)$/\1/p' | head -n 1)"
    [ "$review_fingerprint" = "$actual_fingerprint" ] \
      || block 'reviewed diff fingerprint does not match the current change surface'
    emit_allow
    ;;
  *) block "unknown LOOP_HOOK_PHASE: $phase" ;;
esac
