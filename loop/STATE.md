# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** the **verification-hygiene change unit** at
  `specs/verification-hygiene/spec.md` — **ACCEPTED by the human on 2026-10-24, as drafted**
  (questionnaire `ask_de73b64763a43d627f9fa7ae`). The write surface is open for this unit's units
  (`loop/CURRENT.md` `status: contracted`), `current_unit` is **VH.1**, and the Objective Acceptance
  block (16 items) was not edited at acceptance — its md5 is `a52af65cd42023ae2dd4e50a1e0c20d5`.
  **VH.1 is BUILT at `e48218c`** ("hygiene: pin what the truth layer promises") and the independent
  Checker's round 1 returned **SATISFIED_CANDIDATE** — 0 Major in the candidate's own surface and 6
  Minor, all dispositioned; the single Major was the Orchestrator's own uncommitted write to 011's
  contract, since committed. The human ratified a **post-acceptance RULING** on VH.1.2's unsatisfiable
  phrase (questionnaire `ask_204c2a21d344ac8bff3b0b48`): it is read as "the date becomes tomorrow and
  the end moves with it — both endpoints shift by the same number of days, the span's length in days is
  unchanged, and the change is undoable", because the literal reading (each endpoint advances by
  exactly one calendar day) cannot be satisfied by any implementation. **No criterion was relaxed.** Slice
  9 (**011 Gantt Time Axis**) is **CLOSED** at its Goal Gate (2026-10-23) — SATISFIED WITH TWO HUMAN
  WAIVERS — and the pointer moved to this change unit because the human ordered the hygiene debt to
  be cleared first.
- **What the closed slice delivered (why the debt exists).** The timeline had two time axes that did
  not agree: the row axis carried a time and the column axis was seven separate cells with gutters,
  so a bar's width was not its duration. 011 gave the view **one continuous wall-clock axis** over
  the visible week — equal adjacent day segments, an undrawn tiered snapping grid that is ALSO the
  zoom — a title-bearing vertical axis, and the same axis now carries the **drag and the resize**:
  a timed bar's start follows the pointer with its duration preserved, the edge resize is
  tier-granular, and timed blocks (a `time_block` included) expose edge handles.
- **The verdict chain (all roles, in order).** Builder `acf74e4` → Checker round 1 **SATISFIED_CANDIDATE**
  (1 Major + 4 Minor) → the human's ruling on the Major → repair round 1 `f6a4c53` → the Orchestrator's
  ruling note `e8b94d4` → Checker round 2 **SATISFIED_CANDIDATE (0 Major + 5 Minor)**, which MEASURED the
  ruled behavior on the real UI → the Orchestrator's dispositions `1598205` → repair round 2 `f100638` →
  `839688b` → Checker round 3 **SATISFIED_CANDIDATE (0 Major + 4 Minor)** → the Orchestrator's
  post-verdict citation corrections `847166e` → **Reviewer trust audit PASS WITH FINDINGS (risk medium, 7
  findings)** → the dispositions `95dbe8f` → the human's two waivers → the Compound Gate's learning
  writes `8787dc9` → **two incremental reviews, both PASS WITH FINDINGS (risk low)** → the Goal Gate
  **SATISFIED** (`c51fa8a`) → the pointer `276337e` → the re-entry review `ad5007d` → the pointer
  `9258458`.
- **Governing decisions (the human's).** 挂钟拖拽 — a drag moves the START instant with the DURATION
  preserved; three tiers 1h / 30min / 15min, default 30min; the vertical axis carries the item's title;
  the view opens on today; the ticks are a drag grid and NOT a drawn ruler; the snap step follows the
  currently selected tier; the **multi-day span carve-out (2026-10-23)** — a timed item that spans
  MULTIPLE DAYS shifts as a whole BY WHOLE DAYS, acceptance item 5 governs a SINGLE-DAY timed bar and
  item 7 governs EVERY multi-day span, and a timed span's exact times stay editable through the
  tier-granular edge handles.
- **The two waivers (2026-10-23, questionnaire `ask_46540e78a0d137e7074c076e`).** (a) The narrowest
  bar's 2 CSS px grab affordance is **WAIVED, NOT MET** — the necessary consequence of acceptance item
  6, which REQUIRES the edge handles and is itself MET. Deferred to a later unit. (b) The house rule
  that a diff fingerprint never lives in the evidence file is **WAIVED for 011.1's two closed rows only**.
- **Acceptance integrity.** 011's items 1–14 are MET and were NEVER narrowed: the Objective Acceptance
  block is byte-identical (`2e9716f74f2d2810beab49f757b0aa4c`) from `ddaf555` onward, and both human
  rulings are recorded as a post-acceptance RULING and a post-acceptance WAIVER, never as a change to a
  criterion.
- **The human's 2026-10-24 rulings (questionnaire `ask_30f385d083882597f507623d`, option a on all
  three).** (1) The team-project-workbench PRD
  (`docs/prd/2026-10-20-team-project-workbench-prd.md`) is **accepted as Direction 2's product
  intent** — accepting it accepts its 15 capabilities, its T1–T4 cut, the phase-2 order
  (C-10 → C-15), §1.1/§1.2 and §7. (2) Direction 2's T1–T4 materialize as **`specs/012-*` …
  `specs/015-*`**, and the PRD file itself stays **untouched** in another line's untracked `docs/prd/`
  directory — this line does not correct it; the numbering correction rides on the materialization.
  (3) The **hygiene debt is cleared FIRST, as an independent unit**, and only then does Direction 2's
  T1 open — one contract must not carry two success predicates.
- **The unit (ACCEPTED as drafted, 2026-10-24).** Two bounded units, in order, each with its own
  RED→GREEN cycle, its own Checker round and its own Reviewer. **VH.1** — no product source: pin the
  rollover dialog's outside click, 改期明天 on a spanning item, 标记完成's preserved dates and a timed
  multi-day span's tier-granular edge resize (each mutation-proven red), correct the truth layer's
  date-level SPAN wording, write the Active Lessons prune rule (the human settled it: **the rule
  only — no Active Lesson is deleted**). **VH.2** — four bounded fixes (the settings surface's
  per-field error element, the empty timeline's axe scan and its `scrollable-region-focusable`
  violation, the tier control's first click after a drag, the unchecked `Object.entries` downcast)
  plus the controlled-revert question settled by REPRODUCTION (either fixed with a RED pin, or
  refuted with recorded evidence). The unit takes **no slice number** — 001–011 and 012–015 are
  reserved for slices.
- **The gates on 011's final tree (unchanged since the closure).** Root vitest 32 files / 217 tests;
  three typechecks exit 0; the full Playwright suite 296 passed; `build:gate` exit 0;
  `openspec validate --specs` 4 passed; the write isolation clean; no stray artifacts; the distDir
  restored; the 002 baseline byte-identical; **3210 = PID 53795 untouched**; 3211 free before and after
  every run. **No product code changed after `acf74e4`** — the two repair rounds touched the truth layer
  and the ledger only.
- **Remaining problems, risks and gates.** (1) **VH.1 is open and unbuilt** — the next bounded
  action. Its pins are characterization pins, so each one's RED is a recorded, reverted mutation; a
  pin that has never been red is not evidence. (2) **Direction 2 (team-project-workbench)** is
  accepted as product intent and ordered after this unit; it needs its own Open Loop alignment, its
  own spec (`specs/012-*` …) and its own Contract Gate — it does not inherit 011's contract or scope.
  (3) **Deferred backlog** (`loop/TODO.md`): the waived narrowest bar's grab affordance, the
  `nested-interactive` a11y finding, the four deferred engineering candidates, the Active Lessons'
  first application of the prune rule, the 011.1 fingerprint rows (waived, recorded only), and the
  two 011 rows this unit claims.
- **Harness facts on record.** The context pack's total budget is 96000 B and the Active Lessons cap
  24000 B. **The prune rule now EXISTS** (2026-10-24, written at the top of the Active Lessons
  section in `loop/LESSONS.md` by the Orchestrator as VH.1.6; the human ruled that introducing it
  deletes no lesson and the cap was NOT raised), so the section is at **23873 B — only 127 B of
  headroom** (the harness's own accumulation; re-measured at each pointer advance). The next Compound Gate's lessons will overflow it, and the rule says what happens
  then: the Orchestrator surfaces the overflow to the human in the same turn and never lets the
  harness truncate silently (the cut keeps the OLDEST bytes and drops the NEWEST lessons), and the
  first prune application is the human's to order. The `split_scope` manifest defect, the gate-log
  overwrite, the fingerprint's untracked-file stream and the "child turn without a verdict" gap
  stay deferred in `loop/TODO.md`.
- **Process notes.** Fingerprints are handoff-carried and are NOT written into the evidence file. Gate
  commands get an explicit `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`;
  `cmd | tail && echo OK` takes tail's exit code and is banned. One Orchestrator per worktree writes
  `CURRENT.md` / `STATE.md` / `VERIFIERS.md` / learning artifacts. A background child turn can end
  WITHOUT its verdict while reporting `succeeded` — the Orchestrator must check for the report block
  itself. The truth-layer archive route has TWO traps (revert the truth file FIRST, re-paste
  `## Purpose` by hand) and is RE-RUNNABLE from the committed tree. A ledger cell must never carry a
  literal pipe; prefer a pipe-free command form.
- **Evidence location:** `specs/verification-hygiene/tasks.md` for this unit; slice 9's evidence stays
  in `specs/011-gantt-time-axis/tasks.md`, and the re-entry review that routed the candidates is
  `.omx/drafts/2026-10-23-slice-011-product-reentry.md` (`ad5007d`).
- **Next bounded action:** the **Reviewer's trust audit** over VH.1's diff from base `af3264f` — the
  four mutation proofs, the truth layer's diff and the archived proposal, the prune rule as a learning
  write, and the diff fingerprint, all re-derived independently. Then the Compound Gate, then the Goal
  Gate, and only then VH.2. The two units the human added to slice 011 on 2026-10-24 (011.3 the
  landing ghost, 011.4 the user-controlled persisted row order) follow the hygiene package, and
  Direction 2's Open Loop alignment follows them. No push, no deploy.

Replace this checkpoint rather than appending a progress log.
