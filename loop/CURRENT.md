# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/009-view-consistency-completion/spec.md
contract_anchor: Accepted Scope
current_unit: 009.1
state: UNIT_IN_PROGRESS
verifier: loop/VERIFIERS.md
verifier_anchor: 009-view-consistency-completion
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
frozen_scope: per accepted scope; no new product surface; no cross-view search/filter, no
  virtualization, no mobile agenda, no DST/timezone work (Direction 2, needs PRD re-confirmation);
  no `weekStart` settings UI and no write path for `weekStart`; no schema change to
  `weekStart`/`defaultTimeZone`; no change to the matrix's 28-day window length; no rewrite of the
  day-of-week based weekend styling; no 002 baseline PNG content change; no pure-refactor debt
  items (module split, `applyMove` refactor, bar-markup dedup, `plainDate`/`date` naming) — these
  are deferred with reasons in the contract; no `nested-interactive` fix (suspended by human
  decision); no historical backfill of slices 001–007 into OpenSpec; no mobile/AI/sync/deploy/push.
evidence_location: specs/009-view-consistency-completion/tasks.md
goal_gate: SATISFIED with ONE ITEM WAIVED BY THE HUMAN (2026-10-20) — all four units built,
  Checker-verified and committed; the Reviewer trust audit is TRUSTWORTHY WITH CORRECTIONS with all
  nine record defects corrected. The human decided: (a) the `nested-interactive` a11y entry STAYS
  OPEN — 008 closes as an accessibility half-delivery, and the measured `role` override stays
  un-landed with its cost on record; (b) the matrix's Monday-anchored four-week range is NOT accepted
  as out of scope — it is a candidate for the next slice. So Goal predicate item 2 is WAIVED, not met;
  every other item is met. Evidence: specs/008-consistency-and-integrity/tasks.md.
next: **Slice 009 is OPEN and accepted** (`8e4c7d1` + the acceptance commit). Unit order:
  **009.1** then **009.2**. 009.1 — the matrix's 28-day range starts on the workspace's
  week-start day instead of a hardcoded Monday, and the `"monday" | "sunday"` union moves to
  `web/app/lib/week-start.ts` instead of four places; the weekend styling is day-of-week based and
  must NOT move, and the Monday result must be byte-identical so the locked 002 baseline does not
  shift. 009.2 — the rollover panel shows a span's range (the table view's existing
  `formatDateRangeZh`) instead of its start date alone. RED/TDD per the contract's plan: RED 1
  (unit, module absent) → GREEN 1 (the rule: module + de-duplicated unions + unit pins, route
  untouched) → RED 2 (e2e, the matrix still starts on Monday under a Sunday workspace) → GREEN 2
  (the route applies the rule) → mutation proof. The OpenSpec truth layer must gain the two
  behavior changes as change proposals, archived so the truth files are updated. Builder preflights
  and invokes the `tdd` skill per `loop/spec-flow.md`, quotes an observable RED, then implements
  minimum GREEN. Independent Checker proves acceptance; Reviewer audits the claim. Any unit that
  cannot produce a quoted RED, or any gate that would require weakening an existing assertion,
  returns to Open Loop instead of proceeding.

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
