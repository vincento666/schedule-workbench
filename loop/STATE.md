# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 7 (009 View Consistency Completion) under
  `specs/009-view-consistency-completion/spec.md` (accepted 2026-10-20, Direction 1 only). State:
  **CLOSED 2026-10-20 — Goal Gate SATISFIED, with item 4 PROVISIONAL pending the human's
  confirmation; no item waived.**
- Delivered (commits on `main`, nothing pushed — the repo has no remote): 009.1 (`c859012`, Reviewer
  corrections `988a901`) — the matrix's 28-day range follows the workspace's `weekStart`, and the
  `"monday" | "sunday"` union now has exactly ONE declaration (`web/app/lib/week-start.ts`); 009.2
  (`b404f44`, Checker corrections `56d1c46`) — the rollover panel renders a span's range with the
  table view's existing `formatDateRangeZh` instead of its start date alone. The OpenSpec
  capability-truth layer carries both changes (archived `2026-10-20-matrix-week-start` and
  `2026-10-20-rollover-span-range`).
- Evidence: `specs/009-view-consistency-completion/tasks.md` — the 009.0 acceptance row, the 009.1
  delivery + Checker + Reviewer rows, the 009.2 delivery + Checker rows, the slice-level Reviewer
  trust audit, and the Goal Gate row.
- Slice gate re-run 2026-10-20 (post-correction): root vitest 209/209, typecheck ×3 exit 0,
  playwright 276/276 (2.9m), `build:gate` OK, `openspec validate --specs` 3 passed, working tree
  identical to the pre-gate baseline, `web/next-env.d.ts`/`tsconfig.json` clean. 3210 dev server
  (PID 53795) and `.local-data/default-workspace` untouched; 3211 free afterwards.
- Slice-level Reviewer trust audit 2026-10-20: verdict **PASS**, risk low, `Goal trust: PASS`,
  review mode unified (the three lenses ran sequentially in one Reviewer — independent lenses were
  not available). **No code defect in either unit.** Its three record defects (an overstated
  consistency-pin coverage claim surviving in three copies, a stale targeted-run count, and a
  missing pointer to the commit carrying 009.1's Checker code fixes) are corrected.
- One reading is on the record rather than assumed: acceptance item 4's literal wording is broader
  than what was delivered. It is judged under the predicate's own scoping — the matrix pins that
  discriminate the week start (column order / count) do have sunday counterparts; the eight
  pre-existing matrix pins are layout/styling pins, week-start-agnostic by construction (each
  anchors on a date inside the window under both starts; none asserts a column position) and never
  duplicated. **The criterion was not narrowed and the contract was not re-written to make it pass.**
  The contract is internally inconsistent on this point and both texts are cited in the ledger:
  `spec.md:137-139` scopes the clause to "the discriminating dimension (column order / column
  count)", while `spec.md:61-62` says "the existing matrix pins … gain sunday counterparts" — the
  literal reading; the narrower twin at `spec.md:167-169` was already corrected by 009.1's Reviewer
  F3. Two independent slice reviews flagged the reading as contestable, so item 4's verdict is
  PROVISIONAL pending the human's explicit confirmation. If the human takes the literal reading, it
  becomes a second waived item and the record changes.
- Not verified by anyone: the historical RED→GREEN order of either unit (no intermediate commit —
  the same gap both units' Checkers recorded, and the failure strings are authentic but the sequence
  is not derivable from the tree); human UAT of the rollover label (the contract's item 8 makes it a
  separate, non-required leg — no `uat.md` exists, which is consistent with "not required", not
  with "done").
- Open, deliberately: the `nested-interactive` a11y finding — suspended by human decision on
  2026-10-20; 008 closed as an accessibility half-delivery, so that predicate item is WAIVED, not met.
  It is 008's item, not 009's.
- Open, deliberately (recorded by 009.2's Checker; all three are outside 009.2's subject, which is
  one label): truth-layer scenarios with correct behavior but no pin — "An outside click does not
  dismiss the dialog", "改期明天 … a spanning item's end moving with it" (007.4 pinned only 改期今天 /
  收回收件箱 on a span), and the corrected "标记完成 preserves the dates" scenario (the 005.5 pin
  asserts `status` only).
- Carried-forward open points (unchanged from 007): the FilePanel inspector rail could intercept
  view-switcher clicks (never reproduced at 1280×800 — the 009 contract records it as an observation,
  explicitly NOT as a unit). The 007 point "the rollover panel shows a spanning overdue item's start
  date rather than its range" is **closed** by 009.2.
- Deferred engineering candidates (unchanged; all four were explicitly excluded from 009's contract,
  with reasons): `timeline-layout.ts` module split, `applyMove` options-object refactor,
  `TimelineBar`/`TimelineSpanBar` markup dedup, `plainDate`/`date` naming alignment, plus the 006
  carry-over list. The duplicated `"monday" | "sunday"` unions are no longer on this list — 009.1
  collapsed them into one declaration.
- Process notes: fingerprints are handoff-carried and are not written into the evidence file — the
  Checker's independent recomputation disagreed with the Builder's, so a recorded fingerprint is not
  evidence; and `cmd | tail && echo OK` takes tail's exit code — gate commands get an explicit
  `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`.
- Next: the **Product Re-entry Review for the next slice** — code execution stops, candidates are
  gathered from the 007/008/009 delivery evidence, the deferred engineering list, the carried-forward
  open points and the PRD §12 items, and a human selects a direction before any canonical spec,
  contract or code write. The PRD §12 items (cross-view search/filter, virtualization, mobile agenda,
  DST/timezone) need PRD re-confirmation first — the PRD is a historical source and no longer exists
  on this machine.

Replace this checkpoint rather than appending a progress log.
