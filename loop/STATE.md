# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** slice **011 (the Gantt time axis)** at `specs/011-gantt-time-axis/spec.md` —
  **unit 011.5 is CONTRACTED (2026-10-26) and OPEN**: "the current day at the left edge, as far as the axis
  reaches". `current_unit` is **011.5** and `state` is `UNIT_011_5_BUILDER`. The unit's own section in the
  contract carries its scope, its eight objective acceptance items, its RED/TDD plan and its non-goals;
  its evidence ledger is `specs/011-gantt-time-axis/tasks.md`.
- **The human's 2026-10-26 ruling (questionnaire `ask_cb260b61986b376207d2a678`, and the human's own
  "统一" and "同意" on the same day) settled FOUR things.** (1) **011's "the current day is at the left edge
  of the viewport" is read as "as far as the axis can reach"** — the promise is geometrically unsatisfiable
  on the last day of the visible week, where the axis clamps exactly 156 px short; zero product change, the
  truth layer's wording is corrected and the old pin's expectation is derived from the surface under test.
  (2) **The correction belongs to a separate bounded unit** — 011.5, of this slice, and NOT to the
  verification-hygiene unit: that contract's acceptance item 12 expects exactly one archived truth proposal
  per unit, and its acceptance item 13 requires the full Playwright suite to be green on its final tree.
  (3) **The Active Lessons' first prune is ordered**, scope two. (4) **011.3 and 011.4 are accepted as a
  whole**, with the two open decisions at the recommended values.
- **Why 011.5 exists, in one derivation.** The axis is the 120 px fixed label column plus seven equal 384 px
  day segments, so its scroll width is 2808 px; the scrollport shows 660 px of it, so the largest reachable
  `scrollLeft` is 2148 px; the current day asks for `index × 384 px` — 2304 px on a Sunday — and the browser
  clamps. The e2e test "011.1 timeline: the view opens on the current day" therefore fails on the last day of
  the visible week (`Expected 388 / Received 544 / difference 156`) and only on that day. The product already
  scrolls as far as the axis can, so 011.5 changes **no product source**: it is a TRUTH-AND-PIN unit.
- **The verification-hygiene unit, one step behind.** VH.1 is **SATISFIED** (closed 2026-10-24). VH.2 is
  built (`937cece`), checked (`578e358`), repaired (`b38a25c`) and independently audited (**PASS WITH
  FINDINGS**, risk medium, 1 Major + 2 medium + 3 low) — its Major is acceptance item 13, and the Reviewer
  PROVED that failure pre-dates the unit (identical numbers on the pre-repair file AND on the unit's base
  file). **VH.2's Goal Gate is therefore WAITING on 011.5**: item 13 is recorded as **UNMET, not waived**, and
  becomes met when 011.5 lands and the suite is green again. The human's ruling is a reading, not a waiver.
- **The Active Lessons' first prune is DONE (2026-10-26, scope two).** On the current tree the section measures
  **23649 B** with **28 blocks** against the 24000 B cap — **351 B** of headroom, up from 127 B. The first pass
  reached 23231 B; restoring the operative clauses an incremental Reviewer found dropped (F-5, F-6 and F-11) brought
  the section back up to 23649 B, so the headroom is 351 B and not the 769 B the pre-review pass measured. What
  left: three blocks merged
  into one (the "claims written into records" family, every clause kept), one block rewritten to correct its
  version-dependent edge (the truth-layer route's `## Purpose` trap does not survive on the CLI in use), **two
  trimmed** (the gate-isolation lesson's second paragraph and the grab-affordance lesson) and **one tightened**
  (the `/api/state` ordering lesson — whose seed-dates clause the incremental Reviewer found dropped and which was
  restored, and whose `file:line` citation became the symbol `readJsonDirectory`). **Seven of VH.1's eight
  candidates are promoted** (the unsatisfiable-criterion
  rule now opens the section; six more merged into their families), and each promoted entry now reads
  `Status: promoted` and names where it landed. **One is deferred to the next prune cycle** — the "a pin that
  claims nothing changed must be able to SEE a change" rule (the two independent signals) — with its full text
  kept. The Candidate Inbox holds **15** entries (7 `promoted`, 8 `inbox`); the pack does not emit it, so it
  cannot be truncated. The 2026-10-21 candidate keeps its **PARTLY FALSIFIED** marker and its original text.
- **011.3 and 011.4 are CONTRACTED, nothing executed.** 011.3 is the landing ghost (a visible `HH:mm–HH:mm`
  label, preview = commit, timed bars only). 011.4 is the user-controlled, persisted row order — the first
  manual reorder materializes **the affected week only**, and the vertical threshold is **8 CSS pixels** (the
  number dnd-kit's activation and `TIMELINE_GRID_STEP_PX` already use). ONE of the three decisions was carried by
  the draft's own text — no other surface's order changes (011.4's item 10). The other two are the **Orchestrator's
  derivations, recorded in the contract as PENDING THE HUMAN'S CONFIRMATION**: the rank is scoped per visible week,
  and the cross-week case does not arise (the axis IS the visible week — the truth layer's own "the seven day
  segments together are the whole axis").
- **The gates on the current tree — measured 2026-10-26, a MONDAY.** Root vitest 32 files / 217 tests; three
  typechecks exit 0; `build:gate` exit 0; `openspec validate --specs` 4 passed; the write isolation clean; no
  stray artifacts; the distDir restored; the 002 baseline byte-identical; the full Playwright suite **306
  collected / 305 passed / 1 failed** — but **the red is NOT the 011.1 pin today**. Both suite reds are
  DATE-DEPENDENT, and today belongs to the other one. (1) The 011.1 pin ("011.1 timeline: the view opens on the
  current day") is red only when today is the LAST day of the visible week: the client derives BOTH the visible
  week and "today" from the BROWSER clock, so on a Monday the current day is the week's first day, the desired
  scroll is 0, the axis clamps nothing and the old exact geometry HOLDS — that pin is **GREEN today**. (2) Today's
  red is the e2e test "004.UAT month: the drag overlay matches the month chip's size"
  (`web/e2e/month-calendar.spec.ts`): it drops onto `today + 7` = **2026-11-02**, while October's grid ends at
  **2026-11-01** (`buildCells` lays out only whole weeks of the current month, plus leading days), so the target
  cell does not exist and `boundingBox()` times out. Measured: red on **2026-10-26 … 2026-10-31**, green from
  2026-11-01, and the same shape recurs at every month end. That pin pre-dates this write set (no product, e2e
  or truth file is in the diff) and **011.5 does not remove it**, so item 13 stays UNMET on today's tree for two
  independent reasons. **3210 = PID 53795 untouched**; 3211 free before and after every run. `docs/` is another
  line's untracked directory — read-only, never modified, staged or committed by this line.
- **Acceptance integrity.** 011's Objective Acceptance block is byte-identical (`2e9716f74f2d2810beab49f757b0aa4c`)
  — the ruling does not touch it, and it needs no ruling: its own item 3 says only "the view opens scrolled to
  the current day", which is TRUE on every day, the clamped one included. The unsatisfiable phrase lives in
  011.1's scope and in Contract Gate decision 2; both are left exactly as accepted and are read through the
  2026-10-26 ruling, the house's pattern for a closed unit's text. The hygiene contract's own block is
  byte-identical (`a52af65cd42023ae2dd4e50a1e0c20d5`).
- **Harness facts on record.** The context pack's total budget is 96000 B and the Active Lessons cap 24000 B.
  The prune rule EXISTS (2026-10-24, at the top of the Active Lessons section) and its first application was
  ordered on 2026-10-26 — it is a learning write, so it went to an incremental Reviewer before its commit.
  The `split_scope` manifest defect, the gate-log overwrite, the fingerprint's untracked-file stream and the
  "child turn without a verdict" gap stay deferred in `loop/TODO.md`.
- **Process notes.** Fingerprints are handoff-carried and are NOT written into the evidence file — the ledger
  row for a reviewed surface names the fingerprint's presence, never its value. The fingerprint's order is
  fixed: write the pointer first, compute it LAST over the final content, write the field after, and
  re-verify — a prose comment beside a stripped field is itself inside the hash. Gate commands get an
  explicit `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`; `cmd | tail && echo
  OK` takes tail's exit code and is banned. One Orchestrator per worktree writes `CURRENT.md` / `STATE.md` /
  `VERIFIERS.md` / learning artifacts. A background child turn can end WITHOUT its verdict while reporting
  `succeeded` — the Orchestrator must check for the report block itself. The truth-layer archive route has
  TWO traps (revert the truth file FIRST, and re-measure the `## Purpose` edge on the CLI in use) and is
  RE-RUNNABLE from the committed tree. A ledger cell must never carry a literal pipe; prefer a pipe-free
  command form. A pointer to a test or a symbol is cited by TITLE or SYMBOL, never by a line number, unless it
  is bound to the commit it was measured on. A count in an evidence record is a claim about the tree it was
  measured on, and must be labelled with that tree.
- **Evidence location:** `specs/011-gantt-time-axis/tasks.md` for 011.5 (and for 011.1 / 011.2);
  `specs/verification-hygiene/tasks.md` for the hygiene unit.
- **Next bounded action:** **011.5's Builder** — rewrite the e2e test "011.1 timeline: the view opens on the
  current day" so its expectation is derived from the surface under test (the current day's index, the day
  segment's width read from the DOM, the scrollport's own `scrollWidth` and `clientWidth`), keeping the old
  exact geometry whenever the desired scroll is reachable, keeping the current day's visibility, and keeping
  the pin's TITLE; prove the pin's discriminating power with TWO recorded, reverted mutations, because the
  browser's clamp masks one of them — (A) the axis's requested scroll target moved by one pixel, red at the
  assertion on every day whose desired scroll is reachable and masked on the clamped day; (B) the axis not
  scrolling at all, red at the assertion on the clamped day and masked only on the first day of the week — with
  the proof run on a day whose desired scroll is reachable; correct the truth layer's "The axis scrolls horizontally"
  clause through **ONE** archived change proposal on the house's archive route (revert the truth file to its
  pre-change state FIRST, and re-measure the route's version-dependent edges); and run the full gate set
  green — the FULL Playwright suite green **including on a Sunday**, which is the point of the unit. The unit
  changes no product source, so there is no behavior RED to observe: the RED is the suite itself on the last
  day of the visible week. **After 011.5 closes**, the pointer returns to the verification-hygiene contract
  for VH.2's Goal Gate, and the order continues 011.3 → 011.4 → Direction 2 T1. No push, no deploy.

Replace this checkpoint rather than appending a progress log.
