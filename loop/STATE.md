# Loop Recovery Snapshot

## Current Checkpoint

- Objective/contract: Slice 8 (010 Week Start Reachability) under
  `specs/010-week-start-reachability/spec.md` — **accepted by the human on 2026-10-21, as drafted**.
  State: **OPEN, execution authority STARTED, unit 010.1 not yet built.** No Goal Gate verdict is
  claimed for 010.
- Direction, settled by the human on 2026-10-20: **make `weekStart` reachable.** The human saw two
  candidates side by side — this session's 010 re-entry review's Direction 2 and a parallel session's
  larger team-project-workbench PRD — picked Direction 2, and **rolled the parallel session back on
  2026-10-21**. The team-workbench proposal is out of scope; its leftover `docs/prd/` files remain
  **untracked** and untouched by this slice.
- The two units: **010.1** the write path (core `setWeekStart` mirroring `setDailyCapacityMinutes` at
  `packages/core/src/application/schedule-service.ts:448`; `PATCH /api/workspace` accepting
  `weekStart`; an adapter method mirroring `updateDailyCapacity` at
  `web/app/adapters/http-adapter.ts:211`; `commitWeekStart` mirroring `commitDailyCapacity` at
  `web/app/prototype/workspace.tsx:349`, including the "settings are not undoable" semantics) and
  **010.2** a 周起始 field in the settings popover that **already exists** (`SettingsPopover`, 005.6 —
  it carries 每日容量 today), as a native `<select>`, with the e2e pins, the axe scan, the
  "settings dialog absent on load" pin, and the `workspace-settings` change proposal archived.
- Two facts that shaped the contract: all three write paths hardcode `weekStart: "monday"`
  (`web/app/api/state/route.ts:26`, `web/app/api/seed-fixtures/route.ts:77`, `src/cli/main.ts:50`),
  so the Sunday week start that 008.2 and 009 made correct is unreachable; and the settings popover
  renders only when its anchor is set, so it is **closed** in the captured view and the locked 002
  baseline does **not** move.
- Contract Gate deliverables landed at acceptance: this contract, the 010 section in
  `loop/VERIFIERS.md`, the evidence ledger `specs/010-week-start-reachability/tasks.md`, and the
  OpenSpec capability spec `openspec/specs/workspace-settings/spec.md` (current truth, naming the
  open gap it closes).
- Delivered so far on `main` (nothing pushed — the repo has no remote): slice 009 is complete and
  closed — 009.1 (`c859012`, Reviewer corrections `988a901`) and 009.2 (`b404f44`, Checker
  corrections `56d1c46`), plus the close-out (`e844806`, `0adb6f9`) and this slice's contract draft
  (`9b13264`). The OpenSpec capability-truth layer carries 009's two changes (archived
  `2026-10-20-matrix-week-start` and `2026-10-20-rollover-span-range`).
- Slice 009's gate re-run 2026-10-20 (post-correction): root vitest 209/209, typecheck ×3 exit 0,
  playwright 276/276 (2.9m), `build:gate` OK, `openspec validate --specs` 3 passed, working tree
  identical to the pre-gate baseline, `web/next-env.d.ts`/`tsconfig.json` clean. 3210 dev server
  (PID 53795) and `.local-data/default-workspace` untouched; 3211 free afterwards. (Still true on
  2026-10-21: 3210 is PID 53795, 3211 free.)
- Slice 009's closing record, for provenance: the slice-level Reviewer trust audit was **PASS**
  (`Goal trust: PASS`, risk low, no code defect; three record defects corrected), and acceptance item
  4's reading was **confirmed by the human on 2026-10-20** — the criterion was NOT narrowed and the
  contract was NOT re-written to make it pass. 009 closed SATISFIED with **no item waived**. Slice
  008 closed SATISFIED with ONE ITEM WAIVED BY THE HUMAN (the `nested-interactive` a11y entry stays
  OPEN, so that predicate item is WAIVED, not met — it is 008's item, not 009's).
- Not verified by anyone: the historical RED→GREEN order of 009's units (no intermediate commit — the
  failure strings are authentic, the sequence is not derivable from the tree); human UAT of the
  rollover label (009's contract item 8 made it a separate, non-required leg — no `uat.md` exists,
  which is consistent with "not required", not with "done").
- Open, deliberately (recorded by 009.2's Checker; all three are outside 009.2's subject, which is
  one label): truth-layer scenarios with correct behavior but no pin — "An outside click does not
  dismiss the dialog", "改期明天 … a spanning item's end moving with it" (007.4 pinned only 改期今天 /
  收回收件箱 on a span), and the corrected "标记完成 preserves the dates" scenario (the 005.5 pin
  asserts `status` only). Also recorded, not pinned: the truth layer's "a settings change is not
  undoable" scenario — true by construction (`commitDailyCapacity` does not call `pushUndo`), but the
  005.6 e2e does not cover it.
- Carried-forward open points (unchanged from 007): the FilePanel inspector rail could intercept
  view-switcher clicks (never reproduced at 1280×800 — the 009 contract records it as an observation,
  explicitly NOT as a unit). The 007 point "the rollover panel shows a spanning overdue item's start
  date rather than its range" is **closed** by 009.2.
- Deferred engineering candidates (unchanged; all four were explicitly excluded from 009's contract,
  with reasons): `timeline-layout.ts` module split, `applyMove` options-object refactor,
  `TimelineBar`/`TimelineSpanBar` markup dedup, `plainDate`/`date` naming alignment, plus the 006
  carry-over list. The duplicated `"monday" | "sunday"` unions are no longer on this list — 009.1
  collapsed them into one declaration. 010's contract adds its own Deferred table (8 items, each
  with a reason) on top.
- Process notes: fingerprints are handoff-carried and are not written into the evidence file — the
  Checker's independent recomputation disagreed with the Builder's, so a recorded fingerprint is not
  evidence; and `cmd | tail && echo OK` takes tail's exit code — gate commands get an explicit
  `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`.
- Process hazard on record (2026-10-20): **two sessions acted as Orchestrator on this worktree at
  once.** A parallel session ("调研项目管理产品并输出增量PRD") wrote `docs/prd/*` and rewrote
  `loop/CURRENT.md` + `loop/spec-flow.md`; a `git checkout`-style revert of those two files also
  discarded this session's uncommitted `CURRENT.md` edit, and the parallel session's own
  `loop/spec-flow.md` PRD-storage convention was lost with it. `loop/README.md` allows only one
  Orchestrator per worktree to write `CURRENT.md` / `STATE.md` / `VERIFIERS.md` / learning
  artifacts. The human rolled that session back on 2026-10-21; the `docs/prd/` files were left on
  disk untracked and are NOT committed by this slice.
- Next: **build 010.1** — the write path, with the contract's RED/TDD plan (RED: the API answers 400
  today → an assertion-level red; GREEN: the core setter, the route branch, the adapter method and
  `commitWeekStart`; mutation proof: a PATCH that does not persist turns the pin red, and an invalid
  value must 400 and write nothing). Builder preflights and invokes the `tdd` skill, quotes the RED,
  then implements minimum GREEN. Independent Checker proves acceptance; Reviewer audits the claim.

Replace this checkpoint rather than appending a progress log.
