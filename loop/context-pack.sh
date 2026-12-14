#!/usr/bin/env bash
# Emit a bounded, derived context pack for one Loop role.

set -euo pipefail

role="orchestrator"
# 2026-10-21: the default was 24000, which no real slice pack fits — the pack
# refused to render for EVERY role ("context pack is 41457 bytes; budget is
# 24000"), so the harness's own first step failed. The budget alone is not a
# bound: the pack grew past 48000 again as the records grew, so the fastest-
# growing DERIVED section (Active Lessons) is now capped separately below, and
# the default is 64000 to leave headroom for the checkpoint and the contract.
# `LOOP_CONTEXT_MAX_BYTES` still overrides; the underlying bound is still unset
# and is tracked in loop/TODO.md.
#
# 2026-10-23 (slice 011.1's closure): the 64000 default was itself the next
# wall — all four role packs measured 63895–63901 B against it, i.e. 99.8% full,
# so the NEXT record to grow (the closure checkpoint, the ledger rows) would have
# pushed every role's pack past the ceiling and re-created the 2026-10-21
# failure ("the pack refused to render for EVERY role"). The default is now
# 96000: the pack is derived context whose own header says the canonical files
# remain authoritative, the model context is 512k tokens, and a ceiling that is
# hit by ordinary record growth is a harness failure, not a safety property.
# The real bound is still unset and is still tracked in loop/TODO.md.
max_bytes="${LOOP_CONTEXT_MAX_BYTES:-96000}"
manifest_max_paths="${LOOP_CONTEXT_MANIFEST_MAX_PATHS:-40}"
# The Active Lessons section is capped so the pack stays renderable as the lesson set grows.
# 2026-10-21 (slice 010's closure): the cap was set to 8000 while the section was
# already ~12000 B, so the derived pack has been SILENTLY TRUNCATING the newest
# lessons since that commit — an agent could not tell what it was missing, and the
# three lessons slice 010 learned were among the hidden ones. A cap BELOW the
# content hides content; it does not bound growth. The cap was then 16000.
# 2026-10-23 (slice 011.1's closure): the section had reached ~15965 B against
# that 16000 cap — 35 B of headroom, so the next lesson would have been SILENTLY
# TRUNCATED again, the same failure as 2026-10-21. The cap is now 24000 (the
# section measures ~15965 B, and the pack renders in full), and the total budget
# governs the pack. The section still needs a prune pass — tracked in
# loop/TODO.md. 2026-12-12: that prune pass is done (specs/loop-harness-refactor) and the
# section's own budget is enforced by loop/check-loop.py; this cap is the pack's read budget.
lessons_max_bytes="${LOOP_CONTEXT_LESSONS_MAX_BYTES:-24000}"

while [ "$#" -gt 0 ]; do
  case "$1" in
    --role)
      role="${2:-}"
      shift 2
      ;;
    --max-bytes)
      max_bytes="${2:-}"
      shift 2
      ;;
    *)
      printf 'usage: %s [--role orchestrator|builder|checker|reviewer] [--max-bytes N]\n' "$0" >&2
      exit 2
      ;;
  esac
done

case "$role" in
  orchestrator|builder|checker|reviewer) ;;
  *)
    printf 'invalid role: %s\n' "$role" >&2
    exit 2
    ;;
esac

case "$max_bytes" in
  ''|*[!0-9]*)
    printf 'max bytes must be a positive integer\n' >&2
    exit 2
    ;;
esac
[ "$max_bytes" -gt 0 ] || {
  printf 'max bytes must be a positive integer\n' >&2
  exit 2
}
case "$manifest_max_paths" in
  ''|*[!0-9]*)
    printf 'LOOP_CONTEXT_MANIFEST_MAX_PATHS must be a non-negative integer\n' >&2
    exit 2
    ;;
esac

repo_root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$repo_root"

current="loop/CURRENT.md"
state="loop/STATE.md"
lessons="loop/LESSONS.md"

[ -f "$current" ] || {
  printf 'missing %s\n' "$current" >&2
  exit 2
}
[ -f "$state" ] || {
  printf 'missing %s\n' "$state" >&2
  exit 2
}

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

# The pointer's fields, without its `#` comments and without `frozen_scope`, which the Change Manifest
# already prints in full.
pointer_body() {
  awk '
    /^## / { exit }
    /^#/ { next }
    /^frozen_scope:/ { skip = 1; next }
    skip && /^[ \t]/ { next }
    { skip = 0; print }
  ' "$1"
}

section() {
  local file="$1"
  local anchor="$2"
  [ -f "$file" ] || return 1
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
    END {
      if (!found) {
        exit 3
      }
    }
  ' "$file"
}

# 2026-10-21: the Active Lessons section grows with every slice's Compound Gate, so a fixed byte budget
# on the whole pack eventually fails for EVERY role (the pack refused to render at 49545 B against a
# 48000 B budget, and the refusal recurs as the records grow). The pack is DERIVED context — its own
# header says the canonical files remain authoritative — so this section is capped here, and the marker
# names the canonical file so a reader can always get the full set. The RECOVERY CHECKPOINT is
# deliberately NOT capped: it is the recovery context and must stay whole.
#
# 2026-12-12 (the loop-harness refactor): on overflow the pack prints the section's intro and Active
# index and keeps the NEWEST blocks that fit, naming the omitted IDs. The former behaviour kept the
# OLDEST bytes and dropped the newest lessons, so a reader learned that something was missing without
# learning WHICH lessons. The size comparison is unchanged — `${#body}` is a character count in the
# shell's locale, and the mismatch with the cap's name is the human's open row in loop/TODO.md.
active_lessons_pack() {
  local file="$1"
  local max_bytes="$2"
  local body="" head_text="" boundaries="" block_count=0 first_start=0 ids="" acc=0 i=0
  local start=0 end=0 block="" first_kept=1 omitted=""
  body="$(section "$file" "Active Lessons")" || return 1
  body="${body#*$'\n'}"
  if [ "${#body}" -le "$max_bytes" ]; then
    printf '%s\n' "$body"
    return 0
  fi
  boundaries="$(printf '%s\n' "$body" | awk '
    /^```text$/ { start = NR; inside = 1; next }
    inside && /^```$/ { print start " " NR; inside = 0; next }
  ')"
  block_count="$(printf '%s\n' "$boundaries" | grep -c '^[0-9]' || true)"
  if [ "$block_count" -eq 0 ]; then
    printf '%s\n' "$body"
    return 0
  fi
  first_start="$(printf '%s\n' "$boundaries" | head -n 1 | cut -d ' ' -f 1)"
  if [ "$first_start" -gt 1 ]; then
    head_text="$(printf '%s\n' "$body" | sed -n "1,$((first_start - 1))p")"
  fi
  ids="$(printf '%s\n' "$head_text" | sed -n 's/^| \(A-[0-9][0-9]\) |.*/\1/p' | tr '\n' ' ')"
  acc=$(( ${#head_text} + 1 ))
  i="$block_count"
  while [ "$i" -ge 1 ]; do
    start="$(printf '%s\n' "$boundaries" | sed -n "${i}p" | cut -d ' ' -f 1)"
    end="$(printf '%s\n' "$boundaries" | sed -n "${i}p" | cut -d ' ' -f 2)"
    block="$(printf '%s\n' "$body" | sed -n "${start},${end}p")"
    if [ $((acc + ${#block} + 2)) -gt "$max_bytes" ]; then
      break
    fi
    acc=$((acc + ${#block} + 2))
    i=$((i - 1))
  done
  first_kept=$((i + 1))
  if [ -n "$head_text" ]; then
    printf '%s\n' "$head_text"
  fi
  if [ "$first_kept" -le "$block_count" ]; then
    start="$(printf '%s\n' "$boundaries" | sed -n "${first_kept}p" | cut -d ' ' -f 1)"
    printf '%s\n' "$body" | sed -n "${start},\$p"
  fi
  if [ "$first_kept" -gt 1 ]; then
    omitted="$(printf '%s\n' "$ids" | tr ' ' '\n' | sed -n "1,$((first_kept - 1))p" | tr '\n' ' ')"
    if [ -n "${omitted% }" ]; then
      printf '[omitted the %s oldest Active Lessons blocks (%s) to fit %s — the full set is in %s]\n' \
        "$((first_kept - 1))" "${omitted% }" "$max_bytes" "$file"
    else
      printf '[omitted the %s oldest Active Lessons blocks to fit %s — the full set is in %s]\n' \
        "$((first_kept - 1))" "$max_bytes" "$file"
    fi
  fi
}

split_scope() {
  printf '%s\n' "$1" \
    | tr ',' '\n' \
    | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//' \
    | sed '/^$/d'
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

scope_args=()
while IFS= read -r path; do
  scope_args+=("$path")
done <<EOF
$(split_scope "$scope")
EOF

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

manifest="$(mktemp "${TMPDIR:-/tmp}/loop-manifest.XXXXXX")"
if [ "${#scope_args[@]}" -gt 0 ]; then
  {
    if [ "$diff_base" != "EMPTY" ]; then
      git diff --name-only "$diff_base" -- "${scope_args[@]}"
    fi
    git ls-files --others --exclude-standard -- "${scope_args[@]}"
  } | sort -u >"$manifest"
fi
manifest_count="$(wc -l <"$manifest" | tr -d ' ')"

pack="$(mktemp "${TMPDIR:-/tmp}/loop-context.XXXXXX")"
trap 'rm -f "$pack" "$manifest"' EXIT

{
  printf '# Loop Context Pack\n\n'
  printf 'role: %s\n' "$role"
  printf 'source: derived; canonical files remain authoritative\n'
  printf 'diff_fingerprint: %s\n\n' "$diff_fingerprint"

  printf '## Runtime Pointer\n\n'
  pointer_body "$current"

  printf '\n## Recovery Snapshot\n\n'
  if grep -Fq '## Current Checkpoint' "$state"; then
    section "$state" "Current Checkpoint"
  else
    printf 'No current checkpoint recorded.\n'
  fi

  if is_resolved "$parent_contract_path"; then
    [ -f "$parent_contract_path" ] || {
      printf 'parent contract does not exist: %s\n' "$parent_contract_path" >&2
      exit 2
    }
    is_resolved "$parent_contract_anchor" || {
      printf 'CURRENT.md needs parent_contract_anchor when parent_contract is set\n' >&2
      exit 2
    }
    printf '\n## Governing Parent Contract Excerpt\n\n'
    section "$parent_contract_path" "$parent_contract_anchor" || {
      printf 'parent contract anchor not found: %s in %s\n' "$parent_contract_anchor" "$parent_contract_path" >&2
      exit 2
    }
  fi

  if is_resolved "$contract_path"; then
    [ -f "$contract_path" ] || {
      printf 'active contract does not exist: %s\n' "$contract_path" >&2
      exit 2
    }
    [ -n "$contract_anchor" ] || {
      printf 'CURRENT.md needs contract_anchor for progressive loading\n' >&2
      exit 2
    }
    printf '\n## Active Contract Excerpt\n\n'
    section "$contract_path" "$contract_anchor" || {
      printf 'contract anchor not found: %s in %s\n' "$contract_anchor" "$contract_path" >&2
      exit 2
    }
  fi

  if is_resolved "$work_items_path"; then
    [ -f "$work_items_path" ] || {
      printf 'work items do not exist: %s\n' "$work_items_path" >&2
      exit 2
    }
    is_resolved "$work_item_anchor" || {
      printf 'CURRENT.md needs work_item_anchor when work_items is set\n' >&2
      exit 2
    }
    printf '\n## Active Work Item Excerpt\n\n'
    section "$work_items_path" "$work_item_anchor" || {
      printf 'work item anchor not found: %s in %s\n' "$work_item_anchor" "$work_items_path" >&2
      exit 2
    }
  fi

  if [ -f "$verifier_path" ] && [ -n "$verifier_anchor" ]; then
    printf '\n## Active Verifier Excerpt\n\n'
    section "$verifier_path" "$verifier_anchor" || {
      printf 'verifier anchor not found: %s in %s\n' "$verifier_anchor" "$verifier_path" >&2
      exit 2
    }
  fi

  if [ -f "$lessons" ] && grep -Fq '## Active Lessons' "$lessons"; then
    printf '\n## Active Lessons\n\n'
    active_lessons_pack "$lessons" "$lessons_max_bytes"
  fi

  printf '\n## Change Manifest\n\n'
  printf 'base: %s\n' "$diff_base"
  printf 'frozen_scope: %s\n' "${scope:-UNRESOLVED}"
  printf 'changed_path_count: %s\n' "$manifest_count"
  printf 'changed_paths:\n'
  if [ "$manifest_count" -eq 0 ]; then
    printf -- '- none\n'
  elif [ "$manifest_max_paths" -eq 0 ]; then
    printf -- '- omitted (inspect the scoped Git diff on demand)\n'
    printf 'changed_paths_omitted: %s (inspect the scoped Git diff on demand)\n' \
      "$manifest_count"
  else
    sed -n "1,${manifest_max_paths}p" "$manifest" | sed 's/^/- /'
    if [ "$manifest_count" -gt "$manifest_max_paths" ]; then
      printf 'changed_paths_omitted: %s (inspect the scoped Git diff on demand)\n' \
        "$((manifest_count - manifest_max_paths))"
    fi
  fi

  printf '\n## Role Boundary\n\n'
  if [ "$role" = "orchestrator" ]; then
    printf 'Use `loop/README.md`; open canonical files beyond this pack only when a finding, dependency, or risk requires it.\n'
  else
    printf 'Read `loop/agents/%s.md`; open canonical files beyond this pack only when a finding, dependency, or risk requires it.\n' "$role"
  fi
} >"$pack"

size="$(wc -c <"$pack" | tr -d ' ')"
if [ "$size" -gt "$max_bytes" ]; then
  printf 'context pack is %s bytes; budget is %s. Narrow the active contract or verifier.\n' "$size" "$max_bytes" >&2
  exit 2
fi

cat "$pack"
