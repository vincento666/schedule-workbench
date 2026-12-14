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
# `state`: 013.1 is COMMITTED as `14b0633`; 013.2 is OPEN and unbuilt.
# The three verdict fields are cleared for the 013.2 transition: the guard
# freezes product writes while a verdict or a fingerprint stands.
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
frozen_scope: unit 013.2 ONLY — moving a card, and the WIP limit. IN: the e2e pins for this unit's eight acceptance items; the move through the EXISTING item route (`PUT /api/items/[id]`) writing ONLY `stageId`; a pointer gesture AND a keyboard equivalent whose landing is resolved against the LIVE DOM by ONE shared resolution driving both the preview and the drop, never from dnd-kit's `over`; column order changes through the EXISTING `moveStage`; ONE optional `wipLimit?: number` on the stage schema with `schemaVersion` still 1 and no migration, set and cleared by the EXISTING 阶段 surface, an absent field meaning "no limit" and rendering exactly as 013.1 rendered; over-limit emphasis; EXACTLY ONE archived change proposal adding this unit's requirements to the SAME `board-view` capability; and this unit's ledger rows. NOT in this unit: ANY second item-write path, new route or bypass of the `putItem` funnel; any ordering mechanism on the board; permissions, members, filters, search, archiving, bulk operations or a persisted card rank; a `schemaVersion` bump or a migration; any change to an existing view's rendering or to an existing field's meaning; anything from `docs/prd/` (another line's untracked directory — read-only, never modified, staged or committed); and any push or deploy of any kind.

evidence_location: specs/013-board-view/tasks.md
goal_gate: UNRESOLVED — unit 013.2 has no Goal Gate yet. Unit 013.1's Goal Gate (SATISFIED 2026-12-13; that unit is committed as `14b0633`) is durable in the 「013.1 — the unit's Goal Gate」 row of `specs/013-board-view/tasks.md` and is not restated here. Acceptance item 7's 002 sub-clause's mutation proof stays WAIVED, not met (the human's Ruling 1 of 2026-12-13) and belongs to 013.1, not to this unit.

next: **Unit 013.1 is CLOSED and COMMITTED as `14b0633` (no push, no deploy) and re-measured green on that tree; unit 013.2 is now OPEN and unbuilt.** 013.2's scope, eight acceptance items and RED/TDD plan were accepted with 013's contract on 2026-12-12 (DECIDED-1 the ONE optional `wipLimit` field, DECIDED-2 the board's own baseline, DECIDED-3 two bounded units) and live in `specs/013-board-view/spec.md`. **Next bounded action:** dispatch the Builder for 013.2 round 1 — preflight, the `tdd` skill, the pins before the write, and the two mandatory mutations (one writing `assigneeId` and `timelineRank` alongside `stageId`, one making `addStage` drop the new stage field). **Human ruling 2026-12-14:** no prune — ZERO Active lessons meet DECIDED-1 (oldest `Last seen` 53 days), so the section stays at 21954 B of 22000 and 013.2's Compound Gate routes lessons to the rules table, `AGENTS.md`, an archive pointer or `NO-PROMOTION`, writing no Active block without asking. **3210 只观测**; **3211 free before and after every Playwright run, e2e SERIALLY**; while a Builder runs the Orchestrator runs no Playwright.
