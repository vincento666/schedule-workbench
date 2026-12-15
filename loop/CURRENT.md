# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/013-board-view/spec.md
contract_anchor: Unit 013.2 — moving a card, and the WIP limit
current_unit: 013.2
state: UNIT_013_2_CLOSING
# `status` is the write guard's allow-list field (`loop/hooks/pretool.sh`).
# 013.2 is built, independently verified and CLOSING; its Goal Gate has run
# and the unit is not yet committed.
# `checker`/`reviewer`/`review_fingerprint` carry the closure and freeze product
# writes. The fingerprint is the surface the Reviewer audited; the closure
# records written after it changed no product source.
status: repairing
verifier: loop/VERIFIERS.md
verifier_anchor: 013-board-view
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: the eight objective acceptance items of Unit 013.2 — `specs/013-board-view/spec.md` § Objective Acceptance → Unit 013.2 — acceptance is canonical

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: unit 013.2 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
checker: ALL GREEN
reviewer: PASS
review_fingerprint: a665e56aebb7a197ff9a97857845b592b1944d58c7a16d3c3c00328efe96cf34
branch: main
base: 886dc1d
merge_target: main
frozen_scope: unit 013.2 ONLY — moving a card, and the WIP limit. IN: the e2e pins for this unit's eight acceptance items; the move through the EXISTING item route (`PUT /api/items/[id]`) writing ONLY `stageId`; a pointer gesture AND a keyboard equivalent whose landing is resolved against the LIVE DOM by ONE shared resolution driving both the preview and the drop, never from dnd-kit's `over`; column order changes through the EXISTING `moveStage`; ONE optional `wipLimit?: number` on the stage schema with `schemaVersion` still 1 and no migration, set and cleared by the EXISTING 阶段 surface, an absent field meaning "no limit" and rendering exactly as 013.1 rendered; over-limit emphasis; EXACTLY ONE archived change proposal adding this unit's requirements to the SAME `board-view` capability; and this unit's ledger rows. NOT in this unit: ANY second item-write path, new route or bypass of the `putItem` funnel; any ordering mechanism on the board; permissions, members, filters, search, archiving, bulk operations or a persisted card rank; a `schemaVersion` bump or a migration; any change to an existing view's rendering or to an existing field's meaning; anything from `docs/prd/` (another line's untracked directory — read-only, never modified, staged or committed); and any push or deploy of any kind.

evidence_location: specs/013-board-view/tasks.md
goal_gate: **SATISFIED 2026-12-15 for unit 013.2** — Checker round 3 ALL GREEN / SATISFIED_CANDIDATE and Reviewer round 2 PASS (MEDIUM risk, Goal trust PASS); the Compound Gate promoted no new lesson (the host-hook gap is already deferred in `loop/TODO.md`). Acceptance items 1–8 are MET; the final-pin mutation evidence is `specs/013-board-view/evidence/0132-final-mutations/`. Limits: host-hook registration deferred; the 013.1 board baseline is non-reproducible under DECIDED-2; minor follow-ups are in the Reviewer row. Durable: the Goal Gate row in `specs/013-board-view/tasks.md`.

next: **013.2 is CLOSING and NOT yet committed; its Goal Gate is SATISFIED.** Next: local closing commit, post-commit check, then merge `hygiene/loop-slim` into `main` with this closure preserved in the merged CURRENT and the old STATE archived. No push or deploy. **3210 is observe-only; 3211 free before and after every Playwright run; e2e serial.**
