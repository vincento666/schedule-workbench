# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/012-team-dimension-model/spec.md
contract_anchor: Unit 012.1 — the team dimension, modelled but not enforced
current_unit: 012.1
state: UNIT_012_1_CLOSED
# `status` is the machine authorization the write guard reads (`loop/hooks/pretool.sh`); `state` is this
# pointer's progress vocabulary. `status`, `checker`, `reviewer` and `review_fingerprint` are stripped from
# the diff fingerprint. While `review_fingerprint` is present the guard freezes product-source writes, so
# clear `checker`, `reviewer` and it at every unit transition.
status: contracted
checker: ALL GREEN / SATISFIED_CANDIDATE (round 3, 2026-12-12; risk Minor; 0 Blocker / 0 Major / 2 Minor / 1 Informational)
reviewer: PASS (2026-12-12; risk medium; GOAL_TRUST PASS; review context standard; independent-lenses-unavailable; 7 low findings, no blocker)
review_fingerprint: baf764fb707ea71bc348fd4cb479660a975b5b5371a1b535e9eba4d07e39b465
verifier: loop/VERIFIERS.md
verifier_anchor: 012-team-dimension-model
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: the nine objective acceptance items of Unit 012.1 — `specs/012-team-dimension-model/spec.md` § Objective Acceptance is canonical; the pointer's former copy is verbatim in `loop/CURRENT-HISTORY.md`

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: unit 012.1 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 021e4a1
merge_target: main
frozen_scope: unit 012.1 ONLY — the team dimension, modelled but not enforced. IN: the e2e pin(s) and the core unit test(s) the team's model needs; the product source the model needs (`packages/core/src/domain/workspace.ts`'s optional `members[]` with its member type and role enum, `packages/core/src/domain/item.ts`'s optional `assigneeId` with its input-schema entry, the workspace write path's handling of the member array, the item route's carry-forward of `assigneeId` on every other write (the 011.4 `timelineRank` precedent — without it every item edit would strip the field), the service layer's member-uniqueness and assignee-referential rules, the idempotent default-stage seed, and the ONE explicit action on the EXISTING settings surface that turns the dimension on), plus EXACTLY ONE archived change proposal carrying the team dimension into `openspec/specs/workspace-settings/` and the ledger rows for this unit. NOT in this unit: the board view and its swimlanes (T2), the CLI / skill, the Agent identity and the first AI workflow (T3), the capability-items and self-assessments model and the metrics (T4), any permission enforcement, login, session, auth middleware or cross-device sync, any `schemaVersion` bump or migration, any change to an existing field's meaning or to how an item without an `assigneeId` renders, any new stage-ordering mechanism, any new view or dependency, anything from `docs/prd/` (another line's untracked directory — read-only, never modified, staged or committed), and any push or deploy of any kind.

evidence_location: specs/012-team-dimension-model/tasks.md
goal_gate: **Unit 012.1's Goal Gate is SATISFIED (2026-12-12) — all nine objective acceptance items are PROVED on the closing tree; the human's WAIVED delete-all path stays WAIVED, NOT MET, and the contract's acceptance text is byte-unchanged.**
  The three Checker rounds (FAILED / REPAIRABLE_FAILURE, then ALL GREEN twice), the Reviewer's trust audit and the closing write are in the ledger rows 「012.1 the team dimension, modelled but not enforced — the unit's candidate (REPAIR ROUND 2)」 and 「012.1 … — the unit's Goal Gate」 in `specs/012-team-dimension-model/tasks.md`, in the closing commit `4ea11d1`, and verbatim in `loop/CURRENT-HISTORY.md`. Two repair rounds were used; `max_attempts: 3 per failing behavior` was never reached.
next: **Unit 012.1 — the team dimension, modelled but not enforced — is CLOSED at the Goal Gate, COMMITTED on
  `main`, and post-commit VERIFIED (2026-12-12).** Its acceptance items, RED/TDD plan, non-goals, deferred
  list and the human's three Contract Gate decisions (DECIDED-1 to DECIDED-3) are in
  `specs/012-team-dimension-model/spec.md`; the chain is in this file's `goal_gate` field. **Next bounded
  action:** propose the **T2 contract** (the board view and its swimlanes) and take it to the human's
  Contract Gate — no unit is opened until the human accepts a contract. The disclosed gaps (1) to (16) stay
  disclosed; the human's WAIVED delete-all path stays WAIVED, NOT MET; the contract's acceptance text is
  byte-unchanged. **3210 只观测** (never start, stop or restart it); **3211 must be free before and after
  every Playwright run, and the e2e gates run SERIALLY** — a concurrent e2e run in this worktree rebuilds
  the shared `.next-e2e` and the victim fails in bulk with `ECONNREFUSED ::1:3211`, which reads like a mass
  product defect. No push, no deploy.

A standing constraint learned in 008.1 that carries into every later unit: unit tests asserting "if called,
it works" are not a substitute for a gate-level assertion that it is called at all.

# `CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
# the accepted contract, not here.
