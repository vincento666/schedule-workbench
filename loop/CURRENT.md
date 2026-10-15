# Current Loop

project: schedule-workbench
mode: Open Loop
shape: Turn
readiness_level: L1
contract: specs/007-multiday-gantt/spec.md
contract_anchor: Accepted Scope
current_unit: none
state: PRODUCT_REENTRY_REVIEW
verifier: loop/VERIFIERS.md
verifier_anchor: 007-multiday-gantt
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: Slice 5 (007) CLOSED 2026-10-15 — Goal Gate SATISFIED on the slice gate
  (root vitest 183/183, typecheck x3 exit 0, playwright 266/266, .next-gate production build).
  No open success predicate for 008; it is set when a contract is accepted.
max_attempts: 3 per failing behavior
ttl_or_deadline: n/a — no accepted contract
budget_policy: none until an 008 contract is accepted
on_exhaustion: n/a
review_context: standard
branch: main
base: 3b764c2
merge_target: main
frozen_scope: no product writes until a human selects an 008 candidate and a contract passes the
  Contract Gate. Previously frozen 007 items (multi-day time_block, timeline drag-create,
  dependencies/milestone diamonds/critical path/baselines, matrix spanning display, table range
  editing, mobile/AI/sync/deploy/push) remain frozen unless a new contract unfreezes them.
evidence_location: specs/007-multiday-gantt/tasks.md
next: Produce the Slice 008 Product Re-entry Review from the accepted roadmap, 007 delivery
  evidence, the deferred-candidate list, and the two carried-forward open points in
  `specs/007-multiday-gantt/uat.md`. A human selects a candidate before requirement alignment,
  grill-me, or any canonical spec/code write. OpenSpec capability-truth layer stays inert
  (`openspec/` created with `--tools none`, no specs yet) and lands at the 008 Contract Gate.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.
