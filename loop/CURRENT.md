# Current Loop

project: schedule-workbench
mode: Open Loop
shape: Goal
readiness_level: L1
contract: specs/010-week-start-reachability/spec.md (PROPOSED — awaiting human acceptance)
contract_anchor: (none yet — the contract is drafted, not accepted)
current_unit: none (009 closed; 010 not started)
state: CONTRACT_DRAFT_PENDING_ACCEPTANCE
verifier: loop/VERIFIERS.md
verifier_anchor: 009-view-consistency-completion (last closed slice; 010's verifier section is added at the Contract Gate)
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: no product surface added. (1) With `weekStart: "sunday"` the matrix's 28-day
  range starts on Sunday and runs Sunday→Saturday four times; with `"monday"` it starts on Monday
  and is byte-identical to today's range, so the locked 002 baseline does not move. (2) The
  `"monday" | "sunday"` union is written in ONE place in the web app, with no behavior change.
  (3) The matrix pins exist for `monday` AND gain `sunday` counterparts, anchored on the
  discriminating dimension (column order / count), never on a date alone. (4) A spanning overdue
  item shows its range in the rollover panel, a single-day item still shows one date, and the four
  dispositions and the dismissal behaviour are unchanged. (5) zh-CN for any new chrome (009
  introduces none). (6) Slices 0–6 regression green; root vitest + 3 typechecks + full playwright +
  `.next-gate` build pass, with a final empty `git status --porcelain` and `web/next-env.d.ts`
  still importing `./.next/dev`.
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 7 (009) only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 8e4c7d1
merge_target: main
frozen_scope: **current (Open Loop, 010 contract drafted but NOT accepted): no product-surface change,
  no schema change, no code change of any kind until the human accepts
  `specs/010-week-start-reachability/spec.md`.** That contract's own scope, once accepted: one core
  setter + one route field + one adapter method + one field in the existing settings popover; no
  schema change, no new dependency, no new view, no general settings panel, no change to the 002
  baseline PNGs, and nothing from the team-project-workbench PRD (`docs/prd/`). Historical — slice 009
  (closed 2026-10-20) scope: per accepted scope; no new product surface; no cross-view search/filter, no
  virtualization, no mobile agenda, no DST/timezone work (Direction 2, needs PRD re-confirmation);
  no `weekStart` settings UI and no write path for `weekStart`; no schema change to
  `weekStart`/`defaultTimeZone`; no change to the matrix's 28-day window length; no rewrite of the
  day-of-week based weekend styling; no 002 baseline PNG content change; no pure-refactor debt
  items (module split, `applyMove` refactor, bar-markup dedup, `plainDate`/`date` naming) — these
  are deferred with reasons in the contract; no `nested-interactive` fix (suspended by human
  decision); no historical backfill of slices 001–007 into OpenSpec; no mobile/AI/sync/deploy/push.
evidence_location: specs/009-view-consistency-completion/tasks.md
goal_gate: slice 009 — **SATISFIED 2026-10-20; slice CLOSED.** Both units (009.1, 009.2) are
  built, Checker-verified and committed; the slice-level Reviewer trust audit is **PASS** with
  `Goal trust: PASS` (risk low), and all three of its record defects are corrected. Every
  Objective Acceptance item is MET and **no item was waived** (unlike slice 008). Item 4's reading
  is on the record and was **confirmed by the human on 2026-10-20**: acceptance item 4's literal
  wording is broader than what was delivered, and it is judged under the predicate's own scoping
  (the matrix pins that discriminate the week start — column order / count — do have sunday
  counterparts; the eight pre-existing matrix pins are layout/styling pins, week-start-agnostic by
  construction and never duplicated). **The criterion was NOT narrowed and the contract was NOT
  re-written to make it pass** — the ambiguity went to the human, who chose the predicate's
  reading. The contract is internally inconsistent on that point and both texts are cited in the
  ledger (`spec.md:137-139` scopes the clause to the discriminating dimension; `spec.md:61-62` says
  "the existing matrix pins … gain sunday counterparts" — the literal reading). Evidence:
  specs/009-view-consistency-completion/tasks.md (the slice Reviewer row and the Goal Gate row).
  Slice 008's outcome, for provenance only: SATISFIED with ONE ITEM WAIVED BY THE HUMAN — the
  `nested-interactive` a11y entry STAYS OPEN by human decision, so that predicate item is WAIVED,
  not met.
next: **The next action is a human acceptance of the slice 010 contract draft**
  (`specs/010-week-start-reachability/spec.md`, status: proposed). The human picked the direction on
  2026-10-20 — **Direction 2: make `weekStart` reachable** — after the 010 re-entry review
  (`.omx/drafts/2026-10-20-slice-010-product-reentry.md`) surfaced it and a parallel thread had
  drafted a competing, larger proposal. **The team-project-workbench PRD
  (`docs/prd/2026-10-20-team-project-workbench-prd.md`) is a parallel, UNACCEPTED proposal and is
  explicitly out of 010's scope; 010 must not touch `docs/prd/`.**
  The contract has two units: **010.1** the write path (core `setWeekStart` + `PATCH /api/workspace`
  accepting `weekStart` + the adapter method + `commitWeekStart`, mirroring
  `setDailyCapacityMinutes` / `updateDailyCapacity` / `commitDailyCapacity`) and **010.2** a
  周起始 field in the settings popover that ALREADY EXISTS (`SettingsPopover`, 005.6 — it carries
  每日容量 today), plus the e2e pins, the axe scan, and the new `workspace-settings` truth layer.
  Two facts worth keeping in view: the settings popover renders only when its anchor is set, so it is
  **closed** in the captured view and the locked 002 baseline does **not** move (a pin asserts the
  settings dialog is absent on load); and the setting is a workspace setting, so a change is **not**
  undoable.
  **Until the human accepts the contract: no verifier section, no OpenSpec change, no code, no schema
  change.** On acceptance the next action becomes the Contract Gate (the 010 section in
  `loop/VERIFIERS.md`, the evidence ledger, and the OpenSpec capability spec
  `openspec/specs/workspace-settings/spec.md`), then Builder → Checker → Reviewer per unit.

A pin is only a pin if it stays true after the calendar moves. 008.4's first draft passed today and went
red in January 2027 because its dates were computed from "last day of month + 1" instead of read out of
the grid that actually rendered; derive dates from the surface under test, or freeze the clock in the
test, and prove the time-dependence with a frozen-clock run rather than reasoning about it. Related: a
red that comes from a compile error is not evidence — check what actually failed.

Two standing constraints learned in 008.1 that carry into every later unit: a gate that leaves
tracked files modified has failed even when every test passes; and unit tests asserting "if called,
it works" are not a substitute for a gate-level assertion that it is called at all.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.
