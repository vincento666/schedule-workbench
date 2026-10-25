# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** the **verification-hygiene change unit** at
  `specs/verification-hygiene/spec.md` — **ACCEPTED by the human on 2026-10-24, as drafted**
  (questionnaire `ask_de73b64763a43d627f9fa7ae`). The write surface is open for this unit's units
  (`loop/CURRENT.md` `status: contracted`), and the Objective Acceptance block (16 items) was not edited
  at acceptance — its md5 is `a52af65cd42023ae2dd4e50a1e0c20d5`.
- **Unit state: VH.1 is CLOSED — SATISFIED at its Goal Gate on 2026-10-24. VH.2 is BUILT, CHECKED,
  REVIEWED and its learning write is REVIEWED; its Goal Gate is WAITING on a human ruling about 011's
  contract.**
  `current_unit` is **VH.2** and `state` is `UNIT_VH_2_WAITING_HUMAN`.
- **VH.1's verdict chain (all roles, in order).** Builder `e48218c` (four e2e pins, each proven RED by a
  recorded, reverted mutation; the truth layer's date-level SPAN wording through the archive route; the
  Active Lessons prune rule at `f10c196`) → Checker round 1 **SATISFIED_CANDIDATE** (0 Major + 6 Minor) →
  the human's post-acceptance **RULING** on VH.1.2's unsatisfiable phrase (`ask_204c2a21d344ac8bff3b0b48`,
  nothing relaxed) → Reviewer trust audit **PASS WITH FINDINGS** (0 Major + 6 Minor) → repair round 1
  `585bcfc` → incremental Reviewer 1 **PASS** (3 medium + 3 low) → repair round 2 `98ba0c6` (a
  reproducible FALSE GREEN and a field set that missed every write's `version`/`updatedAt` bump) →
  incremental Reviewer 2 **PASS** (1 medium + 5 low) → repair round 3 `fbe39cd` (the prototype-chain guard
  and the request-log coupling) → incremental Reviewer 3 **PASS** (2 medium + 3 low), dispositioned at
  `330b5a6` → the Compound Gate's eight Candidate Inbox entries → the learning write's incremental Reviewer
  **PASS WITH FINDINGS** (1 medium + 6 low), dispositioned at `51c6520`.
- **VH.2's verdict chain (all roles, in order).** Builder `937cece` (four bounded fixes, each with an
  observable RED; the controlled-revert path **REFUTED** with recorded evidence; ONE archived truth
  proposal `2026-10-24-verification-hygiene-vh2`; no truth scenario weakened or deleted) → Checker round 1
  **SATISFIED_CANDIDATE** (risk medium, 2 medium + 4 low), dispositioned at `578e358` → repair round
  `b38a25c` (the tier commit narrowed to a real ACTIVATION via a window capture-phase `click`, two new
  pins, and the honest disclosure that the pre-repair file would have kept the existing pin GREEN) →
  Reviewer trust audit **PASS WITH FINDINGS** (risk medium, **1 Major** + 2 medium + 3 low) → the
  Orchestrator's dispositions of F1–F5 (the ledger's stale mechanism sentence, its unbound gate counts and
  the repair row's over-broad "no `loop/` file changed" are corrected; the `data-tier-option` namespacing
  cost and the recurring "a count without a tree label" signal became `loop/TODO.md` backlog rows) →
  the Compound Gate's three new Candidate Inbox entries, one 2026-10-21 inbox candidate marked partly
  FALSIFIED, and the learning write now in front of the incremental Reviewer.
- **Why VH.2's Goal Gate cannot close yet (the Reviewer's F6).** Acceptance item 13 requires the full
  Playwright suite to be green on the final tree. On the final tree it is **306 collected / 305 passed /
  1 failed**, and the red is the e2e test "011.1 timeline: the view opens on the current day"
  (`Expected 388 / Received 544 / difference 156`) — a CLOSED unit's pin. The Reviewer PROVED the failure
  pre-dates VH.2 (identical numbers with the pre-repair product file AND with the pre-VH.2 base file) and
  MEASURED the mechanism: scrollWidth 2808 (a 120 px label column + 7 × 384 px day segments), clientWidth
  660, maxScrollLeft 2148, a desired scroll of 6 × 384 = 2304 for a Sunday (index 6), an overhang of
  exactly 156 px. 011's promise that "the current day is at the left edge of the viewport" is therefore
  geometrically UNSATISFIABLE when today is the LAST visible day — Saturday (index 5, 1920 ≤ 2148) is
  fine, which is why the suite was green on 2026-10-24. This is a human RULING against a closed unit's
  contract, not a defect of this unit, and it cannot be fixed inside VH.2.
- **VH.2's four fixes, as they stand.** (1) the settings surface gives each field its OWN error state and
  its OWN `role="alert"` element, so one field's successful commit no longer clears the other's visible
  error; (2) the a11y gate scans the EMPTY timeline and the serious `scrollable-region-focusable`
  violation is gone (the scrollport is focusable) while the populated scan stays green, with no new string
  added; (3) the tier control answers the FIRST click after a dnd-kit drag ends, because the commit rides
  the browser's own ACTIVATION semantics — a right-click dispatches no `click` and a press dragged away
  clicks the common ancestor, so neither switches the tier; (4) the unchecked `Object.entries` downcast is
  gone — `WEEK_START_OPTIONS` derives from the runtime list `WEEK_STARTS` in `web/app/lib/week-start.ts`.
  VH.2b: the controlled-revert promise HOLDS under the attempts made (a server refusal, a second
  consecutive identical refusal and a transport failure), because react-dom 19.2.8 restores a controlled
  `<select>`'s own value from the prop at the end of the change event (`restoreStateOfTarget` →
  `case "select"` → `updateOptions`) with no re-render involved — it is **refuted, not verified forever**,
  and the transport-failure path (no inline error, an unhandled `TypeError`) is a disclosed backlog row.
- **Acceptance integrity.** 011's items 1–14 were MET **at 011's own Goal Gate** and were NEVER narrowed: the
  Objective Acceptance block is byte-identical (`2e9716f74f2d2810beab49f757b0aa4c`) from `ddaf555` onward.
  **Two of them are RED on the CURRENT tree** — item 12's full-suite clause and item 3's "the view opens scrolled
  to the current day" — and that is exactly the F6 failure recorded above; it is recorded as **UNMET, not waived**.
  The hygiene contract's own block is byte-identical (`a52af65cd42023ae2dd4e50a1e0c20d5`) from acceptance onward. The
  human's VH.1.2 phrase is carried as a post-acceptance RULING, never as a change to a criterion.
- **The human's 2026-10-24 rulings (questionnaire `ask_30f385d083882597f507623d`, option a on all
  three).** (1) The team-project-workbench PRD
  (`docs/prd/2026-10-20-team-project-workbench-prd.md`) is **accepted as Direction 2's product
  intent**. (2) Direction 2's T1–T4 materialize as **`specs/012-*` … `specs/015-*`**, and the PRD file
  itself stays **untouched** in another line's untracked `docs/prd/` directory. (3) The **hygiene debt is
  cleared FIRST, as an independent unit**, and only then does Direction 2's T1 open.
- **Pending human decisions.** (1) **The 011 Sunday ruling and its ownership** (`ask_9d5328e87be55ac00847547d`,
  unanswered): read the promise as "as far left as the axis can reach" (recommended — no product change; the
  truth wording is corrected and the old pin derives its expectation from the surface under test), or fix
  the product (trailing scroll space, which collides with the accepted "the seven day segments together are
  the whole axis" scenario), or record a WAIVER (the suite stays red and item 13 stays unmet); plus whether
  the change belongs to this unit or to a separate bounded unit. (2) **The Active Lessons' first prune** —
  the section is at 23873 B against the 24000 B cap, so VH.1's eight and VH.2's three lessons stay in the
  Candidate Inbox (nothing deleted, nothing promoted, nothing truncated); the overflow has now been surfaced
  **four times** — `ask_0cf2219e510c16902e0d8366` and `ask_3ea47816607f3c8ba4616231` (both named in VH.1's Goal
  Gate row, which counted two at its own closure), then `ask_e829198fabbc21dda9ad1216`, then the consolidated
  `ask_cb260b61986b376207d2a678` — and **no order has arrived**, so the fallback stands and the count is recorded
  in this unit's ledger too (the VH.2 Compound Gate row)
  with the measured scopes (scope one 23849 B / 151 B of headroom, scope two 23231 B / 769 B, scope two
  recommended; the bounded-probe-window rule is the next prune cycle's candidate). (3) **The 011.3 / 011.4
  Contract Gate** — the criteria are drafted and four of the six questions are answered; the two still open
  are the first re-order's MATERIALIZATION SCOPE (recommended: write only the affected week) and the
  VERTICAL DISPLACEMENT THRESHOLD (recommended: 8 px, matching dnd-kit's activation threshold and
  `TIMELINE_GRID_STEP_PX`). The execution order is VH.2 → 011.3 → 011.4 → Direction 2 T1.
- **The gates on the current tree (measured at the tree the Reviewer audited, `b38a25c`).** Root vitest
  32 files / 217 tests; three typechecks exit 0; `build:gate` exit 0; `openspec validate --specs` 4 passed;
  the write isolation clean; no stray artifacts; the distDir restored; the 002 baseline byte-identical; the
  full Playwright suite **306 collected / 305 passed / 1 failed** (the disclosed 011.1 red); **3210 =
  PID 53795 untouched**; 3211 free before and after every run. `docs/` is another line's untracked
  directory — read-only, never modified, staged or committed by this line.
- **Harness facts on record.** The context pack's total budget is 96000 B and the Active Lessons cap
  24000 B. The prune rule EXISTS (2026-10-24, at the top of the Active Lessons section in
  `loop/LESSONS.md`; the human ruled that introducing it deletes no lesson and the cap was NOT raised).
  The section is at **23873 B / 23871 characters** — 127 B of headroom — and it is byte-identical after
  this unit's learning writes, so every new lesson went to the Candidate Inbox, which the pack does not
  emit and which therefore cannot truncate. The `split_scope` manifest defect, the gate-log overwrite, the
  fingerprint's untracked-file stream and the "child turn without a verdict" gap stay deferred in
  `loop/TODO.md`.
- **Process notes.** Fingerprints are handoff-carried and are NOT written into the evidence file — the
  ledger row for a reviewed surface names the fingerprint's presence, never its value. The fingerprint's
  order is fixed: write the pointer first, compute it, write the field LAST. Gate commands get an explicit
  `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`; `cmd | tail && echo OK`
  takes tail's exit code and is banned. One Orchestrator per worktree writes `CURRENT.md` / `STATE.md`
  / `VERIFIERS.md` / learning artifacts. A background child turn can end WITHOUT its verdict while
  reporting `succeeded` — the Orchestrator must check for the report block itself. The truth-layer archive
  route has TWO traps (revert the truth file FIRST, re-paste `## Purpose` by hand) and is RE-RUNNABLE from
  the committed tree. A ledger cell must never carry a literal pipe; prefer a pipe-free command form. A
  pointer to a test or a symbol is cited by TITLE or SYMBOL, never by a line number, unless it is bound to
  the commit it was measured on. A count in an evidence record is a claim about the tree it was measured
  on, and must be labelled with that tree.
- **Evidence location:** `specs/verification-hygiene/tasks.md` for this unit; slice 9's evidence stays
  in `specs/011-gantt-time-axis/tasks.md`, and the re-entry review that routed the candidates is
  `.omx/drafts/2026-10-23-slice-011-product-reentry.md` (`ad5007d`).
- **Next bounded action:** **the human's ruling on 011's Sunday promise** (the one item that blocks this unit's
  Goal Gate), and — already done and reviewed — the Compound Gate's learning write, whose incremental Reviewer
  returned **PASS WITH FINDINGS** (risk low, 1 medium + 4 low) with all five findings dispositioned. When the ruling
  lands, VH.2's Goal Gate can be recorded (SATISFIED if the suite turns green on the final tree, WAITING_HUMAN
  with the failing evidence if it does not). After this unit closes, the human's 2026-10-24 request continues:
  **011.3** (the landing ghost with a visible `HH:mm–HH:mm` label, preview = commit) and **011.4** (a
  user-controlled, persisted row order — only a human gesture changes it, never an earlier start time), then
  Direction 2's Open Loop alignment. No push, no deploy.

Replace this checkpoint rather than appending a progress log.
