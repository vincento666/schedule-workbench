# 013.2 final mutation re-anchoring — 2026-12-15

The independent Reviewer blocked acceptance item 8 because the round-0 mutation logs for
`MC4`–`MC8` and `ME2`–`ME9` predated the final pin files, and `ME1` had no archived final-file log.
This directory re-runs fourteen mutations against the final pin files and keeps the raw output.

## Method

- Tree: a byte copy of the 013.2 candidate at
  `/tmp/schedule-workbench-0132-mutations-20261215`. Product and pin files were copied from the
  candidate; the main worktree's product files were never modified by these proof runs.
- Final pin files and their fixed md5s:
  - `tests/core/stage-wip-limit.test.ts` — `02c7463cdb5ac6a7f2116e5ff52af650`
  - `web/e2e/board-move.spec.ts` — `5d8335ef7d3abb6076a9ef539d47cd18`
- Only the named product-source file was changed for each run. The mutation restored the original
  bytes afterward; `md5-receipts.txt` records the before, mutated and after digests.
- Core mutations rebuilt `@schedule-workbench/core` before the test run, then ran
  `pnpm exec vitest run tests/core/stage-wip-limit.test.ts`. The source was restored and core was
  rebuilt again after each run.
- Browser mutations ran the whole `web/e2e/board-move.spec.ts` file with
  `pnpm --filter web exec playwright test e2e/board-move.spec.ts`. Port 3211 was free before and after
  every run; port 3210 was observe-only and never started, stopped or touched.
- No test file was edited. Each log is the raw command output; the exit code was 1 for every run.

## Result

All fourteen mutations fail at an assertion on the final pin files:

| ID | Product edit | Pin that fails |
|---|---|---|
| MC4 | stage schema loses its positivity rule | `stageSchema` optional positive-integer pin, 1 failed / 10 passed |
| MC5 | workspace reader keeps only id/title/colorToken | workspace-compatibility and stage-path pins, 8 failed / 3 passed |
| MC6 | clearing the limit becomes a no-op | set/clear pin, 1 failed / 10 passed |
| MC7 | manual-review clause shorted out for the AI actor | AI PENDING-proposal pin, 1 failed / 10 passed |
| MC8 | assignee referential rule becomes a bare type check | dangling-assignee pin, 1 failed / 10 passed |
| ME1 | move writes `assigneeId` and `timelineRank` beside `stageId` | move-writes-only-`stageId`, 1 failed / 9 passed |
| ME2 | pointer landing always returns the first column | pointer preview/drop pin, 4 failed / 6 passed |
| ME3 | `ArrowRight` maps to no direction | keyboard pin, 1 failed / 9 passed |
| ME4 | catch-all sends its own column id | catch-all-clear pin, 1 failed / 9 passed |
| ME5 | move stops pushing its undo snapshot | undo pin, 1 failed / 9 passed |
| ME6 | over-limit emphasis is inclusive | WIP boundary pin, 1 failed / 9 passed |
| ME7 | stage-id route stops refusing a non-positive limit | invalid-limit pin, 1 failed / 9 passed |
| ME8 | emptying the panel field stops clearing the limit | stage-surface pin, 1 failed / 9 passed |
| ME9 | board grows an ordering control of its own | no-ordering-mechanism pin, 1 failed / 9 passed |

`MC1`–`MC3` were already re-run on the final pin files in `../0132-repair1/` (their logs are
`mutation-MC1-addStage-writes-no-path-final.txt` and the MB/MC2/MC3 final logs); the earlier round-0
logs remain the historical round-0 captures. The Reviewer's missing `ME1` final log is
`mutation-ME1-final.txt` here.

## Files

- `run-final-mutations.py` — the driver and the exact one-target edit definitions used for each
  mutation (it writes only the scratch copy).
- `mutation-<id>-final.txt` — raw command output for each run.
- `md5-receipts.txt` — one row per mutation: kind, file, before/mutated/after md5, exit code, edit.

This directory does not by itself change the acceptance verdict; the Checker and Reviewer must
re-check these logs and the final tree.
