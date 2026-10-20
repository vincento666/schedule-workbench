# Current Loop

project: schedule-workbench
mode: Open Loop
shape: Goal
readiness_level: L1
contract: none — slice 010 has no accepted contract yet; TWO candidate directions are live
contract_anchor: (none — no behavior contract exists for slice 010 yet)
current_unit: none (009 closed; 010 not started)
state: DIRECTION_UNSETTLED
verifier: loop/VERIFIERS.md
verifier_anchor: 009-view-consistency-completion (last closed slice; 010 has no verifier yet)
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
frozen_scope: **current (Open Loop, no 010 contract): no product-surface change, no schema change,
  no code change of any kind until the human picks slice 010's direction and a `specs/010-*/spec.md`
  contract is accepted.** Historical — slice 009 (closed 2026-10-20) scope: per accepted scope; no
  new product surface; no cross-view search/filter, no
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
next: **Slice 009 is CLOSED (Goal Gate SATISFIED, 2026-10-20, no waiver). Slice 010's direction is
  UNSETTLED — TWO candidate directions are live, and the human picks one before any 010 contract,
  spec or code write.**
  (a) **Direction 2 — make `weekStart` reachable** (selected in this session's 010 re-entry review
  on 2026-10-20; draft at `.omx/drafts/2026-10-20-slice-010-product-reentry.md`). All THREE write
  paths hardcode `weekStart: "monday"` (`web/app/api/state/route.ts:26`,
  `web/app/api/seed-fixtures/route.ts:77`, `src/cli/main.ts:50`), so the Sunday week start that
  008.2 and 009 made correct cannot be produced by a user at all. The field is already first-class
  in the schema and every view already honors it — what is missing is a write path and a settings
  surface. This is a NEW product surface, so it needs its own acceptance (a11y, zh-CN strings,
  and the 002 baseline's reaction to new chrome).
  (b) **A larger direction — the team-project-workbench PRD**, drafted by a parallel session on
  2026-10-20 at `docs/prd/2026-10-20-team-project-workbench-prd.md` (supporting research:
  `docs/prd/2026-10-20-competitive-research.md`). It is a **pending proposal, not a contract** —
  dual-form product (my schedule + team projects) on one data base, a board view, agent-friendly
  CLI/skill first, a four-slice plan T1–T4. It never mentions `weekStart` or a settings surface,
  so it does not overlap (a) in content — the two are alternatives, not stages of one thing.
  **Until the human picks: no `specs/010-*/spec.md`, no OpenSpec change, no code, no schema
  change.** The PRD §12 items (cross-view search/filter, virtualization, mobile agenda,
  DST/timezone) still need PRD re-confirmation first — the PRD is a historical source and no longer
  exists on this machine.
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
