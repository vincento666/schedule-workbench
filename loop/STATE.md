# Loop Recovery Snapshot

Regenerated 2026-12-13 from `loop/CURRENT.md` and 013.1's contract and ledger; the pre-refactor snapshot is
verbatim in `loop/CURRENT-HISTORY.md`. Replace this checkpoint rather than appending a log.

## Current Checkpoint
- **Objective/contract:** unit **013.1 — the board view, read-only** (contract `specs/013-board-view/spec.md`,
  accepted 2026-12-12 in ONE questionnaire round, `ask_afdbf4547030e4191695d635`). It is **BUILT and carries a
  Checker verdict and a Reviewer verdict; it is NOT yet committed.** `loop/CURRENT.md` wins over this checkpoint.
- **The human's rulings that bind 013:** DECIDED-1 the WIP limit is ONE optional `wipLimit` field on the stage;
  DECIDED-2 the board gets its OWN visual baseline and the locked 002 PNGs are never re-captured or modified;
  DECIDED-3 T2 is TWO bounded units — 013.1 the read-only board, 013.2 the move plus the limit. The three
  POST-ACCEPTANCE rulings of 2026-12-13 (Ruling 1 item 7's 002 sub-clause's proof is **WAIVED, not met**; Ruling 2
  item 5's parenthetical is CORRECTED; Ruling 3 `actualMinutes: 0` keeps rendering 「0 分钟」) are in the ledger.
- **Independently verified completion so far:** Builder round 0 BUILT → **Checker round 1 FAILED /
  REPAIRABLE_FAILURE** → the human's three rulings → Builder repair round 1 → **Checker round 2 ALL GREEN /
  SATISFIED_CANDIDATE** → repair round 2 re-anchored the 14 round-0 mutation proofs on the FINAL pin file →
  **Checker round 3 (narrow) ALL GREEN** → **Reviewer trust audit PASS, risk MEDIUM**, whose fourth Minor
  (`goal_gate` / `next` lag) drew a first incremental review's **BLOCK**; it is corrected and
  re-reviewed over the changed lines alone.
- **Remaining problems / risks / gates:**
  - The locked 002 PNGs stay byte-identical but become **non-reproducible** once the board tab exists — disclosed
    by DECIDED-2; no pin claims otherwise. Acceptance item 7's 002 sub-clause's mutation proof stays **WAIVED, not
    met**; its green rests on three independent facts (the standing `git diff --exit-code` gate on the 002
    screenshots exits 0, the PNGs' mtime predates this unit, and the capture configs are separate files).
  - **Environment discipline.** **3210 is the human's UAT dev server: OBSERVE ONLY** — never start, stop or
    restart it. **3211 must be free before and after every Playwright run**; the e2e gates run **SERIALLY**.
- **Evidence location:** `specs/013-board-view/tasks.md` — the 013.0 contract-acceptance and post-acceptance-rulings
  rows, the 013.1 candidate row and the repair-round rows; the archived mutation evidence is
  `specs/013-board-view/evidence/`.
- **Next bounded action:** the re-review of the changed lines after the first incremental review's BLOCK, then
  `checker` / `reviewer` / `review_fingerprint` into `loop/CURRENT.md`, then the local commit (no push, no deploy)
  and the post-commit re-measurement. Unit 013.2 opens only after 013.1 closes.
