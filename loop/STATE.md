# Loop Recovery Snapshot

Regenerated 2026-12-14 from `loop/CURRENT.md` and 013.1's contract and ledger; earlier snapshots are verbatim in `loop/CURRENT-HISTORY.md`. Replace this checkpoint rather than appending a log.

## Current Checkpoint
- **Objective/contract:** unit **013.1 — the board view, read-only** (contract `specs/013-board-view/spec.md`, accepted 2026-12-12 in ONE questionnaire round, `ask_afdbf4547030e4191695d635`). It is **BUILT, verified, COMMITTED locally as `14b0633` (no push, no deploy)** and re-measured green on that tree; the loop-harness refactor is merged as `d939d73`. `loop/CURRENT.md` wins over this checkpoint.
- **The human's rulings that bind 013:** DECIDED-1 the WIP limit is ONE optional `wipLimit` field on the stage; DECIDED-2 the board gets its OWN visual baseline and the locked 002 PNGs are never re-captured or modified; DECIDED-3 T2 is TWO bounded units — 013.1 read-only, 013.2 the move plus the limit. The three post-acceptance rulings of 2026-12-13 are in the ledger.
- **Independently verified completion:** Checker round 1 FAILED / REPAIRABLE_FAILURE → the human's three rulings → repair round 1 → Checker round 2 ALL GREEN → repair round 2 re-anchored the 14 round-0 mutation proofs on the FINAL pin file → Checker round 3 (narrow) ALL GREEN → Reviewer trust audit PASS, risk MEDIUM → the first incremental review of the closure writes returned BLOCK (corrected; its re-review was lost to a cancellation, so it carries no verdict) → the post-landing incremental review PASS.
- **Post-commit re-measurement on `14b0633`:** root test, the three typechecks, `openspec validate --specs`, the full serial Playwright run (347 passed), `build:gate`, both tracked write-isolation rows, no stray artifacts, distDir restore, the 002 baseline, the board's own baseline, the checker in both modes and the hooks self-test — all green.
- **Remaining problems / risks / gates:**
  - Item 7's 002 sub-clause's mutation proof stays **WAIVED, not met**; the locked PNGs stay byte-identical but become non-reproducible once the board tab exists (DECIDED-2).
  - Two human-reserved items stand: the `## 013-board-view` verifier section repeats the Global gates table, and the 2026-12-13 archive entry measures a tree the refactor pruned.
  - Active Lessons stand at 21954 B of 22000 — the next lesson write needs a human-ordered prune.
  - **Environment discipline.** **3210 is the human's UAT dev server: OBSERVE ONLY**. **3211 must be free before and after every Playwright run**; the e2e gates run **SERIALLY**.
- **Evidence location:** `specs/013-board-view/tasks.md` and `specs/013-board-view/evidence/` (28 files).
- **Next bounded action:** open unit 013.2 on the human's word — its scope, acceptance items and RED/TDD plan are already in the accepted contract; re-point `loop/CURRENT.md` to that section and clear `checker` / `reviewer` / `review_fingerprint` before any product write.
