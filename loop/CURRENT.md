# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/013-board-view/spec.md
contract_anchor: Unit 013.2 — moving a card, and the WIP limit
current_unit: 013.2
state: UNIT_013_2_OPEN
# The write guard's allow-list field.
status: active
verifier: loop/VERIFIERS.md
verifier_anchor: 013-board-view
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: the eight objective acceptance items of Unit 013.2; `specs/013-board-view/spec.md` is canonical
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: unit 013.2 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 886dc1d
merge_target: main
frozen_scope: unit 013.2 ONLY — moving a card and the WIP limit. IN: a `stageId`-only move through the existing `PUT /api/items/[id]`; a pointer AND a keyboard gesture resolved against the LIVE DOM by one shared resolver, never from dnd-kit's `over`; one optional `wipLimit` with `schemaVersion` still 1 and no migration. NOT in: a second item-write path or bypass of the `putItem` funnel, board ordering, permissions, members, filters, search, archiving, bulk operations, a persisted card rank, a `schemaVersion` bump or migration, an existing view's rendering or field meaning, anything from `docs/prd/`, any push or deploy. Full IN/NOT-IN: `specs/013-board-view/spec.md`.
evidence_location: specs/013-board-view/tasks.md
goal_gate: UNRESOLVED — no 013.2 Goal Gate. 013.1 SATISFIED, committed `14b0633`; item 7's 002 mutation proof WAIVED (Ruling 1, 2026-12-13), belonging to 013.1. Durable: `specs/013-board-view/tasks.md`.
next: **013.1 CLOSED as `14b0633`; 013.2 OPEN, unbuilt.** Contract/RED plan: `specs/013-board-view/spec.md`. Next: Builder 013.2 round 1 — preflight, `tdd` skill, pins before write, the two mandatory mutations. Human ruling 2026-12-14: no Active Lessons prune; route lessons elsewhere. 3210 observe-only; 3211 free; e2e serial; no Playwright while a Builder runs. Full: `loop/CURRENT-HISTORY.md` § 2026-12-15.
