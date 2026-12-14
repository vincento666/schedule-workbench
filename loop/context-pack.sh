#!/usr/bin/env bash
# Emit the Loop's per-role INDEX pack: pointers and file sizes, never file bodies.
#
# 2026-12-14 (hygiene/loop-slim): the pack used to inline the pointer, the checkpoint,
# the contract excerpt, the verifier excerpt and every Active Lesson. Measured on a clone of
# 74ca332: 33806-33812 B per role per step (the role name differs by length), of which
# 21937 B (64.9%) was Active Lessons prose. It
# now emits pointers plus an index (path, bytes, one-line purpose) under a 2000 B budget, so
# a role reads only what it needs.
# `diff_fingerprint` is computed by the SAME algorithm as before: loop/hooks/pretool.sh
# compares it at the closing gate.
set -euo pipefail

role="orchestrator"
max_bytes="${LOOP_CONTEXT_MAX_BYTES:-2000}"

while [ "$#" -gt 0 ]; do
  case "$1" in
    --role) role="${2:-}"; shift 2 ;;
    --max-bytes) max_bytes="${2:-}"; shift 2 ;;
    *) printf 'usage: %s [--role orchestrator|builder|checker|reviewer] [--max-bytes N]\n' "$0" >&2; exit 2 ;;
  esac
done

case "$role" in
  orchestrator|builder|checker|reviewer) ;;
  *) printf 'invalid role: %s\n' "$role" >&2; exit 2 ;;
esac
case "$max_bytes" in
  ''|*[!0-9]*) printf 'max bytes must be a positive integer\n' >&2; exit 2 ;;
esac
[ "$max_bytes" -gt 0 ] || { printf 'max bytes must be a positive integer\n' >&2; exit 2; }

repo_root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$repo_root"
current="loop/CURRENT.md"
[ -f "$current" ] || { printf 'missing %s\n' "$current" >&2; exit 2; }

field() {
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
hash_stream() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum | awk '{print $1}'
  else
    shasum -a 256 | awk '{print $1}'
  fi
}
current_basis_hash() {
  sed -E '/^[[:space:]]*(status|last_run|checker|reviewer|review_fingerprint|next):[[:space:]]*/Id' "$current" \
    | git hash-object --stdin
}
contract_path="$(field "$current" contract)"
contract_anchor="$(field "$current" contract_anchor)"
parent_contract_path="$(field "$current" parent_contract)"
parent_contract_anchor="$(field "$current" parent_contract_anchor)"
work_items_path="$(field "$current" work_items)"
work_item_anchor="$(field "$current" work_item_anchor)"
verifier_path="$(field "$current" verifier)"
verifier_anchor="$(field "$current" verifier_anchor)"
current_unit="$(field "$current" current_unit)"
base="$(field "$current" base)"
scope="$(field "$current" frozen_scope)"
evidence_path="$(field "$current" evidence_location)"
verifier_path="${verifier_path:-loop/VERIFIERS.md}"
verifier_anchor="${verifier_anchor:-$current_unit}"
case "$contract_path" in
  /*|*".."*)
    printf 'contract must be repository-relative: %s\n' "$contract_path" >&2
    exit 2
    ;;
esac
case "$parent_contract_path" in
  ""|UNRESOLVED|NONE|N/A) ;;
  /*|*".."*)
    printf 'parent contract must be repository-relative: %s\n' "$parent_contract_path" >&2
    exit 2
    ;;
esac
case "$work_items_path" in
  ""|UNRESOLVED|NONE|N/A) ;;
  /*|*".."*)
    printf 'work items must be repository-relative: %s\n' "$work_items_path" >&2
    exit 2
    ;;
esac
case "$verifier_path" in
  /*|*".."*)
    printf 'verifier must be repository-relative: %s\n' "$verifier_path" >&2
    exit 2
    ;;
esac
case "$evidence_path" in
  ""|UNRESOLVED) ;;
  /*|*".."*)
    printf 'evidence location must be repository-relative: %s\n' "$evidence_path" >&2
    exit 2
    ;;
esac

diff_base="$base"
if [ -z "$diff_base" ] || [ "$diff_base" = "UNRESOLVED" ] || ! git rev-parse --verify "$diff_base^{commit}" >/dev/null 2>&1; then
  if git rev-parse --verify "HEAD^{commit}" >/dev/null 2>&1; then
    diff_base="HEAD"
  else
    diff_base="EMPTY"
  fi
fi
if [ "$diff_base" != "EMPTY" ]; then
  diff_base="$(git rev-parse "$diff_base^{commit}")"
fi
diff_fingerprint="$(
  {
    printf 'base %s\n' "$diff_base"
    printf 'scope %s\n' "${scope:-UNRESOLVED}"
    printf 'current-basis %s\n' "$(current_basis_hash)"
    if [ -f "$contract_path" ]; then
      printf 'contract %s %s\n' "$contract_path" "$(git hash-object "$contract_path")"
    fi
    if is_resolved "$parent_contract_path" && [ -f "$parent_contract_path" ]; then
      printf 'parent-contract %s %s\n' "$parent_contract_path" "$(git hash-object "$parent_contract_path")"
    fi
    if is_resolved "$work_items_path" && [ -f "$work_items_path" ]; then
      printf 'work-items %s %s\n' "$work_items_path" "$(git hash-object "$work_items_path")"
    fi
    if [ -f "$verifier_path" ]; then
      printf 'verifier %s %s\n' "$verifier_path" "$(git hash-object "$verifier_path")"
    fi
    printf 'evidence %s\n' "${evidence_path:-UNRESOLVED}"
    if [ -f "$evidence_path" ]; then
      printf 'evidence-file %s %s\n' "$evidence_path" "$(git hash-object "$evidence_path")"
    elif [ -d "$evidence_path" ]; then
      find "$evidence_path" -type f -print | LC_ALL=C sort | while IFS= read -r path; do
        printf 'evidence-file %s %s\n' "$path" "$(git hash-object "$path")"
      done
    fi
    {
      if [ "$diff_base" != "EMPTY" ]; then
        git diff --name-only "$diff_base" -- .
      else
        git ls-files
      fi
      git ls-files --others --exclude-standard
    } | sed '\#^loop/CURRENT\.md$#d; \#^loop/STATE\.md$#d' | sort -u | while IFS= read -r path; do
      [ -n "$path" ] || continue
      if [ -e "$path" ] || [ -L "$path" ]; then
        printf 'path %s %s\n' "$path" "$(git hash-object "$path")"
      else
        printf 'deleted %s\n' "$path"
      fi
    done
  } | hash_stream
)"

if is_resolved "$contract_path"; then
  [ -f "$contract_path" ] || { printf 'active contract does not exist: %s\n' "$contract_path" >&2; exit 2; }
  [ -n "$contract_anchor" ] || { printf 'CURRENT.md needs contract_anchor for progressive loading\n' >&2; exit 2; }
fi

pack="$(mktemp "${TMPDIR:-/tmp}/loop-context.XXXXXX")"
trap 'rm -f "$pack"' EXIT

index_row() {
  local path="$1" purpose="$2" bytes
  if [ -f "$path" ]; then
    bytes="$(wc -c <"$path" | tr -d ' ')"
    printf '%-30s %7s B  %s\n' "$path" "$bytes" "$purpose"
  else
    printf '%-30s %7s    %s\n' "$path" "-" "$purpose"
  fi
}

{
  printf '# Loop Context Pack\n\n'
  printf 'role: %s\n' "$role"
  printf 'source: derived index — the canonical files are authoritative; read only what the step needs\n'
  printf 'diff_fingerprint: %s\n\n' "$diff_fingerprint"

  printf '## Pointer\n\n'
  printf 'unit: %s\n' "${current_unit:-UNRESOLVED}"
  printf 'state: %s\n' "$(field "$current" state)"
  printf 'status: %s\n' "$(field "$current" status)"
  printf 'contract: %s#%s\n' "${contract_path:-UNRESOLVED}" "${contract_anchor:-whole-file}"
  printf 'verifier: %s#%s\n' "$verifier_path" "${verifier_anchor:-whole-file}"
  printf 'evidence: %s\n' "${evidence_path:-UNRESOLVED}"
  printf 'base: %s\n' "${base:-UNRESOLVED}"

  printf '\n## Index\n\n'
  index_row "loop/README.md" "read order, role boundaries, gate entry"
  index_row "loop/FLOW.md" "the flow rules; read when a gate runs"
  index_row "loop/CURRENT.md" "the fields above, in full"
  index_row "$verifier_path" "the commands every unit runs"
  index_row "loop/TODO.md" "deferred harness work (not a queue)"
  index_row "loop/LESSONS.md" "Active Lessons, inbox, rules table"
  if [ -f "loop/agents/$role.md" ]; then
    index_row "loop/agents/$role.md" "this role's boundary and duties"
    index_row "AGENTS.md" "house rules, roles, gate commands"
  else
    index_row "AGENTS.md" "house rules, the orchestrator's duties, gate commands"
  fi
  index_row "loop/check-loop.py" "the gate; run it, do not read it"
  if is_resolved "$contract_path"; then index_row "$contract_path" "the unit's contract"; fi
  if is_resolved "$evidence_path"; then index_row "$evidence_path" "the unit's ledger"; fi

  printf '\n## Role boundary\n\n'
  case "$role" in
    orchestrator) printf 'orchestrator: owns the pointer, the contract and the gate; writes no product code.\n' ;;
    builder) printf 'builder: writes the product change and its pins; never edits the pointer or a verdict.\n' ;;
    checker) printf 'checker: runs the gates and returns a verdict; writes no product code.\n' ;;
    reviewer) printf 'reviewer: audits the changed lines and returns a verdict block; writes nothing.\n' ;;
  esac
} >"$pack"

size="$(wc -c <"$pack" | tr -d ' ')"
if [ "$size" -gt "$max_bytes" ]; then
  printf 'context pack is %s bytes; budget is %s\n' "$size" "$max_bytes" >&2
  exit 2
fi
cat "$pack"
