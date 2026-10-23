# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** Slice 9 (**011 Gantt Time Axis**) under
  `specs/011-gantt-time-axis/spec.md` — **ACCEPTED by the human on 2026-10-23, as revised.** State:
  **UNIT 011.1 SATISFIED AND CLOSED; unit 011.2 has passed THREE independent Checker rounds and is
  waiting for the Reviewer's trust audit** (the Builder delivered `acf74e4`; the Checker's first round
  returned SATISFIED_CANDIDATE with one Major and four Minors; the human ruled on the Major on
  2026-10-23; two repair rounds followed; the Checker's second round returned SATISFIED_CANDIDATE with
  0 Major and 5 Minor, and its third round returned SATISFIED_CANDIDATE with 0 Major and 4 Minor). The
  product write surface is open (`loop/CURRENT.md` `status: closed-loop`) and the 011 section of
  `loop/VERIFIERS.md` is ACTIVE.
- **What 011 is for.** The timeline (Gantt) view had two time axes that did not agree: the row axis
  carried a time (`rowLabel` → `HH:mm` / `M/D`) and the column axis was seven separate cells with
  4px gutters, so a bar's width was not its duration. 011 gives the view **one continuous
  wall-clock axis** over the visible week: equal adjacent day segments, an undrawn tiered snapping
  grid, a title-bearing vertical axis, and drag/resize on the same coordinate system the user reads.
- **What 011.1 delivered (independently verified and closed).** One continuous wall-clock axis over
  the visible week (seven equal, adjacent segments, the gutter gone); the tier (1h / 30min / 15min,
  default 30min) as BOTH an undrawn snapping grid AND the zoom, with a constant 8 CSS px grid step
  (1344 / 2688 / 5376 px weeks); the row label carrying the item's title (>=120px, sticky) instead of
  a mixed date/time; the bar's time range in its accessible name and tooltip; the 56px floor
  reversed to 16px with its measured bound annotated in the contract; the tier view-local and
  unpersisted; the truth layer rebuilt through an archived change proposal.
- **What 011.2 delivered (Builder `acf74e4`, Checker round 1 SATISFIED_CANDIDATE).** The drop target
  resolves to an **instant** by pointer hit-testing against the axis (never from a stale overlay); a
  timed bar's start follows the pointer with the duration preserved, snapped to the currently
  selected tier; the edge resize is tier-granular for timed items with a one-tick minimum duration;
  timed blocks — including a `time_block` — expose edge handles (the truth layer's old "no handles
  for time blocks" scenario is reversed); the deferred F-1 ARIA repair rode along (`role="rowgroup"`
  on `.timeline-body`, the empty state moved out); every change persists and is undoable (the undo
  restores the dates AND the times); the truth layer updated through an archived change proposal.
  RED 5 unit pins and RED 3 + RED 4 e2e pins were observable before the GREEN, three mutation
  proofs were recorded, and the Checker re-derived every gate, both RED logs and SIX mutations
  itself (M4 = the undo stack stops pushing → `timeline-view.spec.ts:1000` reddens; M5 = the server
  write is skipped → `:982` reddens — so the undo pin and the persistence pin each bear load alone;
  M6 = the grid step 8 → 16px leaves 011.2's e2e pins green because they derive their drop x from
  live geometry — the 8px-dependent pins are 011.1's).
- **The human's ruling of 2026-10-23 (questionnaire `ask_8308b58da10214a31fdaeace`, option a on
  both questions).** (1) **F-1 (the Checker's Major):** a timed item that **spans multiple days**
  shifts as a whole **by whole days** — its `plainDate` and `endsDate` move by the same number of
  days, so its length in days and its time of day are unchanged (007.2's behavior); acceptance item
  5 governs a **single-day** timed bar and item 7 governs **every** multi-day span, timed or not; a
  timed span's exact times stay editable through the tier-granular edge handles. (2) **F-3:** the
  empty timeline's serious `scrollable-region-focusable` axe violation is **deferred**, not fixed in
  011.2. **No acceptance criterion changed** (items 1–14 byte-identical, md5
  `2e9716f74f2d2810beab49f757b0aa4c`) and **011.2's product code does not change** — the ruling is
  recorded in the contract's "Post-acceptance ruling — the multi-day span carve-out (2026-10-23)".
- **Other governing decisions (the human's, earlier).** 挂钟拖拽 — a drag moves the START instant with
  the DURATION preserved; three tiers 1h / 30min / 15min, default 30min, the tier drives both the
  snap grid and the scale; the vertical axis carries the item's title; the view opens on today; **no
  tree-empty clause** in 011's acceptance; the ticks are a drag grid and NOT a drawn ruler ("我不需要
  可视的刻度，只要可拖拽的刻度即可"); the snap step follows the currently selected tier (1h → whole
  hours, 30min → half hours, 15min → quarter hours), which coincides with the constant 8px grid step
  by construction; and the 011.1 F-1 ARIA repair rides inside 011.2 (questionnaire
  `ask_05c0669435175d4e93dc4087`).
- **Remaining problems, risks and gates.** (1) **The Reviewer's trust audit is the open gate** — it must
  audit the whole unit (`3ca9191` → the closure surface) and then the Compound Gate's learning writes
  get an incremental Reviewer before anything is committed. (2) **F-2 (disclosed legacy, deferred):**
  the 16px floor bar's free grab area is 2 CSS px and dnd-kit activates only on a move strictly greater
  than 8px — the bar is still draggable, so this is a fiddliness finding, not a gate failure; routed to
  `loop/TODO.md`. (3) **F-3 (disclosed legacy, deferred by the human):** the empty timeline's serious axe
  violation, pre-existing from 011.1; routed to `loop/TODO.md`. (4) **The acceptance block's md5 is
  reproducible** with the pipe-free form
  `md5 -q <(sed -n '/^## Objective Acceptance/,/^## RED\/TDD Plan/p' specs/011-gantt-time-axis/spec.md)`
  = `2e9716f74f2d2810beab49f757b0aa4c`, byte-identical from `ddaf555` through the head of this unit (the
  Checker's round-1 "~35 variants all missed it" was a variant miss — they stopped before the trailing
  heading). (5) **The truth layer's two DATE-LEVEL resize scenarios are now scoped** (repair round 2),
  so they no longer contradict 011.2's own "A timed span's edge resize is tick-granular"; the unit keeps
  exactly ONE archived proposal. (6) **The Checker's round-3 Minors that remain OPEN (both are citation
  corrections the Orchestrator made after the verdict, so the Reviewer must re-verify them):** the
  ledger's round-1 row claimed its proof against a range that the second repair round changed (the claim
  is now labelled with its own tree `f6a4c53`), and a cited `git diff HEAD -- …` form that printed empty
  once committed (now the range form `git diff 1598205..HEAD -- …`). (7) 011 carries NO tree-empty clause;
  the always-applicable write-isolation forms are the gate, and another line's untracked `docs/` stays
  untouched.
- **The verdict chain so far.** Builder `acf74e4` → Checker round 1 **SATISFIED_CANDIDATE** (1 Major +
  4 Minor) → the human's ruling on the Major (`ask_8308b58da10214a31fdaeace`) → repair round 1 `f6a4c53`
  (the truth layer's span carve-out + the ledger's round-1 dispositions) → the Orchestrator's ruling note
  `e8b94d4` → Checker round 2 **SATISFIED_CANDIDATE (0 Major + 5 Minor)**, which independently MEASURED
  the ruled behavior on the real UI (a timed multi-day span shifts by whole days with its times
  untouched; its edge handles exist and move the edge along the wall clock, snapped to the tier) →
  the Orchestrator's dispositions `1598205` → repair round 2 `f100638` (the truth layer's date-level
  scoping + the ledger's pipe-free command) → the pointer fix and the pointer advance `839688b` → Checker
  round 3 **SATISFIED_CANDIDATE (0 Major + 4 Minor)** → the Orchestrator's post-verdict citation
  corrections → **the Reviewer's trust audit is next**. Evidence: `specs/011-gantt-time-axis/tasks.md`.
- **Harness facts on record.** The context pack's total budget was raised 64000 → 96000 B and the
  Active Lessons cap 16000 → 24000 B (all four role packs measured 63895–63901 B against the old
  default, and with the old default ALL FOUR fail to render). The `split_scope` manifest defect, the
  ledger-pipe rendering rule, the fingerprint's untracked-file stream, the gate-log overwrite
  problem and the "child turn without a verdict" gap stay deferred in `loop/TODO.md`.
- **Process notes.** Fingerprints are handoff-carried and are NOT written into the evidence file — a
  recorded fingerprint is not evidence, and a reviewer's own recomputation can disagree with the
  dispatcher's. Gate commands get an explicit `set -o pipefail`, an untruncated log, and
  `PATH="/opt/homebrew/bin:$PATH"`; `cmd | tail && echo OK` takes tail's exit code and is banned. One
  Orchestrator per worktree writes `CURRENT.md` / `STATE.md` / `VERIFIERS.md` / learning artifacts. A
  background child turn can end WITHOUT its verdict while reporting `succeeded` — the Orchestrator must
  check for the report block itself, not the task's status flag. The truth-layer archive route has
  TWO traps: the truth file must be reverted to its pre-change state FIRST (or `openspec archive`
  aborts with `RENAMED failed for header … - source not found` and changes nothing), and `## Purpose`
  must be re-pasted by hand afterwards.
- **Evidence location:** `specs/011-gantt-time-axis/tasks.md` (the 011.1 rows, the 011.2 row, and the
  rows for the Checker's verdicts, the Reviewer trust audit, the Compound Gate and the Goal Gate).
- **Next bounded action:** **the Reviewer's trust audit over unit 011.2** — it audits the diff, the
  evidence and the claim for the whole unit (`3ca9191` → the closure surface), with the Checker's three
  rounds as its input; it must re-verify the Orchestrator's two post-verdict citation corrections
  itself. Then the Compound Gate (scan every role's output for reusable signal → Active Lessons /
  Candidate Inbox / `loop/TODO.md`), the incremental Reviewer over the learning writes, and the Goal
  Gate — whose inputs are the candidate, the Checker's evidence, the Reviewer's trust review and the
  limits (`max_attempts: 3` per failing behavior; two Checker repair rounds used for 011.2).

Replace this checkpoint rather than appending a progress log.
