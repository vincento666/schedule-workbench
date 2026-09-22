# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/007-multiday-gantt/spec.md
contract_anchor: Accepted Scope
current_unit: 007.review-repair
state: WAITING_HUMAN_UAT
verifier: loop/VERIFIERS.md
verifier_anchor: 007-multiday-gantt
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: endsDate optional on task/milestone (schemaVersion 1, 400 on time_block,
range validated, PUT carry-forward pinned); timeline renders spanning bars across day
columns (timed first/last-day proportional clip, squared continuation ends, 56px readable
floor) with undoable whole-bar span drag and edge resize; inspector 结束日期 input;
month/week repeat spanning items per covered day (week via all-day strip), matrix
unchanged, table 日期 shows range; rollover overdue by endsDate ?? date with span-preserving
actions; zh-CN chrome; Slice 0–4 regression green; human UAT PASS.
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 5 (007) only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 7b8d8d7
merge_target: main
frozen_scope: per accepted scope; no multi-day time_block/overnight blocks, no timeline
drag-create, no dependencies/milestone diamonds/critical path/baselines, no capacity or
timer-core semantics changes beyond the pinned rollover rule, no matrix spanning display,
no table range editing, no mobile/AI/sync/deploy/push.
evidence_location: specs/007-multiday-gantt/tasks.md
next: Human UAT of Slice 007 per specs/007-multiday-gantt/uat.md legs against the
dev server on port 3210 (`.local-data/default-workspace`). Findings enter bounded correction
rounds (Builder TDD + independent Checker, evidence in tasks.md); PASS flips uat.md status and
moves to Goal Gate + Compound Gate.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.
