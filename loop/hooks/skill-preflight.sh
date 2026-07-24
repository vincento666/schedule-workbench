#!/usr/bin/env bash
# Check named skills across common project and user skill roots.

set -euo pipefail

required=0
if [ "${1:-}" = "--required" ]; then
  required=1
  shift
fi

[ "$#" -gt 0 ] || {
  printf 'usage: %s [--required] <skill>...\n' "$0" >&2
  exit 2
}

repo_root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
roots=(
  "$repo_root/.codex/skills"
  "$repo_root/.agents/skills"
  "$repo_root/.claude/skills"
  "$repo_root/.qoder/skills"
  "$repo_root/.opencode/skills"
  "$repo_root/skills"
  "$HOME/.codex/skills"
  "$HOME/.agents/skills"
  "$HOME/.claude/skills"
  "$HOME/.qoder/skills"
  "$HOME/.opencode/skills"
)

missing=0
for skill in "$@"; do
  found=""
  for root in "${roots[@]}"; do
    if [ -f "$root/$skill/SKILL.md" ]; then
      found="$root/$skill/SKILL.md"
      break
    fi
  done
  if [ -n "$found" ]; then
    printf 'AVAILABLE %s %s\n' "$skill" "$found"
  else
    printf 'MISSING %s\n' "$skill"
    missing=1
  fi
done

if [ "$required" -eq 1 ] && [ "$missing" -ne 0 ]; then
  exit 2
fi
