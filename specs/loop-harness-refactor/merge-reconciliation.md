# Merge reconciliation — the loop-harness refactor re-based on unit 013.1

Date: 2026-12-13. Branch: `hygiene/loop-compound-refactor` (base `4ea11d1`). The main worktree
`/Users/vincento/work/develop/schedule-workbench` carries unit 013.1's records as UNCOMMITTED changes on
the same base; this file records how this branch's five records were rebuilt from theirs, where the rules
forced text out, and what a three-way merge of the two lines actually does.

The tree this was measured on is the branch worktree `/Users/vincento/work/develop/schedule-workbench-loop-refactor`
with the reconciled records and the checker `loop/check-loop.py` as it stood at 2026-12-13 19:0x CST.

## 1. Per file: what was taken from their version, and what the rules forced out

| File | Taken from their version (verbatim) | Forced out by the rules | Where the forced-out text went |
|---|---|---|---|
| `loop/CURRENT.md` | every field: `contract`, `contract_anchor`, `current_unit`, `state`, `status`, `verifier`, `verifier_anchor`, `web_runtime_baseline`, `max_attempts`, `ttl_or_deadline`, `budget_policy`, `on_exhaustion`, `review_context`, `branch`, `base`, `merge_target`, `frozen_scope` (1414 B), `evidence_location`, `goal_gate` (1170 B) and `next` (minus its trailing ` No push, no deploy.`, 1194 B) | `success_predicate` (2036 B vs the 600 B budget), the two column-0 comment blocks (1142 B vs the 600 B budget) and the last 20 B of `next` (measured with the checker's own `measure_field`: their `next` is 1214 B, this branch's is 1194 B) | `loop/CURRENT-HISTORY.md`, new section "the text the budgets forced out (verbatim)" — the two comment blocks, the `success_predicate` line and the `next` line, byte for byte |
| `loop/STATE.md` | the 013.1 facts: the objective and the questionnaire round, the human's three Contract Gate rulings and the three post-acceptance rulings, the Checker/Reviewer chain and the incremental review's BLOCK, the 002-PNG and waiver disclosures, the environment discipline, the evidence location and the next bounded action | the file measured 8192 B against the 3000 B cap | `loop/CURRENT-HISTORY.md`, new section "`loop/STATE.md` at the main line's unit 013.1 (verbatim)" — their snapshot in full |
| `loop/VERIFIERS.md` | their `## 013-board-view` section (the anchor, verbatim) and their `## product-reentry` section (verbatim); the branch's `## Global gates` section is kept as the third allowed section | eleven closed sections (010, verification-hygiene, 011, 012, 009, 008, 007, 006, 005, 004 and `Closed-Loop Command Candidates`) — only `Global gates`, the anchor and `product-reentry` may exist; the `Closed-Loop Command Candidates` rows also carry `rtk` as their first token, which the rules forbid | `loop/VERIFIERS-ARCHIVE.md` — the ten closed sections were already archived verbatim by the refactor; the `## 012-team-dimension-model` section (43 lines) was ADDED verbatim, because the anchor moved from 012 to 013 |
| `loop/LESSONS.md` | their inbox prose (the paragraph about digestion into `AGENTS.md` and the deletion rule), their Active Lessons content (23 blocks → the refactor's 12, per the human's DECIDED-1 prune) and their deletion of the 012.1 fingerprint entry | 23 Active blocks and 23756 B against the caps of 12 blocks / 22000 B; no `### Active index` table; no `### L-NNN` inbox entry; no `### Rules ↔ executors` table | the retired blocks are in `loop/LESSONS-ARCHIVE.md` under their `### <lesson>` headings with their rows in `loop/LESSONS-RETIRED.md`; the pre-refactor inbox and Active Lessons introductions are archived verbatim in the same file |
| `loop/LESSONS-ARCHIVE.md` | their `## 2026-12-13 — unit 013.1's Compound Gate` section, appended verbatim | nothing — their section is kept whole | — |

### L-001

`L-001` (the mid-gate fingerprint) does **not** survive as an inbox entry. Their line digested it into the
root `AGENTS.md` and DELETED it on 2026-12-13, and their own archive section records where it went; this
branch's inbox therefore carries `L-002` and `L-003` only. The original text is preserved verbatim in
`loop/LESSONS-ARCHIVE.md`'s pre-refactor Candidate Inbox section, and the change is recorded in that file's
new section "2026-12-13 — the reconciliation with the main line".

## 2. The gate

```
$ cd /Users/vincento/work/develop/schedule-workbench-loop-refactor
$ python3 loop/check-loop.py --today 2026-12-12
loop/CURRENT.md: contract: path does not exist under the root: specs/013-board-view/spec.md
loop/CURRENT.md: evidence_location: path does not exist under the root: specs/013-board-view/tasks.md
exit 1
```

Those two are the only violations, and they are not record defects: `specs/013-board-view/` is the main
line's own (uncommitted) unit directory and does not exist in this branch worktree. They exist in the main
worktree and in the merged tree, and the gate is green there:

```
$ cd /tmp/merge-sim && python3 loop/check-loop.py --today 2026-12-12
loop check passed: active 12/12 blocks (21954 B / 22000, oldest last-seen 51 days), inbox 2/15,
rules 16/20 (10 enforced), retired lessons 5, retired rules 0, todo 25/25
exit 0
```

## 3. The three-way merge simulation

Built in a temporary clone outside both worktrees (`/tmp/merge-sim`), so neither worktree was touched:

```
git clone /Users/vincento/work/develop/schedule-workbench /tmp/merge-sim
cd /tmp/merge-sim && git checkout -b their-line 4ea11d1
# their line = the main worktree's five current records + their specs/013-board-view/
git commit -m "their line: unit 013.1's records"
git checkout -b hygiene/loop-compound-refactor origin/hygiene/loop-compound-refactor
# this branch = the reconciled records + the archives + the checker
git commit -m "the loop-harness refactor's records, re-based on the main line's unit 013.1"
git merge their-line
```

**The plain merge CONFLICTS** on the five record files — 7 hunks in total:

| Conflicting path | Hunks | Why |
|---|---|---|
| `loop/CURRENT.md` | 2 | the comment block + `success_predicate` (the budgets force both out) and the `next` line |
| `loop/LESSONS-ARCHIVE.md` | 2 | both sides append at the end of the base file; git's line alignment pairs this branch's sections with their 2026-12-13 section |
| `loop/LESSONS.md` | 1 | the inbox template was replaced by the refactor's structured one — their line kept the old template, which would document fields the entries no longer use |
| `loop/STATE.md` | 1 | the file is a rewrite on both sides (theirs 8192 B, the refactor's ≤ 3000 B) |
| `loop/VERIFIERS.md` | 1 | the eleven closed sections the rules force out — their line kept all of them |

This is not an accident of the wording. Git's three-way merge can only reconcile two edits when they touch
different lines: their line rewrote exactly the regions the rules force this branch to change, so the two
sides' diffs overlap on every one of those lines. The rule-forced cuts cannot be made without touching a
line their line rewrote. (Verified empirically: a conflict-free merge is reachable only when the two sides'
edits are on disjoint lines — e.g. the whole Active Lessons prune, which their line did not touch, merges
without a hunk.)

**The merge lands cleanly** with the reconciled side winning the rule-forced hunks, and nothing of their
line is lost (their 013.1 section, their archive entry and their inbox prose are all in the reconciled
files):

```
$ git merge -X ours their-line
Auto-merging loop/CURRENT.md
...
Merge made by the 'ort' strategy.
exit 0
$ python3 loop/check-loop.py --today 2026-12-12
loop check passed: active 12/12 blocks (21954 B / 22000, ...), inbox 2/15, rules 16/20 (10 enforced),
retired lessons 5, retired rules 0, todo 25/25
exit 0
```

The same result is reached by hand — `git checkout --ours` on the five conflicted paths and committing —
which is the equivalent of `-X ours` here, because every conflicted hunk is a hunk where this branch's
version already carries their content.

## 4. Left for a human decision

1. **How to land the branch.** The five records cannot be merged without resolving the hunks above; the
   reconciliation makes the resolution mechanical (take the refactor's side, whose files contain their
   content), but the human may prefer to land the refactor's records first and re-apply the 013.1 records
   on top of it.
2. **The 013 section duplicates the global rows.** Their `## 013-board-view` section repeats the Global
   gates table verbatim (the refactor's design says a unit's section adds only what is specific to it).
   Their lines were kept verbatim, so the merged file carries the duplication; pruning it is a separate,
   human-visible edit to their section.
3. **Their archive entry measures a tree this branch has changed.** Their 2026-12-13 entry says the Active
   Lessons section "measures 23756 B against the 24000 B cap on this tree, so it was NOT extended and no
   prune was performed". That was true on the main line's tree; the merged tree carries the DECIDED-1 prune
   (12 blocks / 21954 B). Their text is kept as written and the reconciliation note in the same file points
   at the difference.
4. **The branch worktree's gate is not green on its own** (the two missing `specs/013-board-view/` paths).
   Copying the main line's unit directory into the branch worktree, or landing the branch, clears it.
   Copying it here was not done: `specs/013-board-view/` is the main line's file, not this branch's.
