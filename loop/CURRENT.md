# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/005-execution-layer/spec.md
contract_anchor: Accepted Scope
current_unit: 005.7-repair
state: WAITING_HUMAN_UAT
verifier: loop/VERIFIERS.md
verifier_anchor: 005-execution-layer
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: Focus timer (countdown/count-up/pomodoro, switchable at start) with toolbar
global bar, single-timer transfer, soft-box Web Audio overtime, reload-resilient via canonical
activeTimer; actualMinutes accumulation; inspector 实际/计划 + week live line; on-open rollover
disposition dialog (today/tomorrow/done/inbox, undoable, snoozable); workspace-configurable
dailyCapacityMinutes with week/month over-threshold warning tint; zh-CN chrome; Slice 0/1/2
regression green; human UAT PASS.
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 3 (005) only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 9faceeb
merge_target: main
frozen_scope: single-user execution layer per accepted scope; no session history/statistics, no
hard timebox, no Notification API, no multiple timers, no auto rollover carry, no long-break or
configurable pomodoro cycles, no capacity blocking, no per-day/weekly capacity, no undo for
session writes, no redo, no mobile/AI/sync/deploy/push.
evidence_location: specs/005-execution-layer/tasks.md
next: Human UAT of Slice 005 per specs/005-execution-layer/uat.md legs against the dev server
on port 3210 (`.local-data/default-workspace`). Findings enter bounded correction rounds
(Builder TDD + independent Checker, evidence in tasks.md); PASS flips uat.md status and moves
to Goal Gate + Compound Gate.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.
