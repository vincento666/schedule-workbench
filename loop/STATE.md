# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** Slice 9 (**011 Gantt Time Axis**) under `specs/011-gantt-time-axis/spec.md`
  — **ACCEPTED by the human on 2026-10-23, as revised — and now CLOSED at the Goal Gate (2026-10-23).**
  State: **SLICE 9 SATISFIED AND CLOSED; unit 011.2 SATISFIED WITH TWO HUMAN WAIVERS.** 011.2 was the
  slice's LAST unit, so the slice closes with it. **No product write is authorized** (`loop/CURRENT.md`
  `status: draft`) until a new contract is accepted.
- **What 011 delivered.** The timeline (Gantt) view had two time axes that did not agree: the row axis
  carried a time (`rowLabel` → `HH:mm` / `M/D`) and the column axis was seven separate cells with 4px
  gutters, so a bar's width was not its duration. 011 gives the view **one continuous wall-clock axis** over
  the visible week — equal adjacent day segments, an undrawn tiered snapping grid that is ALSO the zoom, a
  title-bearing vertical axis — and the same axis now carries the **drag and the resize**: a timed bar's
  start follows the pointer with its duration preserved, the edge resize is tier-granular, and timed blocks
  (a `time_block` included) expose edge handles.
- **The verdict chain (all roles, in order).** Builder `acf74e4` → Checker round 1 **SATISFIED_CANDIDATE**
  (1 Major + 4 Minor) → the human's ruling on the Major → repair round 1 `f6a4c53` → the Orchestrator's
  ruling note `e8b94d4` → Checker round 2 **SATISFIED_CANDIDATE (0 Major + 5 Minor)**, which MEASURED the
  ruled behavior on the real UI → the Orchestrator's dispositions `1598205` → repair round 2 `f100638` →
  `839688b` → Checker round 3 **SATISFIED_CANDIDATE (0 Major + 4 Minor)** → the Orchestrator's
  post-verdict citation corrections `847166e` → **Reviewer trust audit PASS WITH FINDINGS (risk medium, 7
  findings)** over `3ca9191` → `847166e` → the dispositions `95dbe8f` → the human's two waivers → the
  Compound Gate's learning writes `8787dc9` → **two incremental reviews, both PASS WITH FINDINGS (risk
  low)**, whose findings are all dispositioned → the Goal Gate **SATISFIED**.
- **Governing decisions (the human's).** 挂钟拖拽 — a drag moves the START instant with the DURATION
  preserved; three tiers 1h / 30min / 15min, default 30min, the tier drives both the snap grid and the
  scale; the vertical axis carries the item's title; the view opens on today; **no tree-empty clause** in
  011's acceptance; the ticks are a drag grid and NOT a drawn ruler ("我不需要可视的刻度，只要可拖拽的刻度
  即可"); the snap step follows the currently selected tier; and **the multi-day span carve-out (2026-10-23)**
  — a timed item that spans MULTIPLE DAYS shifts as a whole BY WHOLE DAYS (its length in days and its time
  of day are unchanged, 007.2's behavior), acceptance item 5 governs a SINGLE-DAY timed bar and item 7
  governs EVERY multi-day span, and a timed span's exact times stay editable through the tier-granular edge
  handles.
- **The two waivers (2026-10-23, questionnaire `ask_46540e78a0d137e7074c076e`, option a on both).**
  (a) **The narrowest bar's 2 CSS px grab affordance is WAIVED, NOT MET** — it is the necessary consequence
  of acceptance item 6, which REQUIRES the edge handles and is itself MET (measured: 011.1 gave a same-day
  `time_block` no handles and a 16px move target; 011.2 gives it both handles and a 2px strip, because each
  8px handle covers 7 of the bar's 16 pixels). Deferred to a later unit. (b) **The house rule that a diff
  fingerprint never lives in the evidence file is WAIVED for 011.1's two closed rows only** — 011.1's
  verdicts are not reopened, and the exception does not extend to any row 011.2 wrote.
- **Acceptance integrity.** Items 1–14 are MET and were NEVER narrowed: the Objective Acceptance block is
  byte-identical (`2e9716f74f2d2810beab49f757b0aa4c`) from `ddaf555` onward, and both human rulings are
  recorded as a post-acceptance RULING and a post-acceptance WAIVER, never as a change to a criterion.
- **The gates on the final tree.** root vitest 32 files / 217 tests; three typechecks exit 0; the full
  Playwright suite 296 passed; `build:gate` exit 0; `openspec validate --specs` 4 passed; the write
  isolation clean for every path the unit owns; no stray artifacts; the distDir restored; the 002 baseline
  byte-identical; **3210 = PID 53795 untouched**; 3211 free before and after every run; the four role
  context packs render (~76910 B against the 96000 B budget). **No product code changed after `acf74e4`** —
  the two repair rounds touched the truth layer and the ledger only.
- **Remaining problems, risks and gates.** (1) **The Product Re-entry Review is DELIVERED** —
  `.omx/drafts/2026-10-23-slice-011-product-reentry.md`, committed `ad5007d`; the next bounded action is the
  HUMAN'S SELECTION among its three candidates (the 010 review's hygiene A+B; 011's own leftovers;
  Direction 2). (2) **Direction 2 (team-project-workbench)** is the human's ordered next line (2026-10-22) and
  needs its own product-intent conversation and its own Contract Gate; its PRD proposal is still an
  unaccepted draft in another line's untracked directory, which this line must not touch, and TWO of its
  points are the human's call — whether this line adopts that draft or writes its own, and who owns that
  file's slice-numbering correction (the PRD's `011-014` collides with slice 9's `specs/011-gantt-time-axis`,
  so the materialization has to be `012-015`). (3) **Deferred
  backlog** (`loop/TODO.md`): the waived grab affordance, an empty-timeline axe scan (the human ruled it
  deferred on 2026-10-23), a standing e2e pin for a timed multi-day span's edge resize, the truth layer's
  wording for a date-level item that has only one edge handle, the tier click swallowed after a drag, the
  fingerprint rows, the PRD's numbering and ownership, and the Active Lessons prune rule (22505 B against the
  24000 B cap).
- **Harness facts on record.** The context pack's total budget is 96000 B and the Active Lessons cap 24000 B
  (the section is at 22505 B — the next lesson is close to the truncation edge, and the cut drops the NEWEST
  lessons first). The `split_scope` manifest defect, the gate-log overwrite, the fingerprint's untracked-file
  stream and the "child turn without a verdict" gap stay deferred in `loop/TODO.md`.
- **Process notes.** Fingerprints are handoff-carried and are NOT written into the evidence file. Gate
  commands get an explicit `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`;
  `cmd | tail && echo OK` takes tail's exit code and is banned. One Orchestrator per worktree writes
  `CURRENT.md` / `STATE.md` / `VERIFIERS.md` / learning artifacts. A background child turn can end WITHOUT
  its verdict while reporting `succeeded` — the Orchestrator must check for the report block itself. The
  truth-layer archive route has TWO traps (revert the truth file FIRST, re-paste `## Purpose` by hand) and
  is RE-RUNNABLE from the committed tree — 011.2 ran it twice more.
- **Evidence location:** `specs/011-gantt-time-axis/tasks.md` — the 011.1 rows, the 011.2 rows, the
  incremental-review row and the Goal Gate row.
- **Next bounded action:** the **human's selection among the re-entry review's three candidates** (delivered
  and committed at `ad5007d`), then **Direction 2's product-intent conversation** — the PRD's acceptance, the
  `012-015` slice numbering and that file's ownership, and the ordering of the hygiene debt against
  Direction 2's first slice — and then Direction 2's own Contract Gate. No product write until a new
  contract is accepted.

Replace this checkpoint rather than appending a progress log.
