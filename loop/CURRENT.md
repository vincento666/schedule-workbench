# Current Loop

project: schedule-workbench
initialized_at: 2026-07-23T04:52:48Z
template_version: 2026-07-22
mode: Closed Loop
shape: Goal
readiness_level: L0
contract: specs/002-interaction-prototype/spec.md
current_unit: 002.4b-green-next-002.5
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
worktree_state_at_init: Bootstrap 001 + 002.1-002.4 committed on main (initial commit 13f6bab); 002.4b GREEN uncommitted; 002.5 next
frozen_scope: fixture-only desktop interaction prototype; no canonical workspace JSON mutation, persistence, undo/redo, project CRUD, AI/model, MCP, sync, deploy, or push
evidence_location: specs/002-interaction-prototype/tasks.md
delivery_authority: STARTED 2026-07-24; local files and local commits only after unit verification; no push or deploy
next: 002.5 Checker (acceptance evidence vs spec.md 1-6), Reviewer (diff/evidence trust audit), then human UAT recorded in uat.md (desktop pointer, real touch, keyboard-only, drag recording, visual/feel verdict). Keep e2e + CLI regression green; no src/storage import.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.
