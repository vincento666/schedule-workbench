# 013.2 — card move and WIP limit: Gate Report

## Charge

Accepted contract: [`specs/013-board-view/spec.md`](spec.md), unit **013.2**. The accepted contract
is unchanged; this Gate Report records the close. The optional task ledger is [`tasks.md`](tasks.md).
The old per-pass prose ledger is archived verbatim at
[`archive/0132-pass-ledger.md`](archive/0132-pass-ledger.md).

The unit moves a card between board columns through the existing item route and stage service:
pointer and keyboard gestures share one live-DOM landing resolver; the stage schema gains one
optional `wipLimit`, set or cleared from the existing 阶段 surface; an over-limit column is
emphasised. There is no second write path, no board ordering mechanism and no schema migration.

## Result

**SATISFIED 2026-12-15.** Unit commit `dc39d13`; the loop-align process merge is `a577b8f`.
Acceptance items 1–8 are MET. No next unit is accepted. Not pushed or deployed.

## Evidence

The acceptance map points at the pins and final-pin mutation logs; the per-pass Checker/Reviewer
audit detail and all measurements are in the [archived per-pass ledger](archive/0132-pass-ledger.md).

| Acceptance item | Evidence |
|---|---|
| 1. A move writes only `stageId`, through the existing item route, with no second write path. | [board-move e2e](../../web/e2e/board-move.spec.ts), [write-path harness](../../tests/harness/board-move-write-paths.test.ts), final-pin mutation `ME1` |
| 2. The existing funnel is preserved: an `ai` actor under `manual_each` stays pending, and a dangling assignee is rejected. | [core WIP-limit pins](../../tests/core/stage-wip-limit.test.ts), final-pin mutations `MC7` and `MC8` |
| 3. Pointer and keyboard share one live-DOM landing resolver; the landing is not taken from dnd-kit's `over`. | [board-move e2e](../../web/e2e/board-move.spec.ts), [board derivation](../../web/app/lib/board-view.ts), final-pin mutations `ME2`–`ME4` |
| 4. Column order changes only through `moveStage`; the board has no ordering mechanism. | [board-move e2e](../../web/e2e/board-move.spec.ts), final-pin mutation `ME9` |
| 5. `wipLimit` is one optional positive integer; absent renders as 013.1; over-limit is emphasised. | [core WIP-limit pins](../../tests/core/stage-wip-limit.test.ts), [board-move e2e](../../web/e2e/board-move.spec.ts), final-pin mutations `MC4`–`MC6` and `ME6`–`ME8` |
| 6. No stage path drops `wipLimit`, including delete/undo. | [core WIP-limit pins](../../tests/core/stage-wip-limit.test.ts), final-pin mutations `MC1`–`MC3` and `MB1`–`MB2` |
| 7. The truth layer carries the unit through exactly one archived proposal; OpenSpec validation is green. | [archived proposal](../../openspec/changes/archive/2026-12-14-board-view-move-and-wip-limit/), [truth-layer harness](../../tests/harness/board-move-truth-layer.test.ts) |
| 8. Every claim is pinned and proven by an assertion-level mutation on the final pin files. | [final-pin mutation evidence](evidence/0132-final-mutations/README.md); the per-pass Checker/Reviewer record is in the [archive](archive/0132-pass-ledger.md) |

## Final Checker and Reviewer verdict

- **Checker round 3 (2026-12-15): ALL GREEN / SATISFIED_CANDIDATE.** 0 Blockers, 0 Majors; items 1–8
  MET. It re-derived the mandatory `ME1` and `MC1` mutations and ran the full verification set.
- **Reviewer round 2 (2026-12-15): PASS.** Risk MEDIUM; Goal trust PASS; no product-source,
  security, data, scope or regression blocker.

## Verification and review history

- Checker round 1 returned **FAILED / REPAIRABLE_FAILURE**; the repair restored the delete/undo
  `wipLimit` path and added its pins.
- Checker round 2 was **ALL GREEN / SATISFIED_CANDIDATE**.
- Reviewer round 1 returned **BLOCK** because acceptance item 8 lacked mutation proofs re-anchored to
  the final pin files. The final-pin mutation set was re-run and archived; Checker round 3 and
  Reviewer round 2 then returned the verdicts above. The detailed findings, measurements and
  dispositions are in the archived per-pass ledger.
- **Human rulings carried into the record.** The human ruled that setting or clearing `wipLimit` does
  not join the undo stack in this unit; it is a Product Re-entry candidate. The human's 2026-12-14
  no-prune order found zero qualifying Active lessons; the Compound Gate promoted no lesson.

## Limits

- Host Hook registration remains deferred in [`loop/TODO.md`](../../loop/TODO.md); the two
  repair-round writes that bypassed the guarded edit tool remain a disclosed process deviation.
- The 013.1 board baseline is no longer reproducible after this unit's rendering change; DECIDED-2
  forbids recapture in this unit. It is a product follow-up.
- The card's move hint in its `aria-label` and the optimistic stage-limit rollback on an unrelated
  concurrent stage change are low product follow-ups.
- Acceptance item 8 is not waived or narrowed. No product source, pin file, evidence log, verdict or
  accepted-contract byte was changed by this record refactor.

## Record migration (2026-12-15)

Under the loop-align record rule, the 013.2 per-pass prose rows were moved verbatim out of
[`tasks.md`](tasks.md) into [`archive/0132-pass-ledger.md`](archive/0132-pass-ledger.md); the live
task ledger now carries one compact pointer row. This Gate Report is the single close record;
`loop/CURRENT.md` and `loop/VERIFIERS.md` point here. The accepted contract still names `tasks.md`
as its evidence ledger and was not rewritten. Rows for 013.0 and 013.1 remain unchanged
historical records.

## Next

013.2 is CLOSED. The loop-slim process is merged. No next unit is accepted; **Product Re-entry** is
the next human-selected step. Recorded candidates are the 013.1 board baseline version/re-capture,
the move-hint accessibility split, the optimistic stage-limit rollback, and Host Hook registration
(a process item in `loop/TODO.md`). No PRD or specification was created.
