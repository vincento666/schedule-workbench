# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/009-view-consistency-completion/spec.md
contract_anchor: Accepted Scope
current_unit: none (009 closed)
state: SLICE_CLOSED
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
goal_gate: slice 009 — **SATISFIED 2026-10-20; slice CLOSED.** Both units (009.1, 009.2) are
  built, Checker-verified and committed; the slice-level Reviewer trust audit is **PASS** with
  `Goal trust: PASS` (risk low), and all three of its record defects are corrected. Every
  Objective Acceptance item is MET **except that item 4's verdict is PROVISIONAL pending the
  human's confirmation** — no item has been waived (unlike slice 008). One reading is on the record
  rather than assumed: acceptance item 4's literal wording is broader than what was delivered, and
  it is judged under the predicate's own scoping (the matrix pins that discriminate the week start —
  column order / count — do have sunday counterparts; the eight pre-existing matrix pins are
  layout/styling pins, week-start-agnostic by construction and never duplicated). **The criterion
  was NOT narrowed and the contract was NOT re-written to make it pass.** The contract is
  internally inconsistent on this point and both texts are cited in the ledger
  (`spec.md:137-139` scopes the clause to the discriminating dimension; `spec.md:61-62` says "the
  existing matrix pins … gain sunday counterparts" — the literal reading). If the human takes the
  literal reading, item 4 becomes a second waived item and the record changes. Evidence:
  specs/009-view-consistency-completion/tasks.md (the slice Reviewer row and the Goal Gate row).
  Slice 008's outcome, for provenance only: SATISFIED with ONE ITEM WAIVED BY THE HUMAN — the
  `nested-interactive` a11y entry STAYS OPEN by human decision, so that predicate item is WAIVED,
  not met.
next: **Slice 009 is CLOSED (Goal Gate SATISFIED, 2026-10-20).** The next action is the
  **Product Re-entry Review for the next slice** — code execution stops, candidates are gathered
  from the delivery evidence, the deferred engineering list, the 007 open points and the PRD §12
  items, and a human selects a direction before any canonical spec, contract or code write. Do NOT
  start a new unit on the current contract: it is closed, and its Deferred table is explicit that
  the four debt items and the suspended a11y finding are out of its scope. The PRD §12 items
  (cross-view search/filter, virtualization, mobile agenda, DST/timezone) still need PRD
  re-confirmation first — the PRD is a historical source and no longer exists on this machine.
  Carried-forward open points that a new slice may pick up: the `nested-interactive` a11y finding
  (suspended by human decision — a product call, not an engineering one), the FilePanel inspector
  rail's possible click interception (never reproduced at 1280×800), and the three truth-layer
  scenarios 009.2's Checker recorded as correct-but-unpinned.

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
