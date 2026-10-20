# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 7 (009 View Consistency Completion) under
  `specs/009-view-consistency-completion/spec.md` (accepted 2026-10-20, Direction 1 only). State:
  **both units are built, Checker-verified and committed; the slice-level Reviewer trust audit has
  NOT run yet, so no Goal Gate verdict is claimed.**
- Delivered (commits on `main`, nothing pushed — the repo has no remote): 009.1 (`c859012`, Reviewer
  corrections `988a901`) — the matrix's 28-day range follows the workspace's `weekStart`, and the
  `"monday" | "sunday"` union now has exactly ONE declaration (`web/app/lib/week-start.ts`); 009.2
  (`b404f44`, Checker corrections in the current commit) — the rollover panel renders a span's range
  with the table view's existing `formatDateRangeZh` instead of its start date alone. The OpenSpec
  capability-truth layer carries both changes (archived `2026-10-20-matrix-week-start` and
  `2026-10-20-rollover-span-range`).
- Evidence: `specs/009-view-consistency-completion/tasks.md` — the 009.0 acceptance row, the 009.1
  delivery + Checker + Reviewer rows, and the 009.2 delivery + Checker rows.
- Slice gate re-run 2026-10-20 (post-correction): root vitest 209/209, typecheck ×3 exit 0,
  playwright 276/276 (2.9m), `build:gate` OK, `openspec validate --specs` 3 passed, working tree
  identical to the pre-gate baseline, `web/next-env.d.ts`/`tsconfig.json` clean. 3210 dev server
  (PID 53795) and `.local-data/default-workspace` untouched; 3211 free afterwards.
- Not verified by anyone: the historical RED→GREEN order of either unit (no intermediate commit
  exists — the same gap both units' Checkers recorded), and human UAT (the contract's item 8 makes
  a separate UAT leg unnecessary).
- Open, deliberately: the `nested-interactive` a11y finding — suspended by human decision on
  2026-10-20; 008 closed as an accessibility half-delivery, so that predicate item is WAIVED, not met.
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
- Next: the **slice-level Reviewer trust audit for 009** — audit the records of 009.0, 009.1 and
  009.2 against the tree and say whether the evidence is trustworthy; then the Compound Gate (scan
  the Builder/Checker/Reviewer outputs for reusable signal), then the Goal Gate, then the close-out
  record. After that, the Product Re-entry Review for the next slice. The PRD §12 items that were
  never picked up (cross-view search/filter, virtualization, mobile agenda, DST/timezone) need PRD
  re-confirmation first — the PRD is a historical source and no longer exists on this machine.

Replace this checkpoint rather than appending a progress log.
