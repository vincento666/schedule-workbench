# loop-slim — the harness's read and write surface, capped

Date: 2026-12-14. Branch `hygiene/loop-slim`, base `74ca332`. Status: ACCEPTED 2026-12-14.

## The human's rulings (2026-12-14)

1. **Medium tier.** Cap every document's size, simplify the process, delete `loop/STATE.md`, cap the
   verifier file, and drop the "every enforced rule must carry a red proof" requirement — while keeping
   `loop/check-loop.py`'s existing checks.
2. **A DECIDED-1 prune of Active Lessons is authorized** (non-core AND last seen more than 90 days
   before 2026-12-14). Measured on this tree: ZERO of the 12 Active lessons qualify (all are
   `judgment`, oldest `Last seen` 2026-10-22), so the caps stay at 12 blocks / 22,000 B and nothing is
   pruned — the same finding the main line recorded on 2026-12-14.
3. Nothing is deleted: every removed line goes verbatim into an archive file, which is not in the read
   surface.

## IN

`AGENTS.md`, `loop/README.md`, `loop/FLOW.md` (new), `loop/agents/*.md`, `loop/CURRENT.md`,
`loop/STATE.md` (deleted), `loop/VERIFIERS.md`, `loop/TODO.md`, `loop/context-pack.sh`,
`loop/check-loop.py`, and the archives `loop/RATIONALE.md`, `loop/CURRENT-HISTORY.md`,
`loop/VERIFIERS-ARCHIVE.md`, `loop/TODO-ARCHIVE.md` (append only), plus `specs/loop-slim/` (new).

## NOT IN

Any product source, test, e2e spec, `openspec/`, any other `specs/<id>/`, `loop/hooks/*`, and any push,
merge or deploy. The pre-slim unit's `specs/loop-harness-refactor/` records stay where they are: live
records cite their paths, and they are outside the read surface, so they cost no tokens.

## Measured caps (the checker's `DOC_BYTE_BUDGETS`)

| Document | Cap | Why this number |
|---|---|---|
| `AGENTS.md` | 4,500 B | 4,000 was proposed; the file holds 28 in-force rules and 4,000 is unreachable without dropping one |
| `loop/README.md` | 2,500 B / 40 lines | reached: an index; the flow rules moved to `loop/FLOW.md` |
| `loop/FLOW.md` | 12,000 B | new; the rules of each gate step, read when a gate runs |
| `loop/CURRENT.md` | 3,000 B | reached; the fields' own caps are 800/800/800/300 |
| `loop/VERIFIERS.md` | 4,000 B | 1,500 was proposed; its two tables are reserved human items that stay as written |
| `loop/TODO.md` | 6,000 B / 20 rows / 300 chars per cell | reached |
| `loop/context-pack.sh` | 9,000 B | headroom; the script is the pack plus the unchanged fingerprint algorithm |
| `loop/agents/{builder,checker,reviewer}.md` | 1,700 / 1,500 / 2,700 B | 1,000 each was proposed; a role contract is read only when that role runs, so its size is not a per-step cost and the audit dimensions stay intact |

## Objective acceptance

1. `python3 loop/check-loop.py --today 2026-12-14` exits 0 on this branch.
2. Every cap in `DOC_BYTE_BUDGETS` holds, and `loop/README.md` has ≤ 40 lines.
3. `loop/context-pack.sh --role <role>` prints ≤ 2,000 B for all four roles, and its
   `diff_fingerprint` is byte-identical to the pre-slim script's on the same tree.
4. `loop/hooks/test-hooks.sh` prints `PASS loop hook and context-pack smoke tests`.
5. Every NEW check has a red proof in `specs/loop-slim/red-proofs.py`, and the two REMOVED checks (the
   `loop/STATE.md` checks, the red-proof-per-enforced-rule requirement) have a recorded control.
6. No rule is lost: every line removed from a read-surface file is verbatim in an archive file.
7. One narrow Reviewer pass over the changed lines; its verdict is recorded in `specs/loop-slim/tasks.md`.
