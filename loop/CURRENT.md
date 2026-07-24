# Current Loop

project: schedule-workbench
initialized_at: 2026-07-23T04:52:48Z
template_version: 2026-07-22
mode: Closed Loop
shape: Goal
readiness_level: L0
contract: specs/002-interaction-prototype/spec.md
current_unit: 002.5-checker-reviewer-green-waiting-human-uat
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
worktree_state_at_init: Bootstrap 001 + 002.1-002.4b committed on main (13f6bab, 3b49b03); 002.5 Checker ALL GREEN + Reviewer PASS; human UAT pending
frozen_scope: fixture-only desktop interaction prototype; no canonical workspace JSON mutation, persistence, undo/redo, project CRUD, AI/model, MCP, sync, deploy, or push
evidence_location: specs/002-interaction-prototype/tasks.md
delivery_authority: STARTED 2026-07-24; local files and local commits only after unit verification; no push or deploy
next: Human UAT recorded in uat.md (desktop pointer, real touch, keyboard-only, drag recording, visual/feel verdict) closes 002.5 and the Slice 0 Goal. Follow-up queue for later slices: turbopack.root repair (next build), aria-live move announcer if UAT wants it, multi-node-cell keyboard cycling, grab cancel-on-blur, adapter contract test with Slice 1 real adapter.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.
