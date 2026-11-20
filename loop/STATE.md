# Loop Recovery Snapshot

## Current Checkpoint
- **Objective/contract:** unit **011.4 — the user-controlled, persisted row order** (contracted 2026-10-26 in
  `specs/011-gantt-time-axis/spec.md`'s section "The human's 2026-10-24 request — units 011.3 and 011.4", Unit 011.4's
  paragraph). The unit is **CLOSED** — Goal Gate **SATISFIED 2026-11-20**, all eleven objective acceptance items proved
  on the closing tree (`state: UNIT_011_4_CLOSED`, `base: 97ffa4b`). **Unit 011.3 is CLOSED** (SATISFIED 2026-11-18,
  committed as `97ffa4b`); the verification-hygiene unit remains CLOSED (SATISFIED 2026-11-16). Machine status, verdicts,
  fingerprint and the next action live in `loop/CURRENT.md`, which wins over this checkpoint.
- **What 011.4 delivered.** The user can reorder the timeline's rows by hand and the order persists: ONE optional
  `timelineRank` field on the item (no `schemaVersion` bump, no migration), a rank-first row derivation, two reorder
  gestures (a block drag's vertical component and a row-title gesture), a per-item write serialization, and the item
  route's carry-forward so that no other write can strip the rank. Nine e2e pins, eleven recorded and reverted mutations
  (M1–M10 plus M4a/M4b), EXACTLY ONE archived change proposal.
- **The unit's eleven acceptance items.** (1) Only a manual gesture reorders. (2) A block drag's vertical component moves
  the row while its horizontal component still moves the time. (3) A vertical displacement of at most 8 CSS px changes only
  the time. (4) The row-title gesture reorders and leaves the item's time untouched. (5) The order persists across a
  reload. (6) An old workspace keeps the derived order and writes nothing until the user reorders. (7) ONE optional item
  field carrying the week AND the position. (8) The rank is scoped to the visible week — the first manual reorder
  materializes that week only. (9) 011.3's ghost shows the landing row and keeps the landing time. (10) No other surface's
  order changes. (11) Every claim is pinned and proven red by a recorded, reverted mutation.
- **The rounds.** Builder round 1 → the Checker's round 1 (ALL GREEN / SATISFIED_CANDIDATE, but its **F-2 was a real
  evidence gap** — no pin could falsify item 8(b)'s write scope, and the alternative remedy would have narrowed the
  claim to make the unit pass) → Goal Gate **CONTINUE** for ONE bounded repair round (the added discriminating assertion,
  the M10 mutation, the 19 line-number pointers converted to pin titles, the week-start coupling disclosed) → the
  Checker's round 2 (ALL GREEN / SATISFIED_CANDIDATE; it closed the open judgement out of tree — only the product source
  reverted on the FINAL pin file gives 8 failed / 1 passed) → the Reviewer's trust audit (**PASS WITH FINDINGS**, risk
  medium, GOAL_TRUST PASS, 0 Blocker / 0 Major / 0 medium / 3 low, all three record/evidence hygiene) → Goal Gate
  **SATISFIED**. The per-round verdicts and the evidence each role re-derived are in the closing commit's message; the
  durable record is the ledger row "011.4 — the timeline's user-controlled, persisted row order — the unit's Goal Gate".
- **The gates this unit rests on** (the Checker's round-2 run, measured on the tree the unit's product source is in): the
  FULL Playwright suite **323 passed** alone, the timeline spec **51 passed** (011.3's contrast and occlusion pins still
  green), the root suite **32 files / 217 tests**, the three typechecks, `build:gate`, `openspec validate --specs` **4/4**,
  the 002 baseline, and BOTH Objective Acceptance blocks unchanged (`2e9716f74f2d2810beab49f757b0aa4c` and
  `a52af65cd42023ae2dd4e50a1e0c20d5`). **The Reviewer did not re-run these in the real tree** — its own execution was out
  of tree, on the focused 011.4 pins only — and it did not re-run M2…M10 itself.
- **The disclosed gaps** (they live in the ledger row and are not restated here): the reorder's own undo is implemented but
  unpinned; the cross-week drag does not arise (the axis IS the visible week); the 8 px threshold is pinned against the
  current CSS geometry; the write serialization covers a single browser session; the pins' expected rank week is coupled to
  the seed's week start; the pins' visible week is the browser's current week while the seeds are pinned to fixed
  dates (2026-07-22 … 2026-08-03); the write serialization's own behaviour is unpinned and its `Map` is never pruned.
- **Governing decisions.** `max_attempts: 3 per failing behavior` was never reached (one repair round was used); nothing is
  waived and no criterion is narrowed; on exhaustion the contracted outcome is WAITING_HUMAN with failing evidence.
- **Environment discipline.** **3210 is the human's UAT dev server: OBSERVE ONLY** — never start, stop or restart it;
  record whether a listener exists and whether PID 53795 exists. **3211 must be free before and after every Playwright
  run**, and the e2e gates run **SERIALLY**: two concurrent e2e runs in this worktree share the `.next-e2e` distDir and the
  fixed e2e port, so one run's rebuild replaces the chunks the other is serving and the victim fails in bulk with
  `ECONNREFUSED ::1:3211` — which reads like a mass product defect. Run e2e gates ALONE, and never judge a verdict on a
  run that overlapped another.
- **Evidence location:** `specs/011-gantt-time-axis/tasks.md` — 011.4's two rows are there (the evidence row and the Goal
  Gate row); the rows for 011.3 and for 011.1 / 011.2 / 011.5 are already there and are NOT rewritten.
- **The Active Lessons** measure **23755** against the cap of **24000** (the harness's own `${#body}` measure), in **23**
  blocks, and the section is untruncated. The `## Candidate Inbox` is **empty**; 011.4's two candidates were digested on
  2026-11-20 into the root `AGENTS.md`, with one-line pointers in `loop/LESSONS-ARCHIVE.md`. Only **245** bytes of headroom
  remain, so the NEXT lesson would sit close to the truncation edge — a prune is the human's to order, not this line's.
- **Next bounded action:** Direction 2's T1 as `specs/012-*` — open Direction 2 and take its **CONTRACT GATE**. Read the
  team-project-workbench PRD's T1 section and its two open items in the PRD's §13 (the PRD file is another line's untracked
  `docs/prd/` directory: READ-ONLY, never modified, staged or committed, and this line corrects nothing in it), draft
  `specs/012-*/spec.md` plus its `openspec/changes/012-*/` increment, and put those two decisions to the human as ONE
  questionnaire. When the contract is accepted, open the pointer's transition into that unit and dispatch its Builder.
  No push, no deploy.

Replace this checkpoint rather than appending a progress log.
