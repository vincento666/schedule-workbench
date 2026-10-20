# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/008-consistency-and-integrity/spec.md
contract_anchor: Accepted Scope
current_unit: none (008 closed)
state: SLICE_CLOSED
verifier: loop/VERIFIERS.md
verifier_anchor: 008-consistency-and-integrity
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: no product surface added. (1) A full e2e gate run leaves
  `git status --porcelain` empty and `web/next-env.d.ts` still imports `./.next/dev`; screenshot
  capture is reachable only through an explicit `capture:screenshots` entry point and never from
  a gate, hook, or CI. (2) The two `KNOWN_ISSUES` a11y entries are removed with each own scope
  proven clean. (3) Month-boundary spanning and matrix render-edge cases have e2e pins, each
  mutation-proven red. (4) With `weekStart: "sunday"` month, week, AND timeline all start on
  Sunday; 007 span-geometry pins stay green on both `monday` and `sunday`. (5) zh-CN for any new
  chrome. (6) Slice 0–5 regression green; root vitest + 3 typechecks + full playwright +
  `.next-gate` build pass, with a final empty `git status --porcelain`.
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 6 (008) only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: b877d18
merge_target: main
frozen_scope: per accepted scope; no new product surface; no cross-view search/filter, no
  virtualization, no mobile agenda, no DST/timezone work (Direction 2, needs PRD re-confirmation);
  no rollover panel span-range change (held pending a product call); no `weekStart` settings UI;
  no schema change to `weekStart`/`defaultTimeZone`; no 008.2 pure refactoring unless genuinely
  entangled with the weekStart fix; no 002 baseline PNG content change; no historical backfill of
  slices 001–007 into OpenSpec; no mobile/AI/sync/deploy/push.
evidence_location: specs/008-consistency-and-integrity/tasks.md
goal_gate: SATISFIED with ONE ITEM WAIVED BY THE HUMAN (2026-10-20) — all four units built,
  Checker-verified and committed; the Reviewer trust audit is TRUSTWORTHY WITH CORRECTIONS with all
  nine record defects corrected. The human decided: (a) the `nested-interactive` a11y entry STAYS
  OPEN — 008 closes as an accessibility half-delivery, and the measured `role` override stays
  un-landed with its cost on record; (b) the matrix's Monday-anchored four-week range is NOT accepted
  as out of scope — it is a candidate for the next slice. So Goal predicate item 2 is WAIVED, not met;
  every other item is met. Evidence: specs/008-consistency-and-integrity/tasks.md.
next: **Slice 008 is CLOSED** (`b877d18` + the decision commit; on `main`, not pushed). 008.1 CLOSED/GREEN
  (`646c036`); 008.3 GREEN as a HALF-UNIT (`aad5039`) — the `nested-interactive` entry stays OPEN by
  human decision, and `web/e2e/a11y.spec.ts` still carries it; 008.4 CLOSED (`059526b`); 008.2
  CLOSED (`4c09a5a`); the OpenSpec truth layer carries the 008.2 change (`c7343d3`).
  **Next: the Product Re-entry Review for slice 009** — no canonical spec or code write before the
  human selects a direction. The top candidate is the matrix's four-week data range, which must
  follow the workspace's `weekStart` (the human scheduled it on 2026-10-20); the other standing
  candidates are the deferred engineering list, the two 007 open points, and the PRD §12 items that
  were never picked up (cross-view search/filter, virtualization, mobile agenda, DST/timezone) —
  those need PRD re-confirmation first, because the PRD is a historical source that no longer exists
  on this machine.
  **008.2 is Checker-verified GREEN WITH FINDINGS** — the timeline's columns now follow the workspace's
  `weekStart`, so the month grid, the week agenda and the timeline agree on which day the week starts; no
  settings UI and no schema change. All four of the Checker's Low findings are fixed (the geometry pins
  now anchor on COLUMN COUNT, not only on a date, so they prove the week itself is sunday-started; the
  56px floor case now mirrors the monday counterpart). Every unit of 008 is built, so what remains is the
  **Goal Gate**: the Reviewer audit, then the acceptance item that 008.3 deliberately leaves open
  (`nested-interactive`, shrunk with a recorded reason) and the human decision on it. Builder preflights and invokes the `tdd` skill per
  `loop/spec-flow.md`, quotes an observable RED, then implements minimum GREEN. Independent Checker proves
  acceptance; Reviewer audits the claim. Any unit that cannot produce a quoted RED, or any gate that
  would require weakening an existing assertion, returns to Open Loop instead of proceeding.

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
