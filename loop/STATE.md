# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** unit **011.3 — the timeline's landing ghost** (contracted 2026-10-26 in `specs/011-gantt-time-axis/spec.md`'s
  section "The human's 2026-10-24 request — units 011.3 and 011.4"). The unit is **CLOSED** at its Goal Gate (**SATISFIED 2026-11-18**;
  `state: UNIT_011_3_CLOSED`, `base: fd6de4f`). The **verification-hygiene** unit remains **CLOSED** (SATISFIED 2026-11-16; its acceptance
  item 13 is MET under the human's observed-state ruling, not waived). Machine status, verdicts, fingerprint and the next action live in
  `loop/CURRENT.md`, which wins over this checkpoint.
- **Independently verified completion.** The Checker's round 4 returned **ALL GREEN / SATISFIED_CANDIDATE** (risk medium; 0 Blocker /
  0 Major / 0 medium / 1 low — the low one a RECORD-level pointer defect, closed in the ledger row it sits in). Its decisive gate was
  re-run ALONE: the FULL Playwright suite **314 collected / 314 passed / 0 failed**, exit 0 — plus the 8 focused 011.3 pins, the whole
  `e2e/timeline-view.spec.ts` file (42), the a11y timeline pins (2), the three typechecks, `build:gate`, `openspec validate --specs`, the
  stray-artifact and distDir gates, the 002 baseline PNGs, the SEVEN product/ledger anchor md5s, and BOTH Objective Acceptance blocks
  byte-identical
  (`2e9716f74f2d2810beab49f757b0aa4c` and `a52af65cd42023ae2dd4e50a1e0c20d5`). The Reviewer's trust audit returned **PASS** (six findings,
  all non-blocker) and its incremental audit over repair round 3's changed lines returned **PASS** (two new low findings).
- **Governing decisions.** The ghost's placement comes from the SAME resolution the drop uses (`resolveTimelineTarget` +
  `timelineDragResult` with the selected tier) and never from dnd-kit's `over`; the label is the only place the exact landing minute can be
  read, so its legibility is a PINNED acceptance item, not prose — the label's own computed styles measure **16.8300:1** (light) and
  **15.6264:1** (dark), opaque in both, and the pin proves the theme really switched by asserting the two readings differ. The Reviewer's
  suggested fix was measured and **REJECTED** (1.99:1 light, 1:1 dark). The truth layer moved through EXACTLY ONE archived proposal
  (+21/−0, no scenario weakened or deleted).
- **Remaining problems, risks and gates.** **F-6 stays OPEN** (a hypothetical future `pointer-events:none` overlay painting above the label
  would still evade the hit-test criterion) and is **not** claimed closed. **I-1 is the HUMAN's call** (questionnaire
  `ask_4c3b8a299ffe5468e9706a80` is OPEN: the label's filled-accent identity — keep the surface fill + accent ring, or a solid accent fill,
  which the Reviewer measured at 4.79:1 light / 7.06:1 dark); until it is answered the current scheme stands and the closure does not
  depend on the answer. **I-2** (the WCAG 2.0 versus 2.1 threshold constants) does not change the verdict on this palette and was not
  changed. The evidence directory `/tmp/swb-ctx/0113-evidence/` is **EPHEMERAL** and not in the repo — the ledger's md5s and red lines are the
  durable substitute. 3210 was observed only (no listener, PID 53795 absent) and never started, stopped or restarted; 3211 was confirmed
  free before and after every Playwright run.
- **Evidence location:** `specs/011-gantt-time-axis/tasks.md` — the rows "011.3 — the timeline's landing ghost", "011.3 Checker round 1 and
  the repair round", "011.3 Checker round 2 and the second repair round", "011.3 Reviewer trust audit and the third repair round" and
  "011.3 — the timeline's landing ghost — the unit's Goal Gate". The Checker's and Reviewer's own reports are under `/tmp/verify-0113-round4/`
  and `/tmp/verify-0113-review/` (ephemeral); the per-round verdicts are in the commit message that closes the unit.
- **The Active Lessons** measure **23755** against the cap of **24000** (the harness's own `${#body}` measure), in **23** blocks, and the
  section is untruncated. The `## Candidate Inbox` is **empty**: this unit's candidates were harvested from the role outputs and digested
  into the root `AGENTS.md` and the Active section, with one-line pointers in `loop/LESSONS-ARCHIVE.md`.
- **Next bounded action:** open the pointer's transition INTO **unit 011.4 — the user-controlled, persisted row order** (contracted
  2026-10-26): `current_unit: 011.4`, `state: UNIT_011_4_BUILDER`, `base` → 011.3's closing commit, and the three verdict fields CLEARED
  (which unfreezes the product write surface) — then run the house's TDD preflight and dispatch the Builder. 011.3's landing-ROW indication
  belongs to 011.4 and was **NOT** delivered here. Direction 2's T1 follows. No push, no deploy.

Replace this checkpoint rather than appending a progress log.
