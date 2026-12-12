# Loop Recovery Snapshot

## Current Checkpoint
- **Objective/contract:** unit **012.1 — the team dimension, modelled but not enforced** (contracted 2026-11-20 in
  `specs/012-team-dimension-model/spec.md`, `status: accepted`, `accepted_on: 2026-11-20`). The unit is
  **CLOSED at the Goal Gate (SATISFIED 2026-12-12)** and its candidate is on the working tree over base
  `021e4a1`, **not yet committed** (`state: UNIT_012_1_CLOSED`). **Unit 011.4 is CLOSED** (SATISFIED
  2026-11-20, committed as `021e4a1`) and 011.3 is CLOSED (SATISFIED 2026-11-18, committed as `97ffa4b`);
  the verification-hygiene unit remains CLOSED. Machine status, verdicts, fingerprint and the next action
  live in `loop/CURRENT.md`, which wins over this checkpoint.
- **Direction 2's shape is the human's ruling of 2026-10-24** (recorded in `loop/TODO.md`): the
  team-project-workbench PRD is Direction 2's product intent, T1 to T4 materialize as `specs/012-*` to
  `specs/015-*`, and the PRD FILE stays exactly where it is — another line's untracked `docs/prd/`
  directory, READ-ONLY, never modified, staged or committed, with this line correcting nothing in it.
  012 is T1; **T2 (the board view), T3 (the CLI / Agent identity) and T4 (metrics) are NOT opened by this
  unit**.
- **012.1's contract — nine objective acceptance items, all PROVED on the closing tree.** (1) the optional
  `members[]` with `schemaVersion` still 1 and no migration; (2) the optional `assigneeId`, an item without
  one rendering byte-identically in every existing view; (3) the four default stages seeded once and
  idempotently; (4) the one explicit turn-on action writing the first member and the four stages in one
  pass, and opening a workspace that never turned it on writing NOTHING; (5) member-id uniqueness and the
  dangling-`assigneeId` rejection that does not land the write; (6) removing the last member leaves no
  `members` field and leaves the seeded stages alone; (7) NOTHING enforced — `role` and `agent` stored and
  never consulted; (8) ONE spec source through EXACTLY ONE archived change proposal; (9) every claim
  pinned and proven red by a recorded, reverted mutation.
- **The human's rulings that bind this unit.** The three Contract Gate decisions of 2026-11-20
  (`ask_5d273e486152c3adcc71ae49`: DECIDED-1 the turn-on writes the first member, name typed by the human
  with default 我, and the four stages in one pass; DECIDED-2 `admin` / `member` / `guest` stored and never
  consulted, project-level visibility out of scope; DECIDED-3 no stage-list versioning now — concurrent-Agent
  idempotency belongs to T3). **And the post-acceptance waiver of 2026-12-10**: the path where the human
  deletes ALL FOUR default stages, turns the dimension off and turns it on again is **WAIVED, NOT MET** —
  it is not "item 3 is met", the contract's acceptance text is byte-unchanged, and no pin claims it.
- **The chain that closed it.** Builder round 2 built the candidate → **Checker round 1 FAILED /
  REPAIRABLE_FAILURE** (every gate green; 3 Major + 4 Minor, all in the truthfulness of the evidence record
  and the pins' falsifiable range) → Goal Gate CONTINUE → Builder repair round 1 closed F1–F7 → **Checker
  round 2 ALL GREEN / SATISFIED_CANDIDATE** (risk Minor) → Goal Gate CONTINUE again → Builder repair round 2
  closed N1–N4 → **Checker round 3 (narrow) ALL GREEN / SATISFIED_CANDIDATE** (risk Minor; 0/0/2/1) →
  **Reviewer trust audit PASS** (risk medium; GOAL_TRUST PASS; seven low findings, no blocker) → **Goal Gate
  SATISFIED**. Two repair rounds were used; `max_attempts: 3 per failing behavior` was never reached.
- **What the closing write changed.** The ledger row (the Reviewer's two non-blocker record corrections plus
  five disclosed follow-ups, gaps 12 to 16), the Goal Gate row, `loop/CURRENT.md`, this checkpoint,
  `loop/VERIFIERS.md` and the learning artifacts. **No product source and no pin changed**, so no new RED
  proof was required.
- **Environment discipline.** **3210 is the human's UAT dev server: OBSERVE ONLY** — never start, stop or
  restart it; record whether a listener exists and whether PID 53795 exists. **3211 must be free before
  and after every Playwright run**, and the e2e gates run **SERIALLY**: two concurrent e2e runs in this
  worktree share the `.next-e2e` distDir and the fixed e2e port, so one run's rebuild replaces the
  chunks the other is serving and the victim fails in bulk with `ECONNREFUSED ::1:3211` — which reads
  like a mass product defect. Run e2e gates ALONE, and never judge a verdict on a run that overlapped
  another.
- **Evidence location:** `specs/012-team-dimension-model/tasks.md` — the Contract Gate row, the waiver row,
  the candidate row and the Goal Gate row. The rows for 011 are in 011's own ledger and are NOT rewritten.
- **Next bounded action:** run the house's **incremental Reviewer** over this closing write, then **commit**
  on `main` and run the post-commit verification (the full Playwright suite alone, the root suite, the three
  typechecks, `build:gate`, `openspec validate --specs`, the two Objective Acceptance md5s, and
  `git diff --exit-code` on the committed tree). No push, no deploy.

Replace this checkpoint rather than appending a progress log.
