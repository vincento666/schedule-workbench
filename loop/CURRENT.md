# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/006-table-timeline-estimates/spec.md
contract_anchor: Accepted Scope
current_unit: complete
state: GOAL_SATISFIED
verifier: loop/VERIFIERS.md
verifier_anchor: 006-table-timeline-estimates
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: Table view (third top-level, read-only, sort/search/filter, inbox items
included and sorting last, row-select to inspector, localStorage persisted); timeline view
(third calendar sub-toggle, week Gantt Mon–Sun with nav + today highlight, timed bars
proportional intra-day, whole-bar cross-day drag undoable); estimatedMinutes (optional int,
schemaVersion 1, inspector minutes input + 按块时长填入 for timed blocks, undoable,
over-estimate warning in inspector + table only); 006.4 ride-along pack (hook extraction +
480 consolidation + stop-route service layer, test hardening, four interaction leftovers,
axe scans); zh-CN chrome; Slice 0/1/2/3 regression green; human UAT PASS.
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 4 (006) only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 65d27c9
merge_target: main
frozen_scope: per accepted scope; no multi-day items/endsDate, no inline table editing, no
global search, no estimate auto-derivation or pomo-count estimates, no timeline
create/resize, no week keyboard drag, no all-day reorder, no timer-core/rollover/capacity
semantics changes, no mobile/AI/sync/deploy/push.
evidence_location: specs/006-table-timeline-estimates/tasks.md
next: Product Re-entry — human accepted 006 close-out 2026-09-22 and selected the next slice:
true multi-day Gantt (endsDate on items, cross-column timeline bars, drag/undo interplay). Returns
to Open Loop for a new contract (grill-me + acceptance) before any code. Deferred candidates:
undo-delete minutes restore, timeline weekStart threading, matrix .node-selected
nested-interactive, .month-cell-out contrast, chip classNames consolidation, undo()/handleDragEnd
extraction, month lead/trail aria-label month bug, global Ctrl+K search (006 frozen).

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.
