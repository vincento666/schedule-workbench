# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/013-board-view/spec.md
contract_anchor: Unit 013.2 — moving a card, and the WIP limit
current_unit: 013.2
state: UNIT_013_2_OPEN
# `status` is the write guard's allow-list field (`loop/hooks/pretool.sh`).
# Verdict fields cleared for 013.2: the guard freezes product writes while a
# verdict or a fingerprint stands.
status: active
verifier: loop/VERIFIERS.md
verifier_anchor: 013-board-view
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: the eight objective acceptance items of Unit 013.2 — `specs/013-board-view/spec.md` § Objective Acceptance → Unit 013.2 — acceptance is canonical

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: unit 013.2 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 886dc1d
merge_target: main
frozen_scope: unit 013.2 ONLY — moving a card, and the WIP limit. IN: the move through the EXISTING item route (`PUT /api/items/[id]`) writing ONLY `stageId`; a pointer gesture AND a keyboard equivalent resolved against the LIVE DOM by ONE shared resolution, never from dnd-kit's `over`; ONE optional `wipLimit?: number` with `schemaVersion` still 1 and no migration. NOT in this unit: ANY second item-write path, new route or bypass of the `putItem` funnel; any ordering mechanism on the board; permissions, members, filters, search, archiving, bulk operations or a persisted card rank; any change to an existing view's rendering or to an existing field's meaning; anything from `docs/prd/`; any push or deploy. Full IN/NOT-IN list: `loop/CURRENT-HISTORY.md` § 2026-12-14.

evidence_location: specs/013-board-view/tasks.md
goal_gate: UNRESOLVED — unit 013.2 has no Goal Gate yet. Unit 013.1's Goal Gate (SATISFIED 2026-12-13; committed as `14b0633`) is durable in the 「013.1 — the unit's Goal Gate」 row of `specs/013-board-view/tasks.md`. Acceptance item 7's 002 sub-clause's mutation proof stays WAIVED, not met (the human's Ruling 1 of 2026-12-13) and belongs to 013.1.

next: **Unit 013.1 is CLOSED, COMMITTED as `14b0633` (no push, no deploy); 013.2 is OPEN, unbuilt.** Scope, acceptance, RED/TDD plan: `specs/013-board-view/spec.md`. **Next bounded action:** dispatch the Builder for 013.2 round 1 — preflight, the `tdd` skill, the pins before the write, and the two mandatory mutations (one writing `assigneeId` and `timelineRank` alongside `stageId`, one making `addStage` drop the new stage field). **Human ruling 2026-12-14:** no prune — ZERO Active lessons meet DECIDED-1, so the Compound Gate routes lessons to the rules table, `AGENTS.md`, an archive pointer or `NO-PROMOTION`; no Active block without asking. **3210 只观测**; **3211 free before and after every Playwright run, e2e SERIALLY**; while a Builder runs, the Orchestrator runs no Playwright.
