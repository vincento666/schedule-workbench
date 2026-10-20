# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 7 (009 View Consistency Completion) under
  `specs/009-view-consistency-completion/spec.md` (accepted 2026-10-20, Direction 1 only). State:
  **CLOSED 2026-10-20 — Goal Gate SATISFIED, no item waived; acceptance item 4's reading confirmed
  by the human the same day.**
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
  F3. Two independent slice reviews flagged the reading as contestable, so it went to the human,
  who **confirmed the predicate's reading on 2026-10-20**. Item 4 is therefore MET — not a waiver,
  and not "provisional". If that reading is ever revisited, the alternative is a second waived item
  (slice 008's item 2 pattern) and the record must change with it.
- **Slice 010's direction is SETTLED (2026-10-20): make `weekStart` reachable.** The human saw two
  candidate directions side by side — this session's 010 re-entry review's *Direction 2* and a
  parallel session's larger *team-project-workbench PRD* — and picked Direction 2. The PRD
  (`docs/prd/2026-10-20-team-project-workbench-prd.md`) stays a **parallel, unaccepted proposal** and
  is explicitly out of 010's scope. The contract draft is at
  `specs/010-week-start-reachability/spec.md` (status: **proposed**), with two units: **010.1** the
  write path (core `setWeekStart` + `PATCH /api/workspace` accepting `weekStart` + the adapter method
  + `commitWeekStart`) and **010.2** a 周起始 field in the settings popover that already exists
  (`SettingsPopover`, 005.6) + the e2e pins, the axe scan and the new `workspace-settings` truth
  layer. Two facts that shaped the contract: all three write paths hardcode `weekStart: "monday"`
  (`web/app/api/state/route.ts:26`, `web/app/api/seed-fixtures/route.ts:77`, `src/cli/main.ts:50`),
  so the Sunday week start that 008.2 and 009 made correct is unreachable; and the settings popover
  renders only when its anchor is set, so it is **closed** in the captured view and the locked 002
  baseline does **not** move (a pin asserts the settings dialog is absent on load).
- **Until the human accepts the 010 contract: no verifier section, no OpenSpec change, no code, no
  schema change.** On acceptance: Contract Gate → the 010 section in `loop/VERIFIERS.md`, the
  evidence ledger `specs/010-week-start-reachability/tasks.md`, and the OpenSpec capability spec
  `openspec/specs/workspace-settings/spec.md`; then Builder → Checker → Reviewer per unit. The PRD
  §12 items (cross-view search/filter, virtualization, mobile agenda, DST/timezone) need PRD
  re-confirmation first — the PRD is a historical source and no longer exists on this machine.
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
- Next: the human accepts (or amends) the **slice 010 contract draft** —
  `specs/010-week-start-reachability/spec.md` (status: proposed). The direction is already settled
  (2026-10-20: make `weekStart` reachable). On acceptance the next action is the Contract Gate and
  then Builder → Checker → Reviewer per unit. **Until then: no 010 contract, no OpenSpec change, no
  code, no schema change.** The PRD §12 items (cross-view search/filter, virtualization, mobile
  agenda, DST/timezone) need PRD re-confirmation first — the PRD is a historical source and no longer
  exists on this machine.
- Process hazard on record (2026-10-20): **two sessions acted as Orchestrator on this worktree at
  once.** A parallel session ("调研项目管理产品并输出增量PRD") wrote `docs/prd/*` and rewrote
  `loop/CURRENT.md` + `loop/spec-flow.md`; a `git checkout`-style revert of those two files also
  discarded this session's uncommitted `CURRENT.md` edit, and the parallel session's own
  `loop/spec-flow.md` PRD-storage convention was lost with it. `loop/README.md` allows only one
  Orchestrator per worktree to write `CURRENT.md` / `STATE.md` / `VERIFIERS.md` / learning
  artifacts. This session's commits deliberately stage only its own paths; `docs/prd/*` and the
  parallel session's `spec-flow.md` convention are left for that thread to restore and commit.

Replace this checkpoint rather than appending a progress log.
