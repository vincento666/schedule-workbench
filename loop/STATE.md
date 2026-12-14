# Loop Recovery Snapshot

Regenerated 2026-12-14 from `loop/CURRENT.md` and 013.2's contract section and ledger; earlier snapshots are verbatim in `loop/CURRENT-HISTORY.md`. Replace this checkpoint rather than appending a log.

## Current Checkpoint
- **Objective/contract:** unit **013.2 — moving a card, and the WIP limit** (contract `specs/013-board-view/spec.md`, accepted 2026-12-12 in ONE questionnaire round, `ask_afdbf4547030e4191695d635`). It is **OPEN and UNBUILT**; unit 013.1 is CLOSED and committed as `14b0633` (no push, no deploy), re-measured green on that tree. `loop/CURRENT.md` wins over this checkpoint.
- **The human's rulings that bind 013:** DECIDED-1 the WIP limit is ONE optional `wipLimit` field on the stage; DECIDED-2 the board gets its OWN visual baseline and the locked 002 PNGs are never re-captured or modified; DECIDED-3 T2 is TWO bounded units. The three post-acceptance rulings of 2026-12-13 are in the ledger.
- **The human's rulings of 2026-12-14:** unit 013.2 opens; the two reserved items stay as written (the `## 013-board-view` verifier section repeats the Global gates table, and the 2026-12-13 archive entry measures a tree the refactor pruned); **no Active Lessons prune** — measured, ZERO lessons meet DECIDED-1, so 013.2's Compound Gate routes any lesson elsewhere and writes no Active block without asking.
- **Remaining problems / risks / gates:**
  - Active Lessons stand at 12 blocks and 21954 B of 22000; an Active write would need a human-ordered prune.
  - Item 7's 002 sub-clause's mutation proof stays **WAIVED, not met** (013.1's); the locked PNGs stay byte-identical but become non-reproducible once the board tab exists (DECIDED-2).
  - `loop/check-loop.py` raises a `SyntaxWarning` on every run including green ones; that file belongs to the closed harness unit and is NOT changed here.
  - **Environment discipline.** **3210 is the human's UAT dev server: OBSERVE ONLY**. **3211 must be free before and after every Playwright run**; the e2e gates run **SERIALLY**; while a Builder runs the Orchestrator runs no Playwright.
- **Evidence location:** `specs/013-board-view/tasks.md` and `specs/013-board-view/evidence/` (28 files, 013.1's).
- **Next bounded action:** dispatch the Builder for 013.2 round 1 — preflight, the `tdd` skill, the pins before the write, and the two mandatory mutations (one writing `assigneeId` and `timelineRank` alongside `stageId`, one making `addStage` drop the new stage field).
