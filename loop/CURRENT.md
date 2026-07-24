# Current Loop

project: schedule-workbench
initialized_at: 2026-07-23T04:52:48Z
template_version: 2026-07-22
mode: Closed Loop
shape: Goal
readiness_level: L0
contract: specs/002-interaction-prototype/spec.md
current_unit: 002.4a-green-next-002.4b
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: A fixture-only desktop matrix proves pointer and keyboard-equivalent moves, baseline accessibility/preferences, and separate human UAT without mutating canonical workspace JSON.
verifier: loop/VERIFIERS.md
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 0 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: empty repository
merge_target: none for local bootstrap
worktree_state_at_init: Bootstrap 001 complete and uncommitted; 002.1-002.3 + 002.4a GREEN; 002.4b next
frozen_scope: fixture-only desktop interaction prototype; no canonical workspace JSON mutation, persistence, undo/redo, project CRUD, AI/model, MCP, sync, deploy, or push
evidence_location: specs/002-interaction-prototype/tasks.md
delivery_authority: STARTED 2026-07-24; local files and local commits only after unit verification; no push or deploy
next: 002.4b: roving tabindex on gridcells (one tab stop + arrow focus nav, ARIA grid; reconcile with 002.3 keyboard grab - Space grabs node in focused cell, update 002.3 test to focus cell), @axe-core/playwright scan (no serious/critical), light/dark screenshots. Then 002.5 Checker/Reviewer/UAT. Keep e2e + CLI regression green; no src/storage import.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.
