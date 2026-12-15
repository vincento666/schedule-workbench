# Loop Recovery Snapshot

Regenerated 2026-12-15 from `loop/CURRENT.md` and 013.2's contract and ledger; earlier snapshots are
verbatim in `loop/CURRENT-HISTORY.md`. Replace this checkpoint rather than appending a log.

## Current Checkpoint

- **Objective/contract:** unit **013.2 — moving a card, and the WIP limit** (contract
  `specs/013-board-view/spec.md`, accepted 2026-12-12, `ask_afdbf4547030e4191695d635`). It is
  **BUILT, Checker round 3 ALL GREEN / SATISFIED_CANDIDATE, Reviewer round 2 PASS (MEDIUM risk,
  Goal trust PASS) and Goal Gate SATISFIED 2026-12-15**; it is **CLOSING and not yet committed**.
  Unit 013.1 is CLOSED and committed as `14b0633`. `loop/CURRENT.md` wins over this checkpoint.
- **The human's rulings that bind 013.2:** DECIDED-1 the WIP limit is ONE optional `wipLimit` field
  on the stage; DECIDED-2 the board owns its own visual baseline and the locked 002 PNGs are never
  re-captured; DECIDED-3 T2 is two bounded units. The human ruled that setting/clearing `wipLimit`
  does not join the undo stack in this unit and is carried as a Product Re-entry candidate. The
  Active-lessons prune order of 2026-12-14 found ZERO qualifying lessons; the Compound Gate
  promoted no new lesson.
- **What closes the unit:** the first Reviewer round blocked acceptance item 8 because the final
  pin files lacked re-anchored mutation proofs. Fourteen proofs (`MC4`–`MC8`, `ME1`–`ME9`) were
  re-run and archived in `specs/013-board-view/evidence/0132-final-mutations/`; Checker round 3
  independently re-derived both mandatory mutations and re-ran the full suite; Reviewer round 2
  returned PASS. The durable rows are in `specs/013-board-view/tasks.md`.
- **Limits carried:** host-hook registration remains deferred in `loop/TODO.md`; the two repair-round
  writes that bypassed the guarded edit tool remain a disclosed process deviation; the 013.1 board
  baseline is no longer reproducible under DECIDED-2; the card's move-hint aria-label and the
  optimistic stage-limit rollback are low product follow-ups. None is an acceptance failure.
- **Remaining process:** local closing commit; post-commit verification; then merge
  `hygiene/loop-slim` into `main`, preserving this closure in the merged CURRENT and archiving this
  STATE snapshot. No push or deploy.
- **Environment discipline:** **3210 is the human's UAT dev server: OBSERVE ONLY.** **3211 must be
  free before and after every Playwright run**; the e2e gates run **SERIALLY**.
- **Evidence location:** `loop/CURRENT.md`, `specs/013-board-view/tasks.md`,
  `specs/013-board-view/evidence/`, and `specs/013-board-view/spec.md`.
- **Next bounded action:** the local 013.2 closing commit, then the post-commit check and the
  `hygiene/loop-slim` merge.
