# Verification Hygiene (a change unit, not a slice)

status: accepted
accepted_on: 2026-10-24
proposed: 2026-10-24
execution_authority: STARTED 2026-10-24 — the human accepted the contract AS DRAFTED on 2026-10-24
  (questionnaire `ask_de73b64763a43d627f9fa7ae`, option a on the scope question and option a on the
  prune-rule question): the whole contract runs as drafted, VH.1 and VH.2 in that order, and the
  Active Lessons prune work is the RULE only — no Active Lesson is deleted in this unit. The
  Objective Acceptance block was not edited, narrowed or reordered at acceptance; its md5 is recorded
  in "Contract Gate decisions" below.
  **2026-10-26 (superseding, on the human's order):** the human ordered the prune rule's FIRST
  application (scope two), so the acceptance-time "RULE only" sentence above is superseded — the
  prune ran on 2026-10-26, seven candidates were promoted, one deferred with its full text kept, and
  the Active Lessons section went 23873 B to 23649 B; the ledger's prune row records it. The human
  also ordered **VH.3** (the month grid's date-boundary pin) into this unit as a known bug fix on a
  lightweight contract — a scope extension recorded as a post-acceptance ruling, not a narrowing:
  the Objective Acceptance block is NOT edited and its md5 is unchanged.
parent_contract: none — this unit does not reopen slice 9 (011) nor slice 8 (010); it is a change
  unit over surfaces those two slices delivered, and it inherits none of their contracts or scopes.

> **Orchestrator note (2026-10-24, at drafting).** The human ruled on 2026-10-24
> (questionnaire `ask_30f385d083882597f507623d`, option a on all three questions): (1) the
> team-project-workbench PRD (`docs/prd/2026-10-20-team-project-workbench-prd.md`) is **accepted as
> Direction 2's product intent**; (2) Direction 2's T1–T4 materialize as `specs/012-*` …
> `specs/015-*`, and the PRD file itself stays where it is — another line's untracked
> `docs/prd/` directory — untouched by this line; (3) the **hygiene debt is cleared FIRST, as an
> independent unit**, and only then does Direction 2's T1 open. This contract is that unit.

## Outcome

Two slices closed with promises that no gate actually checks. The truth layer says things the
application does, but **the evidence that says so is missing**, so a future change can break the
promise without any test going red. Three defects recorded during those closures are also still
open — they were diagnosed, not fixed.

The outcome of this unit is narrow and measurable: **every promise the truth layer makes about the
rollover dispositions, the settings surface and the timeline's edges is either pinned by a test that
fails when the promise is broken, or explicitly deferred with a recorded reason** — and the three
known defects are either fixed or refuted with evidence.

## Why this is a change unit and not a slice

This unit deliberately consumes **no slice number**. The house's slice numbers are 001–011, and the
human ruled on 2026-10-24 that Direction 2's T1–T4 take `specs/012-*` … `specs/015-*`. This unit
therefore takes a descriptive change id (`specs/verification-hygiene/`) and leaves every slice number
to a slice. It adds **no product surface**: it pins existing behavior, corrects wording, and fixes
three defects in already-delivered surfaces.

## Accepted Scope

Two bounded units, in this order. Each one is a Closed Loop unit with its own RED→GREEN cycle, its
own Checker round and its own Reviewer; the contract closes when both are closed.

**How this section points into source.** A pointer that says WHICH test or WHICH symbol is in view is
cited by the test's **TITLE** or by the **SYMBOL** (a function, a constant, an element) — **never by a
line number**. This unit's own insertions re-staled a line-number pointer three times: the Reviewer's
M-1, the incremental Reviewer's N-3, and again after the second repair round (which inserted 99 lines
above the cited ones). The house's rule is that a stale pointer reads as a false statement about the
file it names, and a pointer that is re-broken by the next edit is not a fact at all. A line number
appears only where it is bound to the tree it was measured on — a recorded RED's assertion line — and
such a line is labelled with its commit.

### VH.1 — Pin what the truth layer already promises

No product-source write in this unit. The work is evidence.

1. **The outside click does not dismiss the rollover dialog.** The truth layer states it
   (`openspec/specs/rollover/spec.md`, "An outside click does not dismiss the dialog"), and the code
   agrees — `web/app/components/rollover-dialog.tsx`'s overlay element (the `rollover-overlay` div) renders with no click handler and
   no document-level outside-click listener exists. **Nothing pins it.** Add an e2e pin that clicks
   the overlay and asserts the dialog stays open and no item changed.
2. **改期明天 on a spanning item moves its end with it.** The truth layer states it ("改期明天 moves
   the item to tomorrow … with a spanning item's end moving with it"), and the code agrees —
   `web/app/prototype/use-rollover.ts`'s `spanShiftPatch` builds the span shift into both the "today" and the
   "tomorrow" branch. 007.4 pinned the "today" branch (the e2e test "007.4 rollover: 改期今天 on a span shifts date and endsDate together, preserving length (undoable)") and the
   "收回收件箱" branch (the e2e test "007.4 rollover: 收回收件箱 on a span bundles endsDate: null (no 400), clears both dates"), **not the "tomorrow" branch on a span.** Add that pin.
3. **标记完成 preserves the item's dates.** The truth layer states it ("its dates are preserved — a
   finished item simply stops being listed"), but the 005.5 pin asserts `status` only
   (the e2e test "005.5 rollover: 标记完成 marks done, persists, undoable"). Add a pin that asserts the date fields are untouched.
4. **A timed multi-day span's edge resize is tier-granular.** This is the human's 2026-10-23 ruling
   and it is load-bearing, but it is pinned at unit level only
   (`tests/web/timeline-layout.test.ts`): the e2e suite covers a same-day `time_block`'s edge
   (the e2e test "011.2 timeline: a time_block exposes edge handles and an edge drag snaps to the tier") and the multi-day span's **drag** (the e2e test "011.2 timeline: dragging a multi-day span shifts it as a whole (length in days and time of day preserved)"), while the
   007.2 span-resize pins (the e2e tests "007.2 timeline: right-edge resize extends a span; shrink to one day clears endsDate (undoable)" and "007.2 timeline: left-edge resize moves the span start (undoable)") use **untimed** spans. Add the missing e2e pin.
5. **The truth layer's wording for a date-level item's left edge handle.** The scenario "A date-level
   item's edge resize edits the corresponding date" says "WHEN a user drags the left edge handle of
   a DATE-LEVEL item", but a **single-day** date-level item has no left handle at all
   (`web/app/components/timeline-view.tsx`'s `hasLeftHandle` — it holds for a span or a timed item). Only a
   date-level **span** does. Correct the wording; no scenario's meaning may change.
6. **The Active Lessons prune rule.** `loop/LESSONS.md`'s Active Lessons section measures 22505 B
   against the 24000 B cap and the section has no rule for what leaves it — so it can only grow.
   Write the rule (what leaves, on which signal a lesson stops being current, who applies it). **No
   Active Lesson is deleted in this unit.**

### VH.2 — Fix the three defects the closures recorded

Each fix is a bounded defect with a RED before it. Product-source write is authorized **for these
four changes only**.

1. **The settings surface's two fields share one error element.**
   `web/app/components/settings-popover.tsx` renders a single `role="alert"` paragraph for
   one `error` state, so a successful commit of one field clears the other field's visible error.
   Give each field its own error element, and pin that a successful commit of one field does not
   clear the other field's error.
2. **The empty timeline is never scanned.** The a11y gate scans a **populated** timeline
   (the e2e test "006.4b a11y: timeline view has no critical/serious violations", which seeds a `time_block` first). The empty timeline's scrollport
   (`.timeline-body`) holds no focusable content, which axe reports as the serious
   `scrollable-region-focusable` violation; no gate has ever seen it. Add the empty-timeline scan to
   the gate, prove it red, fix the violation, and keep the populated scan green.
3. **The first click after a drag is swallowed.** After a dnd-kit drag ends, dnd-kit suppresses the
   document click briefly, so the **first** click on the tier control does nothing and the second one
   switches the tier (the tier buttons in `web/app/components/timeline-view.tsx` bind `onClick`; the suppression
   is documented in the e2e test "006.2 timeline: dragging a bar to another day moves it (persisted, undoable)"). The tier control must answer the first
   click.
4. **The unchecked `Object.entries` downcast.**
   `web/app/components/settings-popover.tsx`'s `WEEK_START_OPTIONS` casts `Object.entries(...)` to
   `[WeekStart, string][]` without a check, so a value the control did not offer could be committed
   through it. Make the lookup type-safe; the existing settings pins stay green.

### VH.2b — The controlled-revert dependency: reproduce first

`openspec/specs/workspace-settings/spec.md` promises that a refused week-start change "shows an
inline error naming the field" and "the control shows the last committed value". The 010 review
recorded a **mechanism-derived** doubt: a transport failure, or a second consecutive identical
refusal, may leave the control showing an un-committed value — derived from the code shape (the same
unguarded `fetch` form pre-dates 010 in the 005.6 capacity path), **not reproduced**.

This item's outcome is honest in either direction, and both are acceptable ends of the unit:

- **reproduced** → a RED pin precedes the fix, the control shows the last committed value, and the
  truth layer's promise stays as it is; or
- **not reproduced** → the ledger records what was tried, with the evidence, and the TODO row is
  rewritten to say the promise holds under the attempts made (it is not promoted to "verified
  forever" without a pin).

### VH.3 — The month grid's date-boundary pin: derive the target from the grid (CONTRACTED 2026-10-26)

`web/e2e/month-calendar.spec.ts`'s pin "004.UAT month: the drag overlay matches the month chip's
size" picks its drop target as `today + 7`. The month grid renders **whole weeks of the current
month plus its leading and trailing days** (`buildCells` — a whole number of weeks, so the grid ends
on a Sunday), so the target exists only while `today + 7` still
falls inside the rendered grid. On 2026-10-26 the target is 2026-11-02 while October's grid ends at
2026-11-01, so the target cell does not exist and the pin fails on a locator timeout. The pin is
therefore **red on 2026-10-26 … 2026-10-31 and green from 2026-11-01** — a pin that only holds in
some months, which is exactly the failure mode the 008.4 lesson names.

This unit was ordered by the human on 2026-10-26 (questionnaire `ask_d09db36491b8bc2bc118a3e6`,
"按你的"), as a **known bug fix on a lightweight contract** (the house rule: known bug fixes and
bounded optimizations may use a lightweight contract). It is recorded as a **scope extension** of
this change unit: the pin belongs to slice 004's UAT surface, but it blocks THIS unit's acceptance
item 13, which requires the full Playwright suite to be green on the final tree.

*Scope.* The e2e pin's drop target is derived from the surface under test — a cell that exists in
the rendered grid — instead of from the calendar. **No product source changes**: the month grid is
correct; it shows one month.

*Objective Acceptance.*

1. **The pin's target exists.** The drop target is read out of the rendered grid (a cell that is
   actually there), not computed as `today + n`, and the pin passes on every day of the month.
2. **The pin's discriminating power is proven.** A recorded, reverted mutation turns the pin red
   **at its assertion** — not at a locator timeout — and the pin's TITLE is unchanged, so slice
   004's closed ledger rows that cite it by title keep resolving.
3. **Nothing else moves.** No product source change; the month grid's geometry, the chip sizes and
   the drag overlay are untouched. No new view, no new dependency, no `schemaVersion` bump; no
   other e2e pin is touched.
4. **The gates are green on the final tree**, and the full Playwright suite is green **on every day
   of the month** — the pin no longer depends on the date. `openspec validate --specs` passes; the
   002 baseline PNGs stay byte-identical; **3210 is untouched** — the human's UAT dev server's OBSERVED state is
   recorded as measured (2026-10-27 and again 2026-10-29: 3210 not listening, PID 53795 gone — the host rebooted
   2026-10-26 21:40 and again 2026-10-27 16:07), and
   the run must NOT start, stop or restart it; 3211 is free before and after every Playwright run.
   *(**The human ratified this reading on 2026-11-16** (questionnaire `ask_ee68bd70ef6f1f6956cb2d69`) — the re-worded clause is the human's ruling and the backing is on record; it is the same 3210 question the verification-hygiene contract's post-acceptance ruling carries, recorded there outside that contract's Objective Acceptance block. Post-acceptance clarification, 2026-10-27 (re-measured 2026-10-29): the clause's literal "3210 is PID 53795" reading became
   UNSATISFIABLE when the host rebooted and the user's UAT server did not come back — no implementation could
   satisfy it, and satisfying it would have required touching the human's server, which this unit forbids. Its
   INTENT — the human's UAT server is never touched by this line — is preserved and is in fact STRONGER under the
   observed-state reading, which forbids starting or stopping it as well as altering it. The hygiene contract's own
   Objective Acceptance block is untouched: its md5 stays `a52af65cd42023ae2dd4e50a1e0c20d5`.)*
5. **Nothing is waived.** This unit's Objective Acceptance block is not edited (its md5 stays
   `a52af65cd42023ae2dd4e50a1e0c20d5`), no criterion is narrowed, and **no archived truth proposal
   is added** — this unit changes a **test**, not a behavior, so acceptance item 12's "exactly one
   archived change proposal per unit" does not apply to it. **Item 13 becomes satisfiable only when
   this unit AND 011.5 have both landed**, because the 011.1 pin is red on the last day of the
   visible week until that unit's truth-and-pin correction lands.

*RED/TDD plan.* The RED is observable TODAY and needs no clock freeze: the full suite is already red
on the current tree at this pin's locator timeout. GREEN is the target derived from the grid. The
mutation proof (item 2) is a recorded, reverted change to the overlay's size, so the pin goes red at
its size assertion rather than at a timeout.

*Non-goals.* No product source change; no change to the month grid's geometry or to the drag
overlay; no change to any other e2e pin; no truth-layer change; no `schemaVersion` bump; no
re-capture of the 002 baseline PNGs; nothing from `docs/prd/`.

## Post-acceptance ruling — VH.3's item 5's "becomes satisfiable only when this unit AND 011.5 have both landed" (2026-11-16)

**The condition in VH.3's item 5 is now SATISFIED — the criterion itself is NOT narrowed.** VH.3's item 5 said that
acceptance item 13 "becomes satisfiable only when this unit AND 011.5 have both landed", because the 011.1 pin is red
on the last day of the visible week until 011.5's truth-and-pin correction lands. **Both have landed**: this unit
(VH.3) was committed as `f032ec1` and 011.5 as `353aee2` — and 011.5 IS the truth-and-pin correction the sentence
waits for. The condition's own terms are unchanged and nothing in it is relaxed: the clause stands exactly as
accepted, and what changed is only that its precondition is met. **The 011.1 pin is date-independent since that
commit**, which is why the full suite is green on the committed tree at `353aee2` (the measured figures and the tree
they were measured on are in `specs/verification-hygiene/tasks.md`'s rows for this unit's Goal Gate). **This ruling
sits OUTSIDE the Objective Acceptance block**, so that block's md5 stays `a52af65cd42023ae2dd4e50a1e0c20d5`, and it
edits no criterion. This is the same form this file uses for VH.1.2's "both moved by exactly one day" (2026-10-24)
and for the 3210 clause below.

## Post-acceptance ruling — the "3210 is PID 53795" phrase in acceptance item 13 (2026-10-27; RATIFIED 2026-11-16)

**The human ratified this ruling on 2026-11-16** (questionnaire `ask_ee68bd70ef6f1f6956cb2d69`, option a —
"采纳澄清读法"), so it is now **IN FORCE**. It is recorded outside the Objective Acceptance block so that block stays
byte-identical (its md5 stays `a52af65cd42023ae2dd4e50a1e0c20d5`) — the same form this file already used for
VH.1.2's "both moved by exactly one day" on 2026-10-24.

**The literal reading is unsatisfiable, and no implementation could satisfy it.** Acceptance item 13's gate clause
reads "**3210 is PID 53795 and untouched**". Measured 2026-10-27 and re-measured 2026-10-29: `lsof -nP -iTCP:3210 -sTCP:LISTEN` is empty and
`ps -p 53795` returns no such process — the host **rebooted twice** after the 2026-10-26 measurement on which the phrase was written
(`last reboot`: 2026-10-26 21:40 and 2026-10-27 16:07; `sysctl kern.boottime` shows the CURRENT boot,
2026-10-27 16:07:40), and the user's UAT dev server did not come back. The only way to satisfy the clause literally would be to **start the human's server with that
exact PID** — which this unit forbids and must never do.

**No criterion was relaxed: an unsatisfiable phrase was clarified** — the same form this file already used for
VH.1.2's "both moved by exactly one day" on 2026-10-24. The clause's INTENT is "the human's UAT dev server on
3210 is never touched by this line". That intent is **preserved and is in fact STRONGER** under the observed-state
reading: "3210 is untouched — the human's UAT dev server's observed state is recorded as measured, and the run must
not start, stop or restart it", which forbids three actions where the literal PID check forbade only one (altering
it). The e2e suite self-isolates on 3211 and does not need 3210, so the gate stays runnable.

**What this ruling does, and what it does not do.** It does not edit the Objective Acceptance block and it does not
waive any criterion — the criterion is **met under the ruling the human ratified**, not waived. **As of 2026-11-16**
the reading above is the human's ruling: the 3210 clause is satisfied by the observed-state form, and the human's
backing is on record (questionnaire `ask_ee68bd70ef6f1f6956cb2d69`). What the tree shows: VH.3 (`f032ec1`) and
011.5 (`353aee2`) have both landed, the full suite is green on the COMMITTED tree at `353aee2` (measured 2026-11-14;
the measured figures and the tree they were measured on are in `specs/verification-hygiene/tasks.md`'s rows for this
unit's Goal Gate — its gate measurement and its Goal Gate verdict), and this unit's own record write is committed on top of that tree, where the tree measures clean.
So acceptance item 13 is **MET** and this unit's Goal Gate is **SATISFIED** — on the ratified reading, with no
criterion narrowed and no criterion waived.

## Deferred — explicitly NOT in this unit

- **The narrowest bar's grab affordance (the 2 CSS px strip).** The human WAIVED it on 2026-10-23
  (questionnaire `ask_46540e78a0d137e7074c076e`) as the necessary consequence of acceptance item 6 of
  slice 9. Changing the handles or the accepted 16px floor is a product decision, not hygiene. **Not
  touched here.**
- **011.1's two ledger rows that carry a diff fingerprint.** Waived for those two rows only on
  2026-10-23. Rewriting a closed unit's evidence rows would reopen it. **Not touched here.**
- **The `nested-interactive` a11y finding.** Open by the human's decision since slice 008; available,
  not recommended without the human saying so.
- **The four deferred engineering candidates** (the `timeline-layout.ts` module split, the
  `applyMove` options-object refactor, the `TimelineBar`/`TimelineSpanBar` markup dedup, the
  `plainDate`/`date` naming alignment). Refactors, not hygiene; they need their own units.
- **Direction 2 (team-project-workbench) itself.** Accepted as product intent on 2026-10-24, but its
  own alignment and Contract Gate are a separate line of work. This unit builds **no** team, board,
  member, role, activity, agent or metric behavior.
- **The Active Lessons' first application of the prune rule.** This unit writes the rule; whether and
  when a lesson is actually removed is a separate, human-visible decision. **SUPERSEDED 2026-10-26:**
  the human ordered it (scope two) and it ran the same day — the prune's row in this unit's ledger
  records the measurement, the seven promotions, the one deferral and the restored clauses.

## Non-goals

- No new view, no new dependency, no new API route, no schema change and no `schemaVersion` bump.
- No change to the item model, the rollover's four dispositions, the settings surface's two settings,
  the week-start rule, the wall-clock predicates, the matrix, the month grid, the table view or the
  week agenda.
- No change to slice 9's accepted 16px bar floor, to the 011.2 edge handles, to the tier set
  (1h / 30min / 15min, default 30min) or to the tick-granular drag and resize behavior.
- No new user-visible string outside `strings.ts` (zh-CN).
- No re-capture of the 002 baseline PNGs; the capture asserts the matrix grid and never opens the
  timeline.
- No tree-empty clause: another line's untracked `docs/prd/` drafts live in this worktree.
- Nothing from `docs/prd/` is read into a contract, copied, modified, staged or committed.
- No push, no deploy, no CI target.

## Source Of Truth And Assumptions

- The truth layer is `openspec/specs/{rollover,timeline-view,workspace-settings}/spec.md`. The
  acceptance contracts of the delivered slices are `specs/005-execution-layer/spec.md`,
  `specs/006-table-timeline-estimates/spec.md`, `specs/007-multiday-gantt/spec.md`,
  `specs/010-week-start-reachability/spec.md` and `specs/011-gantt-time-axis/spec.md`. This contract
  does not modify any of them.
- The delivery evidence for the debt this unit clears is `specs/011-gantt-time-axis/tasks.md` (the
  011 rows), `loop/TODO.md` (the deferred rows, each with its dated finding) and
  `.omx/drafts/2026-10-23-slice-011-product-reentry.md` (the re-entry review that routed the
  candidates).
- **Assumption (checked, 2026-10-24):** every promise this unit pins is TRUE today. Each was read
  in the source (the citations in Accepted Scope) rather than taken from a review's summary; the
  pins are characterization pins, not bug reports.
- **Assumption (checked, 2026-10-24):** the three defects are real as described. The shared error
  element, the unscanned empty timeline and the swallowed first click were each read in the source;
  the empty-timeline violation is additionally reported by axe's `scrollable-region-focusable` rule
  when the timeline is empty.
- **Not assumed:** that the controlled-revert defect reproduces. VH.2b exists to find out.
- The house's truth-layer archive route has two traps: **revert the truth file to its pre-change
  state before archiving** (otherwise `openspec archive` aborts with `RENAMED failed for header …
  - source not found` and changes nothing), and **re-paste `## Purpose` by hand** afterwards. One
  archived change proposal per unit; the route is re-runnable from the committed tree, but a
  re-archive changes the archived delta's bytes, so any byte-diff proof must name the tree it
  belongs to.

## Objective Acceptance

1. **VH.1.1** An e2e pin clicks outside the rollover dialog and asserts the dialog stays open and no
   item changed; the pin is proven **red** by a recorded, reverted mutation that makes the overlay
   close.
2. **VH.1.2** An e2e pin picks 改期明天 on a spanning item and asserts the item's start and end both
   moved by exactly one day (the span's length in days unchanged) and the change is undoable; the
   pin is proven red by a recorded, reverted mutation that drops the end shift.
3. **VH.1.3** An e2e pin picks 标记完成 on a dated item and asserts the status becomes `done` **and**
   the item's date fields are unchanged; the pin is proven red by a recorded, reverted mutation that
   clears the dates.
4. **VH.1.4** An e2e pin drags a **timed multi-day** span's edge handle and asserts the edge moved
   along the wall clock, snapped to the currently selected tier, with the one-tick minimum duration
   respected; the pin is proven red by a recorded, reverted mutation that moves the edge by days.
5. **VH.1.5** The truth layer's date-level edge-resize scenario names the **date-level SPAN** case,
   and no truth scenario claims a left edge handle for a single-day date-level item;
   `openspec validate --specs` passes.
6. **VH.1.6** The Active Lessons prune rule is written in the repo's loop harness docs and states
   what leaves the section, the signal by which a lesson stops being current, and who applies it.
   **No Active Lesson is deleted.**
7. **VH.2.1** The settings surface renders a **separate** error element per field, so a successful
   commit of one field does not clear the other field's visible error; a pin proves it red before the
   fix and green after.
8. **VH.2.2** The a11y gate scans the **empty** timeline; the scan is proven red before the fix, the
   `scrollable-region-focusable` violation is gone after it, and the populated-timeline scan stays
   green.
9. **VH.2.3** The tier control answers the **first** click after a dnd-kit drag ends; a pin proves
   it red before the fix and green after.
10. **VH.2.4** No unchecked `Object.entries` downcast remains in the settings surface's option
    lookup; the lookup is type-safe, the three typechecks are exit 0, and the existing settings pins
    stay green.
11. **VH.2.5** The controlled-revert path is reproduced **or** refuted with recorded evidence. If
    reproduced: a RED pin precedes the fix and the control shows the last committed value. If not
    reproduced: the ledger records what was tried and the TODO row is rewritten to match.
12. **Truth layer.** Every behavior VH.2 changes is carried in `openspec/specs/` through exactly one
    archived change proposal per unit, following the house's archive route (revert the truth file
    first, re-paste `## Purpose` by hand). **No truth scenario is weakened or deleted**; the changes
    are additions or corrections of wording.
13. **Gates.** On the final tree: root vitest, the three typechecks, the full Playwright suite and
    `build:gate` are green; `openspec validate --specs` passes; `git diff --exit-code` and
    `git diff --cached --exit-code` are exit 0; the tracked write isolation is clean for every path
    these units own; no stray artifact; `web/next-env.d.ts` still imports `./.next/dev`; the 002
    baseline PNGs are byte-identical; **3210 is PID 53795 and untouched**; **3211 is free before and
    after every Playwright run**.
14. **No narrowing.** The Objective Acceptance block is not edited after acceptance; the md5 of the
    block is recorded at acceptance and any later change is a recorded **ruling** or **waiver**, never
    a narrowing.
15. **No new surface.** Nothing in Deferred or Non-goals is touched: the waived grab affordance, the
    two waived 011.1 fingerprint rows, the `nested-interactive` finding, the four refactor
    candidates, the Active Lessons' first prune, and every Direction 2 behavior.
16. **Strings.** Every new user-visible string comes from `strings.ts` in zh-CN; the empty
    timeline's fix may add an accessible name, and it comes from there.

## RED/TDD Plan (unit order)

- **VH.1** — no product behavior changes, so the observable RED for each pin is its **mutation
  proof**: the pin is written, then a recorded mutation to the behavior it asserts turns it red, and
  the mutation is reverted. A pin that has never been red is not evidence. The truth-layer wording
  correction and the prune rule are documentation changes, checked by `openspec validate --specs` and
  by reading the rule back.
- **VH.2** — each of the four fixes follows RED → GREEN: write the failing pin (the defect
  reproduced), observe the RED, then make the minimum change that turns it green, then refactor only
  if needed. VH.2.2's RED is the axe scan itself; VH.2.5's RED is the reproduction (or the recorded
  refutation).
- **VH.3** — the RED is already observable on the current tree: the full suite is red at this pin's
  locator timeout, because the drop target is computed as `today + 7` and the month grid renders whole
  weeks of the current month plus its leading and trailing days, so `today + 7` can fall outside the
  rendered grid. GREEN is the target derived from the rendered grid. The
  mutation proof is a recorded, reverted change to the overlay's size, so the pin goes red at its
  size assertion and not at a timeout.
- `tdd` is invoked for every code behavior change, and the Builder must show an observable RED
  before the implementation.

## Verification

```bash
export PATH="/opt/homebrew/bin:$PATH"
set -o pipefail

pnpm run test
pnpm run typecheck
pnpm --filter web run typecheck
pnpm --filter @schedule-workbench/core run typecheck
pnpm --filter web exec playwright test
pnpm --filter web run build:gate
openspec validate --specs

git diff --exit-code
git diff --cached --exit-code
test -z "$(git ls-files --others --exclude-standard -- web/app web/e2e tests packages src)"
grep -q '"./.next/dev/types/routes.d.ts"' web/next-env.d.ts
git diff --exit-code -- specs/002-interaction-prototype/screenshots/

lsof -nP -iTCP:3210 -sTCP:LISTEN   # the UAT dev server: record its OBSERVED state; never start/stop/restart it
lsof -nP -iTCP:3211 -sTCP:LISTEN   # must be free before and after every Playwright run
```

The **tree-empty form is NOT a gate here** (another line's untracked `docs/prd/` drafts live in this
worktree, the same condition that made the human waive slice 010's item 9). The always-applicable
forms above are the gate. The evidence location is this unit's ledger, `tasks.md`, beside this
contract.

## Delivery Boundary

- Local commits only, on `main`, prefixed `hygiene:`. **No push** — the repository has no remote —
  and no deploy, no CI target, no release.
- The evidence is this unit's ledger (`specs/verification-hygiene/tasks.md`) plus the closed truth
  layer's archived change proposal.
- The write surface is closed outside the two units' scope: no other product source, no other truth
  file, no other spec, and nothing under `docs/`.
- When both units close, the goal gate records the verdict and the pointers advance to Direction 2's
  T1 — which has its own Open Loop alignment and its own Contract Gate.

## Contract Gate decisions

- **2026-10-24 — the human accepted the contract AS DRAFTED** (questionnaire
  `ask_de73b64763a43d627f9fa7ae`). The whole contract runs: **VH.1** (the pins, the truth-layer
  wording, the prune rule) and then **VH.2** (the four fixes, then the controlled-revert question),
  each unit with its own RED→GREEN cycle, its own Checker round and its own Reviewer. Nothing was
  added, removed, reordered or narrowed at acceptance.
- **2026-10-24 — the Active Lessons prune question was settled in favour of the RULE ONLY** (the
  same questionnaire, option a): this unit writes the prune rule and **deletes no Active Lesson**;
  the first application of the rule stays a separate, human-visible decision. This is what VH.1.6
  and the Deferred list already said, so **no criterion changed**.
- **2026-10-24 — the change unit's identity was confirmed**: it takes a **descriptive id and no
  slice number**, so Direction 2's T1–T4 keep `specs/012-*` … `specs/015-*` exactly as the human
  ruled on the same day (`ask_30f385d083882597f507623d`).
- **Acceptance integrity:** the Objective Acceptance block (16 items) was not edited at acceptance.
  Its md5 is **`a52af65cd42023ae2dd4e50a1e0c20d5`** and it must not change afterwards; any later
  change is a recorded **ruling** or **waiver**, never a narrowing.

## Post-acceptance ruling — VH.1.2's phrase "both moved by exactly one day" (2026-10-24)

**The human ratified this ruling on 2026-10-24** (questionnaire `ask_204c2a21d344ac8bff3b0b48`,
option a), on the independent Checker's round-1 derivation.

**The phrase is read as:** the item's date becomes tomorrow and the end moves **with** it — both
endpoints shift by the **same** number of days, the span's length in days is unchanged, and the
change is undoable.

**The literal reading is unsatisfiable, and no implementation could satisfy it.** A row is listed in
the rollover dialog only when its end is strictly before today (`isOverdueBefore`:
`(endsDate ?? date) < today`, `web/app/lib/timeline-layout.ts:76-81`), and a genuine span requires
`plainDate < endsDate`; so `plainDate ≤ today − 2`. 改期明天 sets `plainDate' = today + 1` and
`endsDate' = plainDate' + L`, which shifts **both** endpoints by `Δ = today + 1 − plainDate ≥ 3`
days. A `Δ = 1` shift would require `plainDate = today`, which makes `endsDate ≥ today + 1` — not
overdue, so not listed.

**No criterion was relaxed: an unsatisfiable phrase was clarified.** The pin asserts the criterion's
intent — the truth layer's promise ("the item's date becomes tomorrow, with a spanning item's end
moving with it", `openspec/specs/rollover/spec.md`) plus the criterion's own parenthetical (the
span's length in days unchanged) — and on the delta-equality dimension it is **stronger** than the
literal wording. The Objective Acceptance block is untouched: its md5 stays
`a52af65cd42023ae2dd4e50a1e0c20d5`.
