# Verifiers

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
construction: `loop/context-pack.sh:268` prints `base <sha>` into the fingerprint stream, and
`current_basis_hash()` (`:192-195`) hashes `loop/CURRENT.md` with only `status`, `last_run`,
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

## verification-hygiene

**ACTIVE — the human accepted the contract on 2026-10-24 (as drafted); unit VH.1 is CLOSED (SATISFIED
at its Goal Gate, 2026-10-24) and unit VH.2 is REVIEWED, with its Goal Gate WAITING on a human ruling
about 011's contract.** The contract is `specs/verification-hygiene/spec.md`;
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
the Compound Gate's mandatory scan wrote **eight** reusable signals to the Candidate Inbox — nothing
promoted into Active Lessons, nothing deleted, nothing truncated, because the section is at 23873 B against
the 24000 B cap and the first prune is the human's to order — with the learning write reviewed **PASS WITH
FINDINGS** (risk low, 1 medium + 6 low) and dispositioned at `51c6520`. **VH.2** was built at `937cece` (four
fixes, each with an observable RED; the controlled-revert path REFUTED with recorded evidence; ONE archived
truth proposal `2026-10-24-verification-hygiene-vh2`); its Checker's round 1 returned **SATISFIED_CANDIDATE**
(risk medium, 2 medium + 4 low, dispositioned at `578e358`); repair round `b38a25c` narrowed the tier commit
to a real ACTIVATION and added two pins; the Reviewer's trust audit returned **PASS WITH FINDINGS** (risk
medium, 1 Major + 2 medium + 3 low) — the Major is acceptance item 13, because the full suite is **306
collected / 305 passed / 1 failed** and the red is the e2e test "011.1 timeline: the view opens on the
current day", a CLOSED unit's pin that the Reviewer PROVED pre-dates this unit (identical numbers on the
pre-repair file AND on the pre-VH.2 base file) and whose mechanism it MEASURED (scrollWidth 2808, clientWidth
660, maxScrollLeft 2148, a desired scroll of 2304 for a Sunday, an overhang of exactly 156). That finding is
a human RULING against 011's contract, not a defect of this unit. The review surface is the unit's
diff from base `af3264f`.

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
| NOT CARRIED | tree empty (STRICT form) | `test -z "$(git status --porcelain)"` — **this unit carries no tree-empty clause**: another line's untracked `docs/prd/` drafts are in this worktree, the same condition that made the human waive 010's item 9 on 2026-10-21. The always-applicable forms above are the gate. |

The e2e gate stays self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT dev
server on 3210 and `.local-data/default-workspace` must never be touched. **3211 must be free before
and after every Playwright run** — a live server there makes the run attach to it instead of
starting its own, which silently invalidates the result.

The unit's pins are **characterization pins**: each is green when it is written, and its RED is the
mutation that proves it can fail (VH.1's four pins) or the defect it reproduces (VH.2's four fixes).
Each mutation must be recorded and reverted, and a mutation proof names the tree it belongs to.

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
| NOT CARRIED | tree empty (STRICT form) | `test -z "$(git status --porcelain)"` — **011 carries no tree-empty clause**: another line's untracked `docs/prd/` drafts are in this worktree, the same condition that made the human waive 010's item 9 on 2026-10-21. The always-applicable forms above are the gate. |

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

## product-reentry

Open Loop is read-only. Inspect product evidence, accepted 003 outcomes, deferred follow-ups, and
the current repository state. Do not run product gates or create code.

Pass signal: a bounded Product Re-entry Brief with evidence-backed candidates, an explicit
no-recommendation result, or focused questions identifying missing product evidence.

Prior completion evidence:
`specs/003-local-first-core/tasks.md`,
`specs/003-local-first-core/uat.md`.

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
