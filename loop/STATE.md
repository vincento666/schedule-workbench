# Loop Recovery Snapshot

Regenerated 2026-12-12 from `loop/CURRENT.md` and unit 012.1's contract and ledger; the pre-refactor
snapshot is verbatim in `loop/CURRENT-HISTORY.md`. Replace this checkpoint rather than appending a
progress log.

## Current Checkpoint
- **Objective/contract:** unit **012.1 — the team dimension, modelled but not enforced**
  (`specs/012-team-dimension-model/spec.md`, accepted 2026-11-20). **CLOSED at the Goal Gate (SATISFIED
  2026-12-12)**, committed on `main` as `4ea11d1` and post-commit verified. Units 011.3, 011.4 and the
  verification-hygiene unit are CLOSED. Machine status, verdicts, fingerprint and the next action live in
  `loop/CURRENT.md`, which wins over this checkpoint.
- **The human's rulings that bind it:** the three Contract Gate decisions of 2026-11-20
  (`ask_5d273e486152c3adcc71ae49`: DECIDED-1 the turn-on writes the first member, name typed by the human
  with default 我, and the four stages in one pass; DECIDED-2 `admin` / `member` / `guest` stored and never
  consulted, project-level visibility out of scope; DECIDED-3 no stage-list versioning now —
  concurrent-Agent idempotency belongs to T3), and the post-acceptance waiver of 2026-12-10: the path where
  the human deletes ALL FOUR default stages, turns the dimension off and turns it on again is **WAIVED, NOT
  MET** — it is not "item 3 is met", the contract's acceptance text is byte-unchanged, and no pin claims it.
- **Direction 2's shape** is the human's ruling of 2026-10-24 (`loop/RATIONALE.md`): T1 to T4 materialize as
  `specs/012-*` to `specs/015-*`, and the PRD file stays in another line's untracked `docs/prd/` directory —
  READ-ONLY, never modified, staged or committed. 012 is T1; T2, T3 and T4 are not opened.
- **The chain that closed it:** Builder round 2 → Checker round 1 FAILED / REPAIRABLE_FAILURE (every gate
  green; 3 Major + 4 Minor in the evidence record and the pins' falsifiable range) → repair round 1 →
  Checker round 2 ALL GREEN → repair round 2 → Checker round 3 ALL GREEN → Reviewer trust audit PASS →
  Goal Gate SATISFIED. Two repair rounds; `max_attempts: 3 per failing behavior` was never reached. No
  product source and no pin changed in the closing write.
- **Disclosed gaps (1) to (16)** stay disclosed in the ledger; the contract's acceptance text is
  byte-unchanged.
- **Environment discipline:** 3210 is the human's UAT dev server — OBSERVE ONLY, never start, stop or
  restart it. 3211 must be free before and after every Playwright run, and the e2e gates run SERIALLY in
  one worktree (a concurrent run rebuilds the shared `.next-e2e` and the victim fails in bulk with
  `ECONNREFUSED ::1:3211`).
- **Evidence location:** `specs/012-team-dimension-model/tasks.md`.
- **Next bounded action:** propose the **T2 contract** (the board view and its swimlanes) and take it to
  the human's Contract Gate — no unit is opened until the human accepts a contract. No push, no deploy.
