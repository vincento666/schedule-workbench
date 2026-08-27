# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/004-views-and-inbox/spec.md
contract_anchor: Accepted Scope
current_unit: none
state: GOAL_SATISFIED
verifier: loop/VERIFIERS.md
verifier_anchor: 004-views-inbox
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: Matrix/month-calendar/week-agenda view switching with localStorage persistence; undated inbox with two-way drag scheduling incl. week-grid drops; workspace-level custom stage sets with management UI; Chinese localization via central strings module; fold-ins (turbopack.root build repair, local-today fix, editable inspector, project rename/delete); all new data mutations undoable; Slice 0/1 regression green; human UAT PASS.
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 2 (004) only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 58c632a40cc1a1aefbd3e0d40f5cc38109b085ae
merge_target: main
frozen_scope: single-user view completion + inbox + stages + localization + listed fold-ins; no table view, search/filter, timeline range bars, focus/execution layer (timers, progress, rollover, capacity warnings), i18n framework, collaboration, sync, AI/model, MCP, deploy, push.
evidence_location: specs/004-views-and-inbox/tasks.md
next: Product Re-entry Review for the next slice (005 candidates: table view, search/filter, timeline range bars, plus deferred UAT observations in specs/004-views-and-inbox/uat.md). No new contract without human selection.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.
