#!/usr/bin/env bash
# Emit the Loop's minimal runtime pack: role, authority pointers and the diff fingerprint.
#
# 2026-12-14 (hygiene/loop-slim): the pack used to inline the pointer, the checkpoint,
# the contract excerpt, the verifier excerpt and every Active Lesson. Measured on a clone of
# 74ca332: 33806-33812 B per role per step (the role name differs by length), of which
# 21937 B (64.9%) was Active Lessons prose. It
# 2026-12-15 (loop-align): emits only the runtime pointers under a 1000 B budget; the file index
# moved to loop/README.md, so the pack repeats no read-order prose.
# `diff_fingerprint` is computed by the SAME algorithm as before: loop/hooks/pretool.sh
# compares it at the closing gate.
set -euo pipefail

role="orchestrator"
max_bytes="${LOOP_CONTEXT_MAX_BYTES:-1000}"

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

{
  printf '# Loop Context Pack\n\n'
  case "$role" in
    orchestrator) printf 'role: orchestrator — records and gate; writes no product code\n' ;;
    builder) printf 'role: builder — product changes and pins; never approves its own completion\n' ;;
    checker) printf 'role: checker — fresh-context, read-only acceptance verifier\n' ;;
    reviewer) printf 'role: reviewer — fresh-context, read-only trust and code reviewer\n' ;;
  esac
  printf 'diff_fingerprint: %s\n' "$diff_fingerprint"
  printf 'unit: %s\n' "${current_unit:-UNRESOLVED}"
  printf 'state: %s\n' "$(field "$current" state)"
  printf 'status: %s\n' "$(field "$current" status)"
  printf 'contract: %s#%s\n' "${contract_path:-UNRESOLVED}" "${contract_anchor:-whole-file}"
  printf 'verifier: %s#%s\n' "$verifier_path" "${verifier_anchor:-whole-file}"
  printf 'evidence: %s\n' "${evidence_path:-UNRESOLVED}"
  printf 'base: %s\n' "${base:-UNRESOLVED}"
} >"$pack"

size="$(wc -c <"$pack" | tr -d ' ')"
if [ "$size" -gt "$max_bytes" ]; then
  printf 'context pack is %s bytes; budget is %s\n' "$size" "$max_bytes" >&2
  exit 2
fi
cat "$pack"
