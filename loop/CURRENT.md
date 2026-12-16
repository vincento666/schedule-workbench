# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/013-board-view/spec.md
contract_anchor: Unit 013.2 — moving a card, and the WIP limit
current_unit: 013.2
state: UNIT_013_2_CLOSED
# status is the write guard's allow-list field; the unit is complete and no next unit is accepted.
status: closed-loop
verifier: loop/VERIFIERS.md
verifier_anchor: 013-board-view
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
branch: main
base: 886dc1d
merge_target: main
frozen_scope: unit 013.2 ONLY — moving a card and the WIP limit. IN: a `stageId`-only move through the existing `PUT /api/items/[id]`; a pointer AND a keyboard gesture resolved against the LIVE DOM by one shared resolver, never from dnd-kit's `over`; one optional `wipLimit` with `schemaVersion` still 1 and no migration. NOT in: a second item-write path or bypass of the `putItem` funnel, board ordering, permissions, members, filters, search, archiving, bulk operations, a persisted card rank, a `schemaVersion` bump or migration, an existing view's rendering or field meaning, anything from `docs/prd/`, any push or deploy. Full IN/NOT-IN: `specs/013-board-view/spec.md`.
evidence_location: specs/013-board-view/report.md
goal_gate: **SATISFIED 2026-12-15 for unit 013.2** — Checker round 3 ALL GREEN / SATISFIED_CANDIDATE; Reviewer round 2 PASS (MEDIUM risk, Goal trust PASS); Compound Gate NO-PROMOTION; acceptance items 1–8 MET; committed as `dc39d13`. Evidence: `specs/013-board-view/evidence/0132-final-mutations/`. Limits: host-hook registration deferred in `loop/TODO.md`; 013.1 board baseline non-reproducible under DECIDED-2; minor product follow-ups recorded. Durable: `specs/013-board-view/report.md`.
next: **013.2 CLOSED and committed as `dc39d13`; the loop-slim process is merged.** No next unit is accepted; use Product Re-entry when the human selects a candidate. Follow-ups: host-hook registration (`loop/TODO.md`), 013.1 baseline non-reproducible, aria-label and optimistic-rollback. No push or deploy. 3210 observe-only; 3211 free before/after Playwright; e2e serial.
