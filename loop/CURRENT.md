# Current Loop

project: schedule-workbench
initialized_at: 2026-07-23T04:52:48Z
template_version: 2026-07-22
mode: Closed Loop
shape: Goal
readiness_level: L0
contract: specs/003-local-first-core/spec.md
current_unit: 003-waiting-human-acceptance
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: A shared `@schedule-workbench/core` package backs a local-first web workbench that creates projects/nodes, moves them by pointer and keyboard, undoes item-level mutations, survives refresh, and imports/exports JSON backups; separate human UAT without mutating non-default workspace paths.
verifier: loop/VERIFIERS.md
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 0 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: empty repository
merge_target: none for local bootstrap
worktree_state_at_init: Slice 002 complete on main: Checker ALL GREEN, Reviewer PASS, human UAT PASS (5/5, two corrections applied). No next unit accepted.
frozen_scope: local-first single-user core loop; no workspace picker, collaboration, sync, AI/model, MCP, deploy, push, project deletion, node editing, status change, time-of-day precision, date navigation, project catalog sidebar, search/filter, mobile agenda, or large-data virtualization.
evidence_location: specs/003-local-first-core/tasks.md
next: Awaiting human acceptance of `specs/003-local-first-core/spec.md`; then Contract Gate, implementation, Checker/Reviewer, human UAT.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.
