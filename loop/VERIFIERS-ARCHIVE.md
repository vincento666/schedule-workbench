# Verifiers — archive

The closed units' verifier sections, verbatim, as they stood at base `4ea11d1` (2026-12-12), plus the
`Closed-Loop Command Candidates` table. `loop/VERIFIERS.md` now carries `## Global gates`, the current
unit's section and `## product-reentry`. Nothing in this file is a live gate, and no Loop reads it.

## 010-week-start-reachability

Active gates for the accepted 010 contract (`specs/010-week-start-reachability/spec.md`). Every unit
closes only with the applicable subset green; the slice gate requires all of them.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `pnpm --filter web run build:gate` |
| ACTIVE | gate write-isolation, tracked (008.1) | `git diff --exit-code && git diff --cached --exit-code` |
| ACTIVE | gate write-isolation, no stray artifacts (008.1) | `test -z "$(git ls-files --others --exclude-standard -- web/app web/e2e tests packages src)"` |
| ACTIVE | distDir restore (008.1) | `grep -q '"./.next/dev/types/routes.d.ts"' web/next-env.d.ts` |
| SLICE CLOSURE (contract item 9) | tree empty | `test -z "$(git status --porcelain)"` — the STRICT form; **WAIVED for slice 010 by the human on 2026-10-21**, so 010 closes on the two always-applicable forms above |

**Slice 010 is CLOSED (2026-10-21) — SATISFIED WITH ONE CLAUSE WAIVED BY THE HUMAN.** The gates above
were green on the final candidate: root vitest 32 files / 212 tests, the three typechecks exit 0, the
full Playwright suite 284 passed, `build:gate` exit 0, `openspec validate --specs` 4 passed, 0
stray artifacts in the source/test paths, `web/next-env.d.ts` and `web/tsconfig.json` unchanged with the
distDir still importing `./.next/dev/types/routes.d.ts`, the 002 baseline PNGs byte-identical, 3210 =
PID 53795 untouched and 3211 free. **The write-isolation TRACKED form read RED at the closure gate**
(`GATE_TRACKED_CLEAN_EXIT=1`) **only because this closure write was still uncommitted when the gate
ran** — the dirt was exactly the paths this closure write changed, the gate's before/after `git status`
snapshots were IDENTICAL (`GATE_SNAPSHOT_EQUAL_EXIT=0`, so the gate itself changed nothing), and the
closure commit (`1e89c34`) has now cleared the form: AFTER it, `git diff --exit-code` and
`git diff --cached --exit-code` were OBSERVED to return exit 0, with `git status --porcelain` showing
only `?? docs/` — the waived cause and nothing else. **The same observation was taken again after
the PRD-storage write-back (`f68f126`), the human-authorized records change that followed the slice
(2026-10-22): `git diff --exit-code` exit 0, `git diff --cached --exit-code` exit 0, and
`git status --porcelain` still only `?? docs/`.** The STRICT form is the one
waived clause, and it is recorded as WAIVED, never as met. Evidence:
`specs/010-week-start-reachability/tasks.md`. **The strict form stays the standing expectation for
slices that carry no such waiver.** Note the coupling for whoever pushes next: the human's waiver
covers acceptance item 9's tree-empty clause, NOT the push gate — `loop/hooks/pretool.sh`'s prepush
phase still hard-requires an empty `git status --porcelain`, so while `docs/prd/` stays in this
worktree a push would be blocked by that gate even under the waiver. It is dormant today (this repo
has no remote and nothing is ever pushed), and it is recorded here so a future push is not silently
blocked by an unrelated gate.

**The pointer commit that follows this closure — what it does and why it converges.** The closure
commit is the slice's last content commit; the pointer commit that follows it is a SEPARATE commit
(the 008 / 010.1 precedent: a commit cannot contain its own hash). It advances `loop/CURRENT.md`'s
`base` to the closure commit and rewrites `review_fingerprint` with the value recomputed over the
NEW base, in the same commit. Advancing `base` invalidates the recorded fingerprint by
construction: the fingerprint stream in `loop/context-pack.sh` prints `base <sha>`, and
`current_basis_hash()` hashes `loop/CURRENT.md` with only `status`, `last_run`,
`checker`, `reviewer`, `review_fingerprint` and `next` stripped — `base` is NOT stripped, so it
enters the stream twice and the old value cannot survive a base change. The recomputation converges
because `review_fingerprint` IS stripped: writing the new value into `loop/CURRENT.md` does not
change the value itself. The same commit records the exit code that `git diff --exit-code` and
`git diff --cached --exit-code` are OBSERVED to return after the closure commit — the honest form of
the promise this section makes.

The three 008.1 checks run **after** the E2E gate, not instead of it. 010 touches files a build
touches, so the isolation checks are not optional here: a gate run that leaves tracked files
modified has failed even when every test passes.

**Write-isolation — three forms (human ruling 2026-10-21).** The 008.1 check was written as the
single absolute form `test -z "$(git status --porcelain)"`, which is UNSATISFIABLE whenever another
work line keeps untracked files in this shared worktree, and it conflates two different invariants:
what protects the EVIDENCE is that no TRACKED file is modified (007 overwrote the locked 002
baseline PNGs; 008.4 left `web/next-env.d.ts` pointing at `.next-e2e`), while an untracked file is
by definition not part of the recorded evidence — nothing about the ledger's truth depends on it.
The gate therefore now has two ALWAYS-APPLICABLE forms — tracked-clean, and no stray artifacts
inside the source/test paths, which is exactly where a leftover probe spec would be collected by the
next run (the 008.4 incident) — plus the STRICT form kept as the slice-CLOSURE expectation. The
strict form is the CONTRACT's own acceptance item 9 ("the final `git status --porcelain` is empty",
`specs/010-week-start-reachability/spec.md:202`), and the Orchestrator does NOT re-write that
criterion to make it pass: if the strict form cannot hold at the slice gate because of another
line's untracked deliverables, the slice records the reason and either that line makes the tree
clean or the HUMAN waives the item (the 008 pattern) — the gate never passes silently.
The untracked `docs/prd/` drafts are exactly that case today: they are another line's live proposal
(the PRD was rewritten on 2026-10-21 and its README calls it "DRAFT — 人工暂未接受为合同" while
holding a copy of the PRD storage convention that `loop/spec-flow.md` lost in the roll-back — a
convention that was written back into `loop/spec-flow.md` on 2026-10-22, so this README is no longer
its ONLY surviving copy). The human ruled on 2026-10-21 to KEEP them and to amend this gate's
wording; they stay outside 010, whose contract forbids touching `docs/prd/`.
**The human then WAIVED the strict form for slice 010 on the same day** ("豁免该项"): acceptance
item 9's clause "the final `git status --porcelain` is empty" is **waived, not met**, because it
cannot hold while another line's live drafts stay in the tree. The criterion text is NOT re-written
(`specs/010-week-start-reachability/spec.md:202` still reads it), and the REST of item 9 — root
vitest, the three typechecks, the full Playwright suite, the `.next-gate` production build,
`web/next-env.d.ts` still importing `./.next/dev`, 3210 untouched, 3211 free — must be MET and
verified at the slice gate. The waiver is recorded in `specs/010-week-start-reachability/tasks.md`,
`loop/CURRENT.md` and `loop/STATE.md`, so no later reader can mistake a waived clause for a
delivered one. The strict form stays the standing expectation for slices that do not carry such a
waiver.

010.1 adds a **write path** and changes no user-visible behavior, so its own gate is the persistence
pin: the PATCH must store the value, `GET /api/state` must report it, an invalid value must be
rejected with 400 and write nothing, and a mutation that accepts the field without persisting it
must turn the pin red. The 005.x capacity pins must stay green — the route change must not break the
field that already works.

010.2 adds a field to the settings popover. The popover is **closed by default**, so the captured
default view must not change: the locked 002 baseline PNGs stay byte-identical, and a pin asserts
the settings dialog is absent on load. The new field must be reachable by keyboard, and the axe scan
with the popover open must have no critical/serious findings.

The e2e gate remains self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT
dev server on 3210 and `.local-data/default-workspace` must never be touched. The build gate MUST
use `.next-gate` whenever that dev server may be live. The screenshot capture stays **out** of the
default suite and must not run during 010 — the captured view does not change, so re-capturing the
002 baseline would be an unjustified overwrite of a closed slice's evidence.

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## verification-hygiene (closed)

**CLOSED — the human accepted the contract on 2026-10-24 (as drafted); unit VH.1 is CLOSED (SATISFIED at its Goal Gate,
2026-10-24), unit VH.2 is REVIEWED (its Goal Gate WAITED on this unit's acceptance item 13 — the item this unit's own
Goal Gate has now decided), and unit VH.3 is CLOSED (SATISFIED; built, checked and reviewed on 2026-11-10, committed as
`f032ec1` on 2026-11-14). The ONE unit that had to land before item 13 could be re-measured, 011.5, landed on 2026-11-14
(committed as `353aee2`), so the suite carries NO date-dependent red; **the human ratified the 3210 reading on 2026-11-16
(questionnaire `ask_ee68bd70ef6f1f6956cb2d69`), so acceptance item 13 is MET and this unit's Goal Gate is SATISFIED —
the unit is closed.** The human's ruling about 011's contract ARRIVED on 2026-10-26 (`ask_cb260b61986b376207d2a678`),
so this unit never waited on that human ruling.** The contract is
`specs/verification-hygiene/spec.md`;
its evidence ledger is `specs/verification-hygiene/tasks.md`. **VH.1** was built at `e48218c` (four e2e pins
with four mutation-proven reds, plus the truth layer's date-level SPAN wording correction through the
archive route, plus the Active Lessons prune rule at `f10c196`); the independent Checker's round 1 returned
**SATISFIED_CANDIDATE** (0 Major + 6 Minor); the Reviewer's trust audit returned **PASS WITH FINDINGS** (0
Major + 6 Minor) and repair round 1 (`585bcfc`) closed its two actionable findings; the first incremental
Reviewer returned **PASS** (risk medium, 3 medium + 3 low) and repair round 2 (`98ba0c6`) closed a
reproducible FALSE GREEN and a compared field set that missed every write's `version`/`updatedAt` bump; the
second incremental Reviewer returned **PASS** (risk medium, 1 medium + 5 low) and repair round 3
(`fbe39cd`) closed the prototype-chain guard and documented the request-log assertion's coupling; the third
incremental Reviewer returned **PASS** (risk medium, 2 medium + 3 low), all dispositioned at `330b5a6`; and
the Compound Gate's mandatory scan wrote **eight** reusable signals to the Candidate Inbox — on VH.1's final
tree nothing was promoted into Active Lessons, nothing was deleted and nothing was truncated, because the
section stood at 23873 B against the 24000 B cap and the first prune was the human's to order — with the
learning write reviewed **PASS WITH
FINDINGS** (risk low, 1 medium + 6 low) and dispositioned at `51c6520`. **VH.2** was built at `937cece` (four
fixes, each with an observable RED; the controlled-revert path REFUTED with recorded evidence; ONE archived
truth proposal `2026-10-24-verification-hygiene-vh2`); its Checker's round 1 returned **SATISFIED_CANDIDATE**
(risk medium, 2 medium + 4 low, dispositioned at `578e358`); repair round `b38a25c` narrowed the tier commit
to a real ACTIVATION and added two pins; the Reviewer's trust audit returned **PASS WITH FINDINGS** (risk
medium, 1 Major + 2 medium + 3 low) — the Major is acceptance item 13, because the full suite on **VH.2's final
tree, measured 2026-10-25 (a Sunday)**, was **306 collected / 305 passed / 1 failed** and the red was the e2e test
"011.1 timeline: the view opens on the current day", a CLOSED unit's pin that the Reviewer PROVED pre-dates this
unit (identical numbers on the
pre-repair file AND on the pre-VH.2 base file) and whose mechanism it MEASURED (scrollWidth 2808, clientWidth
660, maxScrollLeft 2148, a desired scroll of 2304 for a Sunday, an overhang of exactly 156). That finding is
a human RULING against 011's contract, not a defect of this unit. The review surface is the unit's
diff from base `af3264f`. **That red is DATE-DEPENDENT and is not the only one** — see the note on the 011.5
gate below.

**The human ruled on 2026-10-26 (questionnaire `ask_cb260b61986b376207d2a678`; the human's "统一" and
"同意" on the same day).** Four decisions, all on the recommended path: **(1)** 011's promise is read as
"as far as the axis can reach" — zero product change, the truth layer's wording is corrected and the old
pin's expectation is derived from the surface under test; **(2)** the correction belongs to a **separate
bounded unit**, 011.5 of slice 011, and NOT to this unit — the reason is this contract's own acceptance
item 12 (exactly one archived truth proposal per unit) and item 13 (the full suite green on the final
tree); **(3)** the Active Lessons' **first prune** is ordered, scope two — 23873 B down to **23649 B** on the
current tree (351 B of headroom — the section as it occupies the file; the harness's own `${#body}` comparison measures 23648 characters in the C locale, so the headroom under that comparison is 352 B; the first pass reached 23231 B, and restoring the operative clauses an
incremental Reviewer found dropped brought it back up), seven of VH.1's eight candidates promoted, one deferred
to the next cycle; **(4)** 011.3 and
011.4 are **accepted as a whole**, with the two open decisions at the recommended values (the first manual
reorder materializes the affected week only; the vertical threshold is 8 CSS pixels). **What this unit's
Goal Gate needed:** acceptance item 13 required the FULL suite green on this unit's COMMITTED tree. **Both
date-dependent reds are now closed** — VH.3 closed the month-calendar red (built, checked and reviewed on 2026-11-10,
committed as `f032ec1` on 2026-11-14) and 011.5 closed the 011.1 pin's clamped-day red (committed as `353aee2` on
2026-11-14) — and the full suite is green on the tree at
`353aee2` (the measured figures and the tree they were measured on are in `specs/verification-hygiene/tasks.md`'s rows for
this unit's Goal Gate). **The ONE clause that could not be MEASURED on this host was the "3210 is PID 53795" phrase**, which
no implementation could satisfy: the human's UAT server has been down since the host rebooted, and the only way to make it hold
literally would be to start that server with that exact PID — which this line must never do. Its clarified, STRONGER reading (the
service's observed state is recorded as measured, and the run must not start, stop or restart it) is recorded in
`specs/verification-hygiene/spec.md` as a post-acceptance ruling OUTSIDE the Objective Acceptance block, and **the human
ratified it on 2026-11-16** (questionnaire `ask_ee68bd70ef6f1f6956cb2d69`) — so the clause is satisfied by the observed-state
reading and **acceptance item 13 is MET; this unit's Goal Gate is SATISFIED and the unit is CLOSED**. No waiver is
claimed — the item is met UNDER the human's ruling, not waived, and no criterion is narrowed.
The prune is a learning write, so it went to an incremental Reviewer before its commit; the Active Lessons
section's measured size and the Candidate Inbox's entry count — the two numbers the pack does not emit, so they
cannot be truncated — are recorded in `loop/STATE.md`, each bound to the tree it was measured on.

The unit clears the verification debt the closed slices recorded. **VH.1** PINS what the truth layer
already promises — the rollover dialog's outside click, 改期明天 on a spanning item, 标记完成's
preserved dates, and a timed multi-day span's tier-granular edge resize — corrects the truth layer's
date-level SPAN wording, and writes the Active Lessons prune rule. **VH.2** FIXES four recorded
defects — the settings surface's shared error element, the empty timeline's axe violation, the tier
control's swallowed first click after a drag, the unchecked `Object.entries` downcast — and settles
the controlled-revert question by reproduction.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | focused rollover spec (a subset of the row above, not a substitute) | `pnpm --filter web exec playwright test e2e/rollover.spec.ts` |
| ACTIVE | focused timeline spec (a subset of the row above, not a substitute) | `pnpm --filter web exec playwright test e2e/timeline-view.spec.ts` |
| ACTIVE | focused a11y spec (a subset of the row above, not a substitute) | `pnpm --filter web exec playwright test e2e/a11y.spec.ts` |
| ACTIVE | web production build | `pnpm --filter web run build:gate` |
| ACTIVE | truth layer | `openspec validate --specs` |
| ACTIVE | gate write-isolation, tracked (008.1) | `git diff --exit-code && git diff --cached --exit-code` |
| ACTIVE | gate write-isolation, no stray artifacts (008.1) | `test -z "$(git ls-files --others --exclude-standard -- web/app web/e2e tests packages src)"` |
| ACTIVE | distDir restore (008.1) | `grep -q '"./.next/dev/types/routes.d.ts"' web/next-env.d.ts` |
| ACTIVE | 002 baseline PNGs stay byte-identical | `git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |
| ACTIVE | each new pin's RED is a recorded, reverted MUTATION | the pin's own discriminating power — a pin that has never been red is not evidence |
| ACTIVE | VH.3's gate — the month-calendar pin is DATE-INDEPENDENT | the browser E2E row above: the pin "004.UAT month: the drag overlay matches the month chip's size" must pass on EVERY day of the month, because its drop target is read out of the rendered grid instead of computed as `today + 7`. It was red on 2026-10-26 at its locator timeout — that RED was the unit's evidence — and it is green and
date-independent since the unit landed — committed as `f032ec1` on 2026-11-14 |
| NOT CARRIED | tree empty (STRICT form) | `test -z "$(git status --porcelain)"` — **this unit carries no tree-empty clause**: another line's untracked `docs/prd/` drafts are in this worktree, the same condition that made the human waive 010's item 9 on 2026-10-21. The always-applicable forms above are the gate. |

The e2e gate stays self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT dev
server on 3210 and `.local-data/default-workspace` must never be touched. **3211 must be free before
and after every Playwright run** — a live server there makes the run attach to it instead of
starting its own, which silently invalidates the result.

The unit's pins are **characterization pins**: each is green when it is written, and its RED is the
mutation that proves it can fail (VH.1's four pins) or the defect it reproduces (VH.2's four fixes).
Each mutation must be recorded and reverted, and a mutation proof names the tree it belongs to.

**VH.3 is CLOSED (contracted 2026-10-26, the human's "按你的" on questionnaire
`ask_d09db36491b8bc2bc118a3e6`; built, checked and reviewed on 2026-11-10, COMMITTED as `f032ec1` on 2026-11-14).** It is a **known bug fix on a lightweight contract**, recorded as a
scope extension of this unit and **not** a narrowing: the Objective Acceptance block is untouched and
its md5 stays `a52af65cd42023ae2dd4e50a1e0c20d5`. **It changes a TEST, not a behavior** — the e2e
test "004.UAT month: the drag overlay matches the month chip's size" derives its drop target from the
**rendered** month grid instead of computing it as `today + 7` — so **no archived truth proposal is
added** and acceptance item 12's "exactly one archived change proposal per unit" does not apply to
it. **No product source changes**: the month grid is correct; it renders one month. The pin's TITLE
is unchanged, so slice 004's closed ledger rows that cite it by title keep resolving. Its RED was
already observable — on 2026-10-26 the suite was red at this pin's locator timeout, because the target
2026-11-02 was outside October's grid (which ends 2026-11-01, monday week start) — and the unit closed it
on 2026-11-10.

**The lessons file is the INBOX (the human's ruling, 2026-10-26).** At every merge or gate pass the
qualifying rules are distilled into the root `AGENTS.md` and that file is then compressed with the
`agents-md-slim` skill. The 24000 B cap applies to the `## Active Lessons` section alone — the
Candidate Inbox is never emitted by the pack, so its size is never the bottleneck — and the drain of
the delivered rules out of the Active section happens at the next prune cycle, not in this write.

## 011-gantt-time-axis

**ACTIVE — the human accepted the contract on 2026-10-23 (as revised: the ticks are a drag grid,
not a drawn ruler, and the 56px readability floor is reversed).** The contract is
`specs/011-gantt-time-axis/spec.md`; the evidence ledger is `specs/011-gantt-time-axis/tasks.md`.

011 gives the timeline one continuous wall-clock axis: the seven day columns become equal, adjacent
segments of a week-long axis (the 4px gutter goes), the tier is an undrawn snapping grid that also
sets the scale (1h / 30min / 15min, default 30min, a constant 8 CSS pixel grid step, view-local and
not persisted), the row label carries the item's title instead of a mixed `HH:mm`/`M/D`, and the
drag and resize work on the same coordinate system the user reads (挂钟拖拽: the time follows the
pointer, the duration does not change; edge handles are grid-granular, including on `time_block`s).

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | focused timeline spec (a subset of the row above, not a substitute) | `pnpm --filter web exec playwright test e2e/timeline-view.spec.ts` |
| ACTIVE | web production build | `pnpm --filter web run build:gate` |
| ACTIVE | truth layer | `openspec validate --specs` |
| ACTIVE | gate write-isolation, tracked (008.1) | `git diff --exit-code && git diff --cached --exit-code` |
| ACTIVE | gate write-isolation, no stray artifacts (008.1) | `test -z "$(git ls-files --others --exclude-standard -- web/app web/e2e tests packages src)"` |
| ACTIVE | distDir restore (008.1) | `grep -q '"./.next/dev/types/routes.d.ts"' web/next-env.d.ts` |
| ACTIVE | 002 baseline PNGs stay byte-identical | `git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |
| ACTIVE | 011.5's gate — the FULL suite green on EVERY day of the week | the browser E2E row above, run on the tree 011.5 lands on: the suite WAS red on the last day of the visible week until the truth-and-pin correction landed (011.5, built and reviewed on 2026-11-14), so a run on a Sunday is the decisive one — and the run must be CONSTRUCTED, because the client derives both the visible week and "today" from the BROWSER clock (see the note below) |
| NOT CARRIED | tree empty (STRICT form) | `test -z "$(git status --porcelain)"` — **011 carries no tree-empty clause**: another line's untracked `docs/prd/` drafts are in this worktree, the same condition that made the human waive 010's item 9 on 2026-10-21. The always-applicable forms above are the gate. |

**011.5 is CLOSED (contracted 2026-10-26; built, checked and reviewed on 2026-11-14).** The human's ruling that the axis opens with the current day
**as far as the axis can reach** — the promise is unsatisfiable on the last day of the visible week, where
the axis clamps exactly 156 px short — is carried by unit 011.5, whose contract sits in the same spec file
("Unit 011.5 — the current day at the left edge, as far as the axis reaches"). **It is a TRUTH-AND-PIN
unit: no product source changes** — the product already scrolls as far as the axis can. The truth layer's
"The axis scrolls horizontally" clause is corrected through **one** archived change proposal, and the e2e
test "011.1 timeline: the view opens on the current day" is rewritten so its expectation is derived from
the surface under test (`scrollLeft === min(desired, maxScroll)`), keeping the old exact geometry whenever
the desired scroll is reachable. **Its gate is the FULL suite, green including on a Sunday** — the browser
E2E row above is the gate and the focused timeline spec is a subset of it, not a substitute. **The 011.1 red was
DATE-DEPENDENT, and the run must be CONSTRUCTED.** The client derives BOTH the visible week (`anchor`, initialized
from `localISODate(new Date())`) and "today" from the BROWSER clock, so a `page.clock.install` BEFORE the navigation
shifts the whole week and the current day together (Playwright 1.61.1; the repo already uses it in
`web/e2e/focus-timer.spec.ts`), and the test's own date source (the Node clock) must be made to AGREE with the mocked
browser date or the pin asserts on a day the row is not in. Measured on 2026-10-26 (a Monday): the 011.1 pin is
**GREEN** (the current day is the week's first day, the desired scroll is 0, nothing is clamped), and the suite's red
is a DIFFERENT, pre-existing pin — "004.UAT month: the drag overlay matches the month chip's size", which drops onto
`today + 7` = 2026-11-02 while October's grid ends at 2026-11-01, red on 2026-10-26 … 2026-10-31 and green from
2026-11-01. **011.5 does not remove that one**; it is recorded in the pointer and in both ledgers and still needs a
bounded unit of its own — **landed as VH.3** in the verification-hygiene unit (the human's order,
2026-10-26, on a lightweight contract; committed as `f032ec1` on 2026-11-14), and 011.5 itself closed the 011.1 pin's
red (committed as `353aee2` on 2026-11-14), so the suite now carries NO date-dependent red. The unit's
discriminating power is proven by TWO recorded, reverted mutations, because the browser's clamp masks one of them —
(A) the axis's requested scroll target moved by one pixel, red at the assertion on every day whose desired scroll is
reachable and MASKED on the clamped day; (B) the axis not scrolling at all, red at the assertion on the clamped day
and masked only on the first day of the week — with the proof run on a day whose desired scroll is reachable; the
pin's title is unchanged so 011.1's closed ledger rows that cite it by
title keep resolving.

**011.3 is CLOSED (contracted 2026-10-26; built, checked and reviewed on 2026-11-18).** Its eight pins live in
`web/e2e/timeline-view.spec.ts`, so the focused timeline spec row above is its gate and the FULL browser E2E row is the
decisive one. Two operational notes carry over to every later gate: the contrast pin switches the theme through the APP's
own control and reads the label's own computed styles, so it must run against the real app and not a stubbed theme; and
the e2e gates must run **serially** in this worktree — two concurrent e2e runs share the `.next-e2e` distDir and the fixed
e2e port, so one run's rebuild replaces the chunks the other is serving and the victim fails in bulk with
`ECONNREFUSED ::1:3211`, which reads like a mass product defect.

**011.4 is CLOSED (contracted 2026-10-26; built 2026-11-18, checked 2026-11-19, reviewed 2026-11-20; Goal Gate SATISFIED).** Its nine
pins live in `web/e2e/timeline-view.spec.ts`, so the focused timeline spec row above is its gate and the FULL browser E2E
row is the decisive one. The gates this unit rests on (the independent Checker's round-2 run, measured on the tree the
unit's product source is in) were the FULL Playwright suite **323 passed** alone, the focused file **51 passed** (011.3's
contrast and occlusion pins still green), the root suite **32 files / 217 tests**, the three typechecks, `build:gate`,
`openspec validate --specs` **4/4**, the 002 baseline and BOTH Objective Acceptance blocks unchanged
(`2e9716f74f2d2810beab49f757b0aa4c` and `a52af65cd42023ae2dd4e50a1e0c20d5`); the Reviewer's trust audit re-derived the
diff fingerprint and one mutation red out of tree, and did NOT re-run the e2e gates in the real tree. Two operational notes
carry forward: the pins' visible week is the BROWSER's current week (the seed writes `weekStart: "monday"`, and the seeded
items are pinned to fixed dates (2026-07-22 … 2026-08-03)), so a pin's expected week must come from the app's published
`data-timeline-week` rather than from the spec's own Monday arithmetic; and the e2e gates must still run **serially** in
this worktree (two concurrent e2e runs share the `.next-e2e` distDir and the fixed e2e port, so one run's rebuild replaces
the chunks the other is serving and the victim fails in bulk with `ECONNREFUSED ::1:3211`, which reads like a mass product
defect). The unit's durable record is the ledger's row "011.4 — the timeline's user-controlled, persisted row order — the
unit's Goal Gate"; the per-round verdicts and the evidence each role re-derived are in the closing commit's message.

The e2e gate stays self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT dev
server on 3210 and `.local-data/default-workspace` must never be touched. The build gate MUST use
`.next-gate` whenever that dev server may be live. The screenshot capture stays **out** of the
default suite and must not run during 011 — the capture asserts the *matrix* grid
(`web/e2e/screenshots.spec.ts:13`) and never opens the timeline, so the captured view does not change
and re-capturing the 002 baseline would be an unjustified overwrite of a closed slice's evidence.

011 replaces some delivered timeline behavior, so the existing pins that assert it are updated **in
place** with a comment naming the requirement they now serve — never deleted silently, never
weakened without a stated reason. The full map (pin → replacement, and the truth-layer scenarios
that are reversed) is the ledger's "011 replaced pins and truth-layer scenarios" row.

**Unit 011.1 is CLOSED (2026-10-23) — SATISFIED at the Goal Gate.** The gates above were green on the final
candidate: root vitest **32 files / 206 tests**, the three typechecks exit 0, the full Playwright suite **293
passed** (the focused timeline spec 27), `build:gate` exit 0, `openspec validate --specs` 4 passed, 0 stray
artifacts in the source/test paths, `web/next-env.d.ts` and `web/tsconfig.json` unchanged with the distDir
still importing `./.next/dev/types/routes.d.ts`, the 002 baseline PNGs byte-identical, 3210 = PID 53795
untouched and 3211 free. **SLICE 9 (011) IS CLOSED at the Goal Gate (2026-10-23) — UNIT 011.2 SATISFIED WITH TWO HUMAN WAIVERS.**
011.2's gates on its final tree: root vitest **32 files / 217 tests**, the three typechecks exit 0, the full
Playwright suite **296 passed**, `build:gate` exit 0, `openspec validate --specs` 4 passed, the write
isolation clean for every path the unit owns, 0 stray artifacts in the source/test paths, the distDir restored,
the 002 baseline PNGs byte-identical, 3210 = PID 53795 untouched and 3211 free. Its acceptance items 1–14 are
MET and were never narrowed — the Objective Acceptance block is byte-identical
(`2e9716f74f2d2810beab49f757b0aa4c`) from `ddaf555` onward. **TWO HUMAN WAIVERS (2026-10-23):** the
narrowest bar's 2 CSS px grab affordance is **WAIVED, NOT MET** as the necessary consequence of acceptance
item 6 (which REQUIRES the edge handles and is itself MET), and the house rule that a diff fingerprint never
lives in the evidence file is **WAIVED for 011.1's two closed rows only**. Both are recorded in the contract's
section "Post-acceptance waiver — the narrowest bar's grab affordance (2026-10-23)". The slice's evidence
lives in the ledger's "011.2 …" rows; the UNIT 011.1 is closed and so is the SLICE. Evidence:
`specs/011-gantt-time-axis/tasks.md` — the "011.1 One continuous wall-clock axis, and a vertical axis without time" row (it carries 011.1's build, both Checker rounds, the Reviewer trust audit, the closure's incremental Reviewer and the Goal Gate in its own cells), plus the "011.1 Compound Gate" and "011.1 Goal Gate" rows.

**The unit's review basis and its two verdicts.** The **Reviewer's trust audit** ran over base `f4e7bf6` →
target `632acd8` (diff fingerprint `24c35a4d66ddb6fac6a726a8e4aeb163cd5f1085fc67c69048148c4b72875a31`) and
returned **PASS** (risk medium; 4 findings, none blocking — F-2 and F-3 fixed in the closure write, F-1
deferred to 011.2 with an orchestrator note in the contract and surfaced to the human, F-4 recorded as the
delivered behavior). The **closure write** — the F-2 pin, the F-3 comment, the learning writes, the harness
budget fix and the contract's orchestrator note — changed the reviewed surface, so it went to an
**incremental Reviewer** over base `632acd8` → the working tree (diff fingerprint
`0a689774545fb93d9e294df6fc67c525af37ff7a1571f6adef593b2cf772e37a`): **PASS** (risk low; 3 low findings, all
dispositioned). Both reviews re-derived the load-bearing fact independently: the `## Objective Acceptance`
block is **byte-identical** to the accepted text, so neither contract write narrowed a criterion.

**Two things the closure changed in the harness, and why.** (1) The context pack's total budget was raised
64000 → 96000 B and the Active Lessons cap 16000 → 24000 B: all four role packs measured 63895–63901 B
against the old 64000 B default (99.8% full), and with the old default **all four roles now FAIL** ("context
pack is 65219 bytes; budget is 64000") — the 2026-10-21 failure was one record away. The budget bounds
DERIVED context, not a verification gate, so no gate was weakened; the underlying bound stays an open row in
`loop/TODO.md`. (2) The Active Lessons section had reached ~15965 B against the 16000 B cap — 35 B of headroom,
i.e. the next lesson would have been SILENTLY TRUNCATED (the same failure as 2026-10-21). The cap is now
24000 B and the section renders in full (measured 15946 B, no truncation marker).

**The pointer commit that followed this closure** advanced `loop/CURRENT.md`'s `base` to the closure commit and
started unit 011.2. It **CLEARED** `checker` / `reviewer` / `review_fingerprint` — the documented unit
transition (010 → 011 did the same): those fields describe the CURRENT unit's reviewed surface, 011.2 had no
verdict yet, and the write guard refuses product writes while a stale fingerprint is present. **011.1's two
review verdicts and both diff fingerprints are recorded in this section and in the ledger**, not in the
pointer. (011.2 is closed too — see the closure paragraph above — and the pointer's `base` has since advanced
past the slice's two closure commits to the Product Re-entry Review's commit.)

## 012-team-dimension-model

**ACTIVE — the human accepted the contract on 2026-11-20** (the Contract Gate settled in ONE questionnaire
round, `ask_5d273e486152c3adcc71ae49`). The contract is `specs/012-team-dimension-model/spec.md`; the
evidence ledger is `specs/012-team-dimension-model/tasks.md`.

012 is Direction 2's T1: the workspace gains an OPTIONAL `members[]`, the item gains an OPTIONAL
`assigneeId`, and the four default stages are seeded once and idempotently — the team is MODELLED, never
enforced. There is no login, no session, no auth middleware and no cross-device sync. The PRD that
carries this intent lives in another line's untracked `docs/prd/` directory and is READ-ONLY here.

**Unit 012.1 is CLOSED at the Goal Gate (SATISFIED 2026-12-12); its candidate is on the working tree over
base `021e4a1` and is NOT yet committed.** The gates below are the ones the unit rests on, and the last
full run of them is the Checker's round 3 (root suite **35 files / 236 tests**, three typechecks, the
focused spec **11 passed**, the FULL Playwright suite **334 passed** run ALONE, `build:gate`,
`openspec validate --specs` **4/4**, the distDir restored, the 002 baseline byte-identical). The
`git diff --exit-code` row is the **post-commit** clause: it is written against the tree AFTER the commit
and is neither reported as met nor counted as a unit failure while the candidate is uncommitted.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | focused spec for 012.1's pins (a subset of the row above, not a substitute) | `pnpm --filter web exec playwright test e2e/<012.1's spec file>` |
| ACTIVE | web production build | `pnpm --filter web run build:gate` |
| ACTIVE | truth layer | `openspec validate --specs` |
| ACTIVE | gate write-isolation, tracked (008.1) | `git diff --exit-code && git diff --cached --exit-code` |
| ACTIVE | gate write-isolation, no stray artifacts (008.1) | `test -z "$(git ls-files --others --exclude-standard -- web/app web/e2e tests packages src)"` |
| ACTIVE | distDir restore (008.1) | `grep -q '"./.next/dev/types/routes.d.ts"' web/next-env.d.ts` |
| ACTIVE | 002 baseline PNGs stay byte-identical | `git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |
| NOT CARRIED | tree empty (STRICT form) | `test -z "$(git status --porcelain)"` — **012 carries no tree-empty clause**: another line's untracked `docs/prd/` drafts are in this worktree, the same condition that made the human waive 010's item 9 on 2026-10-21. The always-applicable forms above are the gate. |

The e2e gate stays self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT dev
server on 3210 and `.local-data/default-workspace` must never be touched. The e2e gates must run
**serially** in this worktree — two concurrent e2e runs share the `.next-e2e` distDir and the fixed e2e
port, so one run's rebuild replaces the chunks the other is serving and the victim fails in bulk with
`ECONNREFUSED ::1:3211`, which reads like a mass product defect. The build gate MUST use `.next-gate`
whenever that dev server may be live.

## 009-view-consistency-completion (closed)

Active gates for the accepted 009 contract
(`specs/009-view-consistency-completion/spec.md`). Every unit closes only with the applicable
subset green; the slice gate requires all of them.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `pnpm --filter web run build:gate` |
| ACTIVE | gate write-isolation (008.1) | `test -z "$(git status --porcelain)"` |
| ACTIVE | distDir restore (008.1) | `grep -q '"./.next/dev/types/routes.d.ts"' web/next-env.d.ts` |

The two 008.1 checks run **after** the E2E gate, not instead of it. 009 changes files a build
touches, so the isolation checks are not optional here: a gate run that leaves tracked files
modified has failed even when every test passes.

009.1 additionally changes the matrix's data range, so the **matrix pins are the unit's own gate**:
the existing `monday` matrix pins must stay green and the `sunday` counterparts must be present and
proven red by a recorded mutation. A `sunday` counterpart anchored only on a date is not accepted —
it passes under both week starts (the 008.2 lesson).

009.2 changes one label inside the rollover panel, which the 007 UAT evidence covers. The rollover
pins must stay green, and the new range assertion must be proven red by a recorded mutation. If a
human wants a visual pass on the label, record it in `specs/009-view-consistency-completion/uat.md`
with the same provenance note the 007 file carries.

The e2e gate remains self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT
dev server on 3210 and `.local-data/default-workspace` must never be touched. The build gate MUST
use `.next-gate` whenever that dev server may be live.

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## 008-consistency-and-integrity

Active gates for the accepted 008 contract
(`specs/008-consistency-and-integrity/spec.md`). Every unit closes only with the applicable
subset green; the slice gate requires all of them.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `pnpm --filter web run build:gate` |
| ACTIVE | gate write-isolation (008.1) | `test -z "$(git status --porcelain)"` |
| ACTIVE | distDir restore (008.1) | `grep -q '"./.next/dev/types/routes.d.ts"' web/next-env.d.ts` |

The two 008.1 checks run **after** the E2E gate, not instead of it. `git status --porcelain` must be
empty and `web/next-env.d.ts` must still import from `./.next/dev`; a gate run that leaves tracked
files modified has failed even when every test passes. These encode the Active Lesson recorded at
the 007 Compound Gate, replacing the manual "restore afterwards" discipline with a mechanism.

**Do not run `SCHEDULE_WORKBENCH_NEXT_DIST_DIR=.next-gate pnpm --filter web run build` directly.**
That is the command this gate replaced. A raw `next build` under a non-default distDir rewrites two
tracked files — `web/next-env.d.ts` starts importing from that distDir and `web/tsconfig.json` grows
include globs for it — so it leaves the working tree dirty. `pnpm --filter web run build:gate` routes
through `web/scripts/distdir-guard.mjs`, which sets the distDir itself, snapshots both files, and
restores them on every exit path. The e2e gate's `webServer` uses the same guard in `serve` mode.

The capture entry point is deliberately **not** a gate. `capture:screenshots` refreshes the
tracked 002 baseline and therefore requires explicit human intent; never add it to a gate, a hook,
or CI. If it is missing from the default Playwright count, that is correct behavior, not a
regression.

The e2e gate remains self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); check
`lsof -i :3211` before and after for orphaned harness servers, and kill only by port-verified PID.
The build gate MUST use `.next-gate` whenever the UAT dev server may be live on 3210.

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## 007-multiday-gantt

Active gates for the accepted 007 contract
(`specs/007-multiday-gantt/spec.md`). Every unit closes only with the applicable
subset green; the slice gate requires all of them.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `SCHEDULE_WORKBENCH_NEXT_DIST_DIR=.next-gate pnpm --filter web run build` |

The e2e gate is self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e` distDir);
it must never touch a live dev server on 3210 or `.local-data/default-workspace`. The build
gate MUST use the `.next-gate` distDir whenever the UAT dev server may be live on 3210;
restore `web/next-env.d.ts` and `web/tsconfig.json` and remove `.next-gate` afterward.
Check `lsof -i :3211` before/after e2e for orphaned harness servers. Kill processes only by
port-verified PID (006.4b incident). The axe runner pin lands with the unit that adds chrome.

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## 006-table-timeline-estimates (closed)

Active gates for the accepted 006 contract
(`specs/006-table-timeline-estimates/spec.md`). Every unit closes only with the applicable
subset green; the slice gate requires all of them.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `SCHEDULE_WORKBENCH_NEXT_DIST_DIR=.next-gate pnpm --filter web run build` |

The e2e gate is self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e` distDir);
it must never touch a live dev server on 3210 or `.local-data/default-workspace` — prove zero
writes when in doubt (004.UAT R3 item 9). The build gate MUST use the `.next-gate` distDir
whenever the UAT dev server may be live on 3210 (stock build writes `.next` and corrupts the
dev cache — 004.UAT R4 incident; codified 006.2); restore `web/next-env.d.ts` and
`web/tsconfig.json` and remove `.next-gate` afterward. A killed playwright run can orphan its
3211 webServer — check `lsof -i :3211` before/after e2e. The 006.4 axe runner is pinned when
that unit starts.

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## 005-execution-layer (closed)

Closed 2026-08-31: human UAT PASS, Goal Gate GOAL_SATISFIED. Gates below were the slice gates
(final evidence: root 107 tests, playwright 195 passed, build exit 0). Kept as the regression
baseline their commands still provide.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `pnpm --filter web run build` |

The e2e gate is self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e` distDir);
it must never touch a live dev server on 3210 or `.local-data/default-workspace` — prove zero
writes when in doubt (004.UAT R3 item 9).

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## 004-views-inbox (closed)

Closed 2026-08-27: human UAT PASS, Goal Gate GOAL_SATISFIED. Gates below were the slice gates
(final evidence: root 47 tests, playwright 146 passed, build exit 0). Kept as the regression
baseline their commands still provide.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `pnpm --filter web run build` |

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## Closed-Loop Command Candidates

These commands are historical candidates, not active gates. A newly accepted contract must select
and prove the exact applicable subset under its own verifier anchor.

| Status | Purpose | Command | Last evidence |
|---|---|---|---|
| CANDIDATE | test | `rtk pnpm run test` | 2 files / 13 tests PASS on 2026-07-23 |
| CANDIDATE | typecheck | `rtk pnpm run typecheck` | PASS on 2026-07-23 |
| CANDIDATE | project skill | `rtk uv run --with pyyaml python /Users/vincento/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/schedule-workbench` | PASS on 2026-07-23 |
| CANDIDATE | Loop audit | `rtk python3 /Users/vincento/.codex/skills/universal-work-loop/scripts/audit_loop.py --project-root . --target L1` | L1 PASS on 2026-07-30 |
| CANDIDATE | hook smoke | `rtk ./loop/hooks/test-hooks.sh` | PASS on 2026-07-23 |
| CANDIDATE | web typecheck | `rtk pnpm --filter web run typecheck` | PASS on 2026-07-24 |
| CANDIDATE | browser E2E | `rtk pnpm --filter web exec playwright test` | 14 tests PASS on 2026-07-24 |

Missing CI or deployment targets are `SKIPPED-NO-TARGET`, never PASS.

## 2026-12-14 — the verifier prose the size cap forced out (verbatim)

`loop/VERIFIERS.md`'s 4000 B cap forced the prose around its two tables out of the file. The
`## Global gates` table and the `## 013-board-view` table stay byte-identical in the live file,
as the human reserved them; every prose line below was removed and is preserved here verbatim.

The rows every unit runs are in `## Global gates`; a unit's section adds only what is specific to that
unit. The closed units' sections are verbatim in `loop/VERIFIERS-ARCHIVE.md`.

The two `git diff --exit-code` rows are written against the tree AFTER the unit's commit: while a
candidate is uncommitted its own changes make them exit 1. Record them by intent (no gate modified a
tracked file) and re-measure after the commit; never report them as met before it, and never count them
as a unit failure while it is pending.

The e2e gate stays self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT dev
server on 3210 and `.local-data/default-workspace` must never be touched. The e2e gates must run
**serially** in this worktree — two concurrent e2e runs share the `.next-e2e` distDir and the fixed e2e
port, so one run's rebuild replaces the chunks the other is serving and the victim fails in bulk with
`ECONNREFUSED ::1:3211`, which reads like a mass product defect. The build gate MUST use `.next-gate`
whenever that dev server may be live.

The tree-empty STRICT form (`test -z "$(git status --porcelain)"`) is NOT a global row: the human WAIVED
010's clause on 2026-10-21, and neither 012 nor 013 carries one — all three dispositions are in
`loop/VERIFIERS-ARCHIVE.md`. The push gate is separate: `loop/hooks/pretool.sh`'s prepush phase still
requires an empty `git status --porcelain`.

**ACTIVE — the human accepted the contract on 2026-12-12** (the Contract Gate settled in ONE questionnaire
round, `ask_afdbf4547030e4191695d635`). The contract is `specs/013-board-view/spec.md`; the
evidence ledger is `specs/013-board-view/tasks.md`.

013 is Direction 2's T2: a first-class 看板 view beside the matrix, the calendar and the table. Columns are
the workspace's EXISTING stages, swimlanes are its members (degrading to 任务类型 / 项目 when there are none),
and a card carries 标题 / 阶段 / 负责人 / 截止日 / 估算-实际. Unit **013.1** is the READ-ONLY board and opens no
write path; unit **013.2** is the move — a `stageId`-only write through the EXISTING item route, with a
pointer and a keyboard gesture resolving the landing against the live DOM — plus the ONE optional
`wipLimit` stage field. Neither unit executes a permission.

The e2e gate stays self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT dev
server on 3210 and `.local-data/default-workspace` must never be touched. The e2e gates must run
**serially** in this worktree — two concurrent e2e runs share the `.next-e2e` distDir and the fixed e2e
port, so one run's rebuild replaces the chunks the other is serving and the victim fails in bulk with
`ECONNREFUSED ::1:3211`, which reads like a mass product defect. **3211 must be free before and after every
Playwright run, and while a Builder is running the Orchestrator runs no Playwright at all.** The build gate
MUST use `.next-gate` whenever the UAT dev server may be live.

### the `## Global gates` heading — moved, not lost (verbatim)

```text
## Global gates
```

The section was moved to the top of the live `loop/VERIFIERS.md`; the line itself is
recorded here so that every line removed from the base file is verbatim in an archive.

## 2026-12-15 — the text before loop-align (verbatim)
The human instruction and the accepted contract are `specs/loop-align/spec.md`. Every file below is the complete file at `0ca8588`, before this round; no Loop reads this archive.

### `loop/VERIFIERS.md` at 0ca8588 (verbatim)

# Verifiers

## Global gates

Every unit runs these rows; a unit's section adds only what is specific to it.
Prose verbatim: `loop/VERIFIERS-ARCHIVE.md` § 2026-12-14.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | web production build | `pnpm --filter web run build:gate` |
| ACTIVE | truth layer | `openspec validate --specs` |
| ACTIVE | gate write-isolation, tracked (008.1) | `git diff --exit-code && git diff --cached --exit-code` |
| ACTIVE | gate write-isolation, no stray artifacts (008.1) | `test -z "$(git ls-files --others --exclude-standard -- web/app web/e2e tests packages src)"` |
| ACTIVE | distDir restore (008.1) | `grep -q '"./.next/dev/types/routes.d.ts"' web/next-env.d.ts` |
| ACTIVE | 002 baseline PNGs stay byte-identical | `git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |

E2E gates run **serially** on port 3211; **3211 must be free before and after every Playwright run**; **3210 is the human's UAT dev server: OBSERVE ONLY.** The build gate MUST use `.next-gate` whenever that dev server may be live.

## 013-board-view

Contract: `specs/013-board-view/spec.md`; ledger: `specs/013-board-view/tasks.md`.

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `pnpm run test` |
| ACTIVE | root typecheck | `pnpm run typecheck` |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` |
| ACTIVE | core typecheck | `pnpm --filter @schedule-workbench/core run typecheck` |
| ACTIVE | browser E2E | `pnpm --filter web exec playwright test` |
| ACTIVE | focused spec for the unit's pins (a subset of the E2E row, not a substitute) | `pnpm --filter web exec playwright test e2e/<the unit's spec file>` |
| ACTIVE | focused a11y spec (a subset of the E2E row, not a substitute) | `pnpm --filter web exec playwright test e2e/a11y.spec.ts` |
| ACTIVE | focused localization spec (a subset of the E2E row, not a substitute) | `pnpm --filter web exec playwright test e2e/localization.spec.ts` |
| ACTIVE | web production build | `pnpm --filter web run build:gate` |
| ACTIVE | truth layer | `openspec validate --specs` |
| ACTIVE | gate write-isolation, tracked (008.1) | `git diff --exit-code && git diff --cached --exit-code` |
| ACTIVE | gate write-isolation, no stray artifacts (008.1) | `test -z "$(git ls-files --others --exclude-standard -- web/app web/e2e tests packages src)"` |
| ACTIVE | distDir restore (008.1) | `grep -q '"./.next/dev/types/routes.d.ts"' web/next-env.d.ts` |
| ACTIVE | 002 baseline PNGs stay byte-identical | `git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |
| ACTIVE | the board's OWN baseline (DECIDED-2) | `test -d specs/013-board-view/screenshots && test -f web/playwright.board-capture.config.ts` — the board's baseline is reached by its OWN capture path; the 002 capture config must NOT be run, and the locked 002 PNGs are never re-captured |
| NOT CARRIED | tree empty (STRICT form) | `test -z "$(git status --porcelain)"` — **013 carries no tree-empty clause**: another line's untracked `docs/prd/` drafts are in this worktree, the same condition that made the human waive 010's item 9 on 2026-10-21. The always-applicable forms above are the gate. |

## product-reentry

Open Loop is read-only. Inspect product evidence, accepted 003 outcomes, deferred follow-ups, and
the current repository state. Do not run product gates or create code.

Pass signal: a bounded Product Re-entry Brief with evidence-backed candidates, an explicit
no-recommendation result, or focused questions identifying missing product evidence.

Prior completion evidence:
`specs/003-local-first-core/tasks.md`,
`specs/003-local-first-core/uat.md`.
