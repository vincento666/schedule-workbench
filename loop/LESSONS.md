# Loop Lessons

Store concise, non-obvious lessons that can improve later runs. Do not duplicate progress, specs,
logs, or broad repository documentation.

## Active Lessons

Read this section on every Loop entry. Keep only current evidence-backed rules that change later
execution.

### Prune rule (2026-10-24 — the human's ruling: the RULE only; introducing it deletes no lesson)

The section is capped at 24000 B by `loop/context-pack.sh` (`LOOP_CONTEXT_LESSONS_MAX_BYTES`), and the
cap is a BUDGET, not a moving target: when the section would exceed it, PRUNE per this rule instead of
raising the cap. Raising the cap is a separate, human-visible decision recorded in `loop/TODO.md`.

What LEAVES: a lesson whose evidence no longer holds (the cited code is gone, the forbidden behavior
changed, or a later lesson supersedes it); a lesson now DISCOVERABLE FROM THE REPO (a path, a command
or a document already carries it); a lesson that narrates ONE unit's history, which that unit's ledger
and contract already record. What STAYS, even where a document seems to cover it: a rule that prevents
a RECURRING failure, until the document is proven to carry it. A lesson whose evidence cannot be
located is not current.

WHO: the Orchestrator, at the Compound Gate, on the human's order. A prune is a learning write — it
changes the reviewed surface and needs an incremental Reviewer before the commit. The rule's FIRST
application is a separate, human-visible decision: until it is ordered, the harness truncates the
NEWEST lessons, so the Orchestrator must surface the overflow to the human in the same turn and may
never let it happen silently.

```text
Before writing a criterion, check the DOMAIN PRECONDITION it silently assumes — the phrase may be
unsatisfiable for ANY implementation (VH.1's 改期明天 criterion could not hold for any span: the shift was
at least 3 days). The remedy is not a rewrite but a human RULING that CLARIFIES the phrase, recorded as a
post-acceptance ruling that narrows nothing and leaves the acceptance md5 untouched. Derive the
impossibility yourself first, so the ruling rests on a proof.
```

```text
When adding tests outside tests/, confirm the root Vitest include/exclude does not collect browser
or package-specific specs. Evidence: root vitest.config.ts and loop/VERIFIERS.md.
```

```text
diff_fingerprint travels in the Builder/Checker handoff message, never inside the evidence file it
describes — appending it to tasks.md drifts the fingerprint structurally. Evidence: 004.2 Checker
note and all 004.UAT round handoffs.

A commit cannot carry its own hash either: the hash travels in the handoff, or in a later row that names
the earlier commit.
```

```text
Gates must be isolated from any live manual dev server on all three axes: port, data root, and
build distDir. Sharing web/.next with next build corrupts the dev cache and serves stale chunks
("fixes not visible" incident); sharing the data root lets specs write user workspaces (3 tz-flip
incidents). Prove zero writes via a before/after manifest. Enforced by web/playwright.config.ts +
next.config.ts; keep the invariant when changing the harness.

Those three axes do NOT bound where a spec may write: `web/e2e/screenshots.spec.ts` captures into the
tracked, locked 002 baseline outside the sandbox, so a full gate run dirties the tree and silently
replaces a locked slice's UAT evidence. After any full gate run, `git status` is part of the gate, not a
courtesy: restore unintended writes with `git checkout --` before reading evidence. A gate that leaves
tracked files modified has failed even when every test passes, and a reviewer's or checker's own probe
files inside the repo are part of that manifest — delete them before recording a verdict, then re-run the
gate clean.

The write-isolation check's OPERATIVE form is "the gate run left no TRACKED file modified", read as
before/after snapshot EQUALITY; the absolute `test -z "$(git status --porcelain)"` also forbids
untracked files, so it fails on out-of-scope leftovers it did not create. When the absolute form is
unsatisfiable, say so plainly and check the operative form — do not report the gate as passed, and
do not call it failed for a directory another session left behind. Evidence: 010.1 Checker F4 and
Reviewer finding E (the untracked docs/ directory of a rolled-back parallel session); the absolute
form becomes load-bearing at the slice gate, where acceptance requires an empty
`git status --porcelain`.
```

```text
dnd-kit 6.3.1: onDragMove receives a one-render-stale `over` (over-state syncs in a later effect).
Any drag preview must resolve its target by pointer hit-testing, sharing one resolution function
between preview and drop. Evidence: 004.UAT R4 item 3, web/app/prototype/workspace.tsx
resolveWeekGridTarget.
```

```text
e2e authoring: /api/state returns items id-alphabetical (the storage adapter's own filename sort —
`readJsonDirectory` in `packages/core/src/storage/json-files.ts`), never
insertion order — an order-dependent RED can pass by UUID coin flip. Force the draw or do not depend on
order; and create their own data at the real today instead of relying on fixed seed dates (a mid-round
date rollover broke month tests). Evidence: 004.UAT R4 Builder notes.
```

```text
Deleting an entity must audit every runtime/workspace state holding its id (e.g. activeTimer):
dangling references must be skipped, never thrown — one missing-item throw wedged all timer
routes at 500 permanently. Evidence: 005.7-repair H1, packages/core/src/application/
schedule-service.ts creditActiveTimer skip-path.
```

```text
When the same time/elapsed math exists in both core and web client copies, defensive clamps
(Math.max(0, …)) must be symmetric — a server-only gap let clock skew write negative minutes and
crash the schema. Pin duplicated pure functions with a single consistency unit test across all
copies. Evidence: 005.7-repair items 2+7, tests/web/time-to-minutes.test.ts.
```

```text
e2e for timer/sound UI: assert Web Audio via an addInitScript AudioContext stub counting
oscillator.start (per-navigation counter reset doubles as a restore-silence check); never assert
exact overtime seconds — use a ±1s regex around the fake-clock target; fast-forward with
page.clock runFor, never real waits. Evidence: 005.7-repair items 4+6, web/e2e/focus-timer.spec.ts.
```

```text
API routes that rebuild an entity field-by-field on PUT silently drop any field the route does
not know — actualMinutes was stripped on every edit for a whole slice. Carry unedited fields
forward explicitly, and pin it: edit an unrelated field, then assert the untouched field
survives in canonical state. Evidence: 006.3 deviation + 006.review-repair R1,
web/app/api/items/[id]/route.ts.
```

```text
Optimistic-UI e2e: any canonical-state assertion (reload, /api/state) must first await the
mutation's response (waitForResponse / a waitForItemPut-style helper), or the test races the
in-flight PUT and flakes under load. Evidence: 006.review-repair R3 Checker BLOCKER; helper at
web/e2e/estimates.spec.ts with 9 gated call sites.

A REJECTED write never satisfies an `ok()` wait, so awaiting only `ok()` turns a rejection into a timeout
instead of an assertion: wait for ANY response and assert its status.
```

```text
Module-level `new Date()` in e2e specs is a cross-midnight flake source — derive "today"
inside each test (todayLocal()) and apply skipIfNearLocalMidnight to window-sensitive specs.
page.clock runFor still costs real wall-clock time; size timeouts from measured runtimes with
generous multipliers. Evidence: 006.4a B4/B5 (module-level TODAY bug in capacity.spec.ts;
guards in web/e2e/fixtures.ts).
```

```text
Kill processes only by port-verified PID (`lsof -nP -i :PORT`), never by name or guess — a
Builder once killed the live 3210 UAT server mistaking it for a stale 3211 harness orphan.
Evidence: 006.4b process incident; discipline codified in loop/VERIFIERS.md.

A CANCELLED or aborted Playwright run leaves its e2e server LISTENING on 3211, so the "3211 free before
and after" check must also be made after an ABORTED run — and the orphan is killed by its port-verified
PID, never by name.
```

```text
Overlapping lane layouts (staggered/clamped widths) can fully hide a block behind a sibling —
Playwright toBeVisible cannot see occlusion. Pin perceptual visibility with
document.elementFromPoint hit-testing at the block's center, and prefer disjoint lanes unless
the product explicitly wants overlay stacking. Evidence: 006.UAT R1→R2 (clamp collapsed lanes
to a 2px sliver), web/e2e/week-agenda.spec.ts disappearance pin.
```

```text
Playwright getByRole name matching is substring-based by default — renaming a label so it
becomes a superstring of another ("时间" ⊂ "实际时间") turns existing locators into strict-mode
violations. Use exact: true when labels share substrings. Evidence: 006.UAT R3 zh-CN sweep fix,
web/e2e/table-view.spec.ts.
```

```text
A pin must still hold when the calendar moves. Derive its dates from the surface under test — read
them out of the rendered grid — or freeze the clock inside the test (`page.clock.setFixedTime`) and
prove the time-dependence. A date computed as "the day after the last day of this month" only names
a cell in months whose grid overflows, so a pin that passes today turns the whole gate red in
January. Evidence: 008.4 Checker F1 (the January 2027 grid is 5 weeks ending 2027-01-31, with no
trailing out-of-month cell); the first draft failed under a frozen 2027 clock with
Expected 1 / Received 0, and the rewritten pin passed under five frozen dates.

The same discipline applies to SUB-SECOND time: a pin that claims a timestamp MOVED races the wall
clock, because the workspace write stamps `updatedAt` with MILLISECOND resolution, so two writes in
the same millisecond produce the identical string (measured 20–31 collisions in 40 warm iterations,
while the cold path measured an 11–26ms inter-write gap and so never collided). Freeze the clock —
fake only `Date` (`vi.useFakeTimers({ toFake: ["Date"] })`), so the timers and the file writes stay
real — and assert the EXACT instant instead of `not.toBe`. Measure the collision rate before
believing a pin is safe: twenty passing cold runs prove nothing about the warm path. Evidence:
010.1 (the flake was surfaced by the first Reviewer dispatch and fixed in e66dfee,
tests/core/workspace-week-start.test.ts).
```

```text
Before believing a pin is proven, check what it would do under the OTHER layout it claims to cover.
An assertion located only by a date — a bar's left edge "on Wednesday" — passes under both week
starts, because both weeks contain that date; assert the discriminating dimension (column count,
index) instead. And a mutation whose red is a compile error is not evidence: read the failure and
confirm it is an assertion failure. Evidence: 008.2 Checker F1 (the 3-cell coverage assertion
passed under a monday week; fixed by asserting the column count — Expected 3 / Received 2), 008.4
Mutation B's first attempt failed on "Failed to type check", not on the assertion.
```

```text
When a record claims a pin covers a drift, mutate EACH copy separately and record which pins go
red — a consistency pin that compares a duplicated copy against a shared helper covers the copy and
the shared difference math, not the shared helper's own internals. Asserting the coverage instead
of measuring it overstates the claim. Evidence: 009.1 Checker F1 (the monday result moving one day EARLIER turns 6 pins red with the
consistency pin GREEN; one day LATER turns 7), 009 slice Reviewer F1 (a drift in the shared
`shiftIsoDay` turns only the pre-existing `shiftedSpanEnd` pins red; the consistency pin stays
green).
```

```text
A claim written into a record is a claim about the tree it was measured on, and it must carry the
conditions that reproduce it. A COUNT is bound to its tree: restate it with its composition, or label it
with the tree. A QUOTED COMMAND must be transcribed exactly, WITH its pathspec, and say what it matches
— the BRE form `grep -rn '"monday" \| "sunday"'` and the literal-pipe form `grep -rn '"monday" | "sunday"'`
match different source lines, and the same command over a different pathspec matches a different number
of files, so a hit count is meaningless without BOTH its pathspec and the tree it was measured on (the
numbers this lesson once quoted no longer reproduce — the rule's own point). A DIFF quoted as proof must
use the RANGE form (`git diff <a>..<b> -- <path>`): the working-tree form prints EMPTY once the change is
committed, so the proof stops reproducing the moment the work lands. A DIGEST quoted as evidence must
carry the command that reproduces it, and a verdict that a digest is not reproducible must be re-derived
before it is accepted — the fault is usually the EXTRACTOR, not the artifact (the extraction must run
THROUGH the trailing heading). The SOURCE of a claim can be wrong too: a dispatch brief describing
existing pins is itself a claim about the tree, so a Builder that copies it into the evidence inherits
the error — read the pins off the tree, record the truth, and say so when the brief was wrong.

Correcting a claim does not correct its other copies: the archived change, a module docstring and a test
comment each keep the sentence that was already narrowed. Grep every copy when correcting one, and count
the POINTERS to the claim as copies too — a `file:line` citation goes stale the moment the cited file is
amended, and a stale pointer reads as a false statement about that file. A correction must be labelled
with the tree it belongs to and RE-VERIFIED after the tree moves — re-verify by the test's TITLE and the
cited code's CONTENT, never by the number. Evidence: 009.1 Reviewer F2, 009/010 slice Reviewer F1, 011.2
Checker round-3 F2 and its second repair round, 010.1's four-step ledger correction.
```

```text
A mutation proof must run against the code it mutated, and the way to guarantee that differs by side.
CORE side: REBUILD the core package first — the root Vitest suite imports the BUILT
`packages/core/dist`, and `pnpm exec vitest run <file>` skips the root `pretest` hook
(`pretest = pnpm --filter @schedule-workbench/core run build`). Without the rebuild the mutation never
reaches the test and the pin stays GREEN — a silent false green, not a failed proof. Confirm the
mutation is present in dist before trusting a "the pin is still green" result, and rebuild again
before reading the restored tree. WEB side: confirm the e2e port (3211) is FREE first —
`web/playwright.config.ts` sets `reuseExistingServer: !process.env.CI`, so when something is already
listening on 3211 Playwright SKIPS the `node scripts/distdir-guard.mjs serve` command, and that command
is what BUILDS `.next-e2e`; the harness then serves the PREVIOUS build and a web-source mutation
silently does not take effect. The same trap makes the whole e2e gate meaningless against a stale
server, not only a mutation proof. Evidence: 010.1 M3 attempt 1 (a core-side mutation left the pin
green for exactly this reason), reproduced independently by the 010.1 Checker; 010.2 M4 (the 010.2
Checker confirmed 3211 was free BEFORE the run, and the web-side mutation then turned the pin red as
it should — a stale server would have left it green).

Record WHICH STEP goes red, not merely THAT something did: 011.2's undo pin and its persistence pin
sit on the same gesture, and only two separate mutations (the undo stack no longer pushing; the
server write skipped) show that each bears load alone — they redden DIFFERENT lines. A web-side
mutation can also be run WITHOUT touching the repo: rsync the tree to /tmp (excluding .git, .next*,
.local-data, test-results), patch the port in BOTH `web/scripts/distdir-guard.mjs` and
`web/playwright.config.ts` to a spare port (the guard also restores next-env.d.ts / tsconfig.json
inside the COPY, so the real tree stays clean), run an UNMUTATED baseline first — a red is only
attributable if the baseline was green — then each mutation, restoring byte-identically (md5).
Evidence: 011.2 Checker M4/M5 (round 1, re-derived independently by the Reviewer's trust audit), and
the Reviewer's own out-of-tree mutation runs.

That out-of-tree route is MANDATORY when the write surface is FROZEN: while `loop/CURRENT.md` carries a
`review_fingerprint`, the house's write guard (`loop/hooks/pretool.sh`) refuses every product-source
write, so an in-tree mutation cannot even be attempted. Copy the tree out, patch the port in the copy,
and prove the mutations there — against the tree the Orchestrator fingerprinted.
```

```text
A gate result is only the result of the WINDOW it ran in. The e2e suite's real-clock guards skip one
focus-timer pin between 23:45 and 00:45 local — the mid-block countdown test skips from 23:45
("too close to local midnight for a mid-block countdown") and the ended-block test skips until 00:45
("too close to local midnight for an ended block") — so a run inside that window reports "N-1 passed,
1 skipped" with exit 0 even when nothing is wrong, and NO window in that band can run all of them.
Read the skip REASON before treating it as a regression, and never disable the guard to get a clean
number: re-run in a clean window instead. A "the full suite passed" claim must carry the count AND
say whether a pin was skipped. Evidence: the two guards are repo-verifiable — `web/e2e/focus-timer.spec.ts:456`
(`test.skip(nowMin >= 23*60+45, "too close to local midnight for a mid-block countdown")`) and
`web/e2e/focus-timer.spec.ts:490` (`test.skip(nowMin < 45, "too close to local midnight for an ended block")`) —
and the run history is the 010 slice-closure gate re-run at 23:45–23:48 local, which reported 283 passed
+ 1 skipped with exit 0 (the skip was the mid-block countdown), followed by a re-run after 00:45 local
that confirmed 284/284 on the final tree. (That first run's own log artifact was destroyed by the gate
script's own re-run — see `loop/TODO.md` — so the durable anchors are the two guard lines, not the log.)
```

```text
A truth-layer correction must travel the change route, and one edge of that route bites every time:
revert the truth file to its PRE-change state FIRST — otherwise `openspec archive` aborts with
`RENAMED failed for header "…" - source not found` and changes nothing. Each archived artifact is
one-shot: the CLI cannot re-apply a delta to the file it already produced. It is, however, RE-RUNNABLE
from the committed tree (`git mv` the archived change back, revert the truth file, correct the DELTA,
validate, re-archive), and 011.2 ran it twice more on the same artifact. Consequences: a re-archive
CHANGES the archived delta's bytes, so every earlier byte-diff proof over that file must be labelled with
the tree it belongs to; and the unit keeps exactly ONE archived proposal — a later change is a CORRECTION
of the first, never a second file.

The SECOND edge is VERSION-DEPENDENT and must be re-measured, not assumed: 011.1 recorded that the
`## Purpose` preamble survives only because a human re-applies it by hand, but on openspec 1.1.1 the
preamble SURVIVED the archive on its own — VH.1's Builder and Checker each confirmed that the truth
file's diff against its pre-change state was exactly the three intended lines, with no preamble byte
changed. Re-measure the route's edges on the CLI version in use; do not carry an old version's trap
forward as fact. Evidence: 011.1 repair round F-5/F-6, 011.1 Checker N-2, 011.2's two repair rounds,
VH.1 Builder and Checker.
```

```text
A structural "nothing unexpected is painted here" assertion must enumerate EVERY instance of its
container, not the first: a `.first()` locator turns "nothing unexpected anywhere" into "nothing
unexpected in row one", and a defect drawn only on the later rows passes. Create enough rows for the
strengthening to be non-vacuous (assert the instance count) and enumerate them inside the browser in
one `evaluateAll`, not one call per instance. Evidence: 011.1 Checker N-1 (a tick drawn on every row
except the first slipped through the no-ticks pin).
```

```text
A "pre-existing" or "legacy" label in a finding is a CLAIM about the tree, and it must be MEASURED
before the finding is deferred: 011.2's Checker called the 2 CSS px grab strip on the narrowest bar
"fiddly, not a gate failure", the Orchestrator recorded it as DISCLOSED LEGACY without measuring where
it came from, and the Reviewer's audit measured both trees and found it 011.2-INTRODUCED for the
same-day `time_block` (011.1: no handles at all, a 16px move target; 011.2: both edge handles, a 2px
strip). A deferred finding whose provenance was never measured can hide a regression the unit
introduced — and a user-visible consequence of an ACCEPTED criterion has to go to the human for an
explicit waiver, not into the backlog as "legacy". Evidence: 011.2 Checker round 1 (the label), the
Orchestrator's deferral, the Reviewer's finding 1 (the measurement that overturned it), and the human's
waiver `ask_46540e78a0d137e7074c076e`.
```

```text
Adding a resize handle REMOVES that strip from the bar's MOVE target — measure the grab affordance
whenever handles are added to a bar, and a user-visible consequence of an accepted criterion needs the
HUMAN's waiver, not a backlog entry. Evidence: 011.2 Reviewer finding 1 (011.2's 8px edge handles left a
2px move strip on the 16px floor bar where 011.1 had 16px).
```

```text
A pin that derives its target position from LIVE geometry (e.g. `trackBox.width / 10080`) is
scale-invariant BY CONSTRUCTION and is the right way to pin a tier SNAP (a time-domain property); a pin
that hard-codes a pixel constant is not. When a unit changes a scale constant, say which pins move with
it: 011.2's five e2e pins stayed GREEN when the grid step went 8px -> 16px, and the four that went red
were 011.1's and 007.2's. Evidence: 011.2 Checker M6 (round 1), independently re-derived by the
Reviewer's trust audit.

Measure a geometric pin's margin to the boundary that can actually FLIP the result, not to the nearest
gridline — for a rounding snap that boundary is the MIDPOINT between gridlines. VH.1's Reviewer measured
1.333 px (not the 2.67 px an earlier disposition assumed) for a drop 5 minutes off the 30-minute grid:
those minutes sat below the 03:45 midpoint that would have snapped to 04:00. State the margin and its
precondition: at the 30-minute tier one minute is `TIMELINE_GRID_STEP_PX / 30` px, so a 10-minute margin
is `STEP/3` px and the pin needs `STEP >= 3`. State the precondition's ITEMS and its STRICTNESS
CONVENTION — "the distance to the decisive midpoint is at least 1 px" and "the margin exceeds 1 px" are
different claims, and comparing their numbers across rounds is a category error. Chromium truncates
`clientX` to an integer, so the RESOLVED minute is not the drop's minute.
```

```text
In the item model only a `time_block` may carry `startsAt`/`endsAt` within a SINGLE day — a same-day task
with times is rejected (400), because a task that carries times must carry `endsDate > plainDate`. So a
fixture for "a timed item" is either a `time_block` or a multi-day span; anything else is an invalid
fixture, not a product defect. Evidence: 011.2 Reviewer's probe (its first fixture was a same-day task
with times and the API refused it).
```

```text
`page.locator(...).boundingBox()` on a possibly-absent element AUTO-WAITS to the test timeout —
`.catch(() => null)` does not short-circuit the wait. Count the instances first, then measure. Evidence:
011.2 Reviewer's probe (a missing handle's box waited out the timeout instead of returning null).
```
## Candidate Inbox

Read this section at Compound Gate. Orchestrator gathers candidates from Builder, Checker, Reviewer,
and all Subagents; read-only participants do not edit this file.

### Entry Format

```text
Date:
Context:
Observation:
Evidence:
Source roles:
Next use:
Promotion candidate: none | solution document | verifier/eval | RepoWiki | AGENTS.md
Status: inbox | active | promoted | rejected
```

Prefer a solution document for substantial design or debugging knowledge, a verifier/eval for
repeatable failure signals, RepoWiki for module understanding, and `AGENTS.md` only for stable,
compressed rules needed in most tasks. A completed scan may produce `NO-PROMOTION` and no entry.

```text
Date: 2026-10-23
Context: Slice 011, unit 011.2 — the timeline module's interaction model after 011.1's continuous
wall-clock axis and 011.2's wall-clock drag, tier-granular resize and handles on timed blocks.
Observation: the module now carries THREE granularities that a newcomer will conflate — a DATE-LEVEL
item moves and resizes by whole days; a TIMED item moves and resizes along the wall clock, snapped to
the selected tier; and a TIMED item that spans multiple days is a third case (the bar shifts by whole
days, its edges move along the wall clock). The tier is simultaneously the drag grid AND the zoom, with
a constant 8px grid step. None of this is discoverable from one file: the split lives across
web/app/lib/timeline-layout.ts, web/app/components/timeline-view.tsx, web/app/prototype/workspace.tsx,
the truth layer's timeline-view spec and 011's ledger. 011.2 repeatedly paid module-understanding cost
on exactly these points (the archive route, the rule that only a `time_block` may be same-day timed, the
2px grab strip, the "derive your target from live geometry" pin design).
Evidence: 011.2's three Checker rounds and the Reviewer's trust audit; the truth layer's "Span
interaction" requirement; the contract's 011.1 and 011.2 sections.
Source roles: Builder, Checker (three rounds), Reviewer, Orchestrator.
Next use: when the RepoWiki is initialized (its navigation page does not exist yet — loop/README.md
records RepoWiki as UNRESOLVED), write a "Core Modules/timeline-view.md" page carrying this map, linked
to the truth layer and 011's ledger. Until then, read the truth layer's timeline-view spec first — it is
the canonical behavior statement, and 011's contract carries the geometry.
Promotion candidate: RepoWiki
Status: inbox
```

```text
Date: 2026-10-21
Context: Slice 010, unit 010.2 — the settings popover's 周起始 control, a CONTROLLED native `<select>`
whose value comes from the stored workspace week start.
Observation: a controlled control restores the stored value only if a RE-RENDER happens after the
commit is refused. Two paths break that: (a) a transport failure — `adapter.updateWeekStart` awaits an
unguarded `fetch`, so the rejection propagates and `setError` never runs, leaving an unhandled
rejection, no inline error, and the control showing the un-committed value; (b) a SECOND consecutive
identical refusal — `setError` is called with the SAME string, React's `useState` eager bailout skips
the re-render, and the controlled value is never restored. The FIRST refusal is proven to revert
(the e2e pin `toHaveValue("monday")` is green).
**2026-10-25: PARTLY FALSIFIED — see the 2026-10-25 entry at the end of this inbox.** Point (b) above is FALSIFIED: react-dom 19.2.8 restores a controlled `<select>`'s OWN value from the prop at the END of the change event (`restoreStateOfTarget` → `case "select"` → `updateOptions`), so React's eager `useState` bailout does NOT strand the control on an un-committed value — VH.2's Builder, Checker and Reviewer each measured it. The second hazard — the un-guarded `fetch` whose rejection escapes the `void` call, so NO inline error is set — is CONFIRMED and is now a backlog row in `loop/TODO.md`. The text above is kept as recorded.
Evidence: 010 slice Reviewer F5 — MECHANISM-DERIVED, NOT REPRODUCED: both paths need a transport
failure or two consecutive 5xx, and no pin exercises them. The unguarded-`fetch` shape is NOT new to
010.2: the 005.6 capacity path (`adapter.updateDailyCapacity` → `void onCommit(...)`) has the same
hole, so 010.2 mirrored an existing pattern rather than introducing a new class.
Source roles: Reviewer (slice-level trust audit).
Next use: if a controlled control ever has to restore a value on a refused commit, restore the DOM
value directly (the 005.6 capacity path already does this for an INVALID value with
`input.value = String(capacity)`) or key the control on the committed value, rather than relying on a
state change to force a re-render. Reproduce first, then promote.
Promotion candidate: none
Status: inbox
```

```text
Date: 2026-10-23
Context: Slice 011, unit 011.1 — the acceptance clause "every new string comes from
`web/app/lib/strings.ts` in zh-CN; no hardcoded user-facing literal" (acceptance 14), and the e2e
pin written to cover it.
Observation: pinning the VALUE of a string by its zh-CN literal does not satisfy a clause that names
its SOURCE. The pin added in this round compares the rendered accessible name with
`strings.timelineView.tierNames[tier]` read from the module — so a component that hardcodes a
label and leaves it DRIFTED from the module fails the pin, but a component that hardcodes the very
same literal passes it. The pin therefore asserts VALUE EQUALITY, not provenance, and the repo has
no lint that scans components for hardcoded user-facing literals.
Evidence: 011.1 Checker round 2, unpinned-claim 3 ("the zh-CN values are pinned, the 'comes from
strings.ts' half has no gate"); 011.1 Reviewer F-3 (the same pin's comment overstated what the
assertion delivers — the comment was corrected in this round).
Source roles: Checker (round 2), Reviewer (trust audit), Orchestrator.
Next use: when a contract clause names a source of truth, either (a) import that module in the spec
and compare, and say plainly in the comment that this catches DRIFT but not duplication, or (b) add
the lint that scans the component for the literal. Do not let a comment claim provenance that the
assertion cannot deliver.
Promotion candidate: none
Status: inbox
```

```text
Date: 2026-10-24
Context: VH.1 — the truth-layer pins of the rollover dialog's outside click, and the verification-hygiene
contract's repair rounds.
Observation: a pin that claims "nothing changed" must be able to SEE a change, and there are two ways it
silently cannot. (1) The compared field set must cover every field a write touches — the item model
carries `version` and `updatedAt`, which EVERY write bumps, so a write touching only `estimatedMinutes`
left the compared set identical and the pin reported GREEN on a demonstrably written item. (2) A bounded
probe window does not make a negative proposition true — with a window of three reads 150 ms apart, a
write that settles 400 ms later was invisible: three reads at t=0/159/320 ms all saw the old value, and
1.5 s later the same item had changed. The working shape is TWO INDEPENDENT SIGNALS inside the window: an
exhaustive field-set comparison (plus a coverage guard that turns the pin red if the model grows a field
the comparison does not carry), and a mutating-request log armed before the interaction — the request log
is what catches a REFUSED write, which leaves no state trace at all.
**2026-10-26: DEFERRED to the next prune cycle.** The corrected prune leaves **494 characters** (351 B) of headroom against the 24000 cap, and this entry's condensed Active form measures about **414 characters** — promoting it now would land the section at ~99.7% full, the condition under which the harness silently truncates the newest lesson (the 2026-10-23 incident). The cap is a BUDGET, not a moving target, so this entry stays in the Candidate Inbox with its full text, and the human may order it sooner if a deeper prune is accepted first.
Evidence: the incremental Reviewer over VH.1's post-repair surface reproduced both false greens
(a delayed write and a field-only write, each reported `1 passed`) and the repair round closed them; the
repair Builder added a sixth proof showing the request-log assertion is not vacuous. The existing lesson
about enumerating every instance of a container is the same family and is now generalized by it.
Source roles: Reviewer, Builder, Orchestrator.
Next use: any pin that asserts a negative ("nothing changed", "no request", "nothing painted here").
Promotion candidate: AGENTS.md only if it stays stable and short; otherwise Active Lessons.
Status: inbox
```

```text
Date: 2026-10-24
Context: the verification-hygiene contract's VH.1.2 criterion and the human's post-acceptance ruling.
Observation: a criterion can be UNSATISFIABLE for any implementation, and no amount of careful building
fixes it. VH.1.2 read "改期明天 moves a spanning item's end with it — both moved by exactly one day"; the
rollover dialog lists only rows whose end is before today, and a span needs `plainDate < endsDate`, so
`plainDate <= today - 2` and the shift is at least 3 days. The remedy is not a rewrite of the criterion
but a human RULING that CLARIFIES the phrase ("the date becomes tomorrow and the end moves with it — both
endpoints shift by the same number of days, the span's length in days is unchanged, and the change is
undoable"), recorded as a post-acceptance ruling that narrows nothing and leaves the acceptance md5
untouched. Derive the impossibility yourself BEFORE asking, so the ruling rests on a proof.
Evidence: the human's ruling `ask_204c2a21d344ac8bff3b0b48`; the Orchestrator's independent re-derivation
of the ≥ 3-day bound; the contract's post-acceptance ruling section.
Source roles: human, Orchestrator.
Next use: before writing any criterion, ask what domain precondition the phrase assumes.
Promotion candidate: Active Lessons (short, stable, needed in most contract work) — pending the prune. — promoted 2026-10-26 as its OWN block — it now OPENS the Active Lessons section (the prune's scope two). The candidate surface was AGENTS.md; it landed in the Active Lessons instead
Status: promoted
```

```text
Date: 2026-10-24
Context: the verification-hygiene unit's audits over a frozen surface.
Observation: while `loop/CURRENT.md` carries a `review_fingerprint`, the house's own write guard
(`loop/hooks/pretool.sh`) refuses EVERY product-source write, so an in-tree mutation cannot even be
attempted — the out-of-tree copy route (copy the tree out, patch the port in the copy, run an UNMUTATED
baseline first, then each mutation, restoring byte-identically) is not a convenience but the ONLY route.
The audited tree must be the one the Orchestrator recorded the fingerprint for.
Evidence: three Reviewer/Checker audits of this unit each took the out-of-tree route (ports 3211/3212),
and the guard's own refusal is in `loop/hooks/pretool.sh:290-305`.
Source roles: Reviewer, Builder, Orchestrator.
Next use: every audit whose surface is frozen, i.e. every review that follows a reviewed write.
Promotion candidate: Active Lessons (merge into the existing mutation-proof lesson) — pending the prune. — promoted 2026-10-26 by MERGING into the mutation-proof lesson's block (the prune's scope two)
Status: promoted
```

```text
Date: 2026-10-24
Context: the e2e harness's self-isolation on port 3211.
Observation: a CANCELLED or aborted Playwright run leaves its e2e server LISTENING on 3211 (Playwright
tears the webServer down without delivering SIGINT), so the "3211 free before and after" check must also
be made after an ABORTED run, not only after a clean one — and the orphan is killed by its port-verified
PID, never by name. A leftover 3211 also makes the next run meaningless: `reuseExistingServer: !CI` makes
Playwright skip the build and serve the PREVIOUS build, so a web-source mutation silently does not take
effect.
Evidence: the repair round measured the orphan (PID 58971) and killed it by port; the existing lesson
about the stale-build trap names the same port from the other side.
Source roles: Builder, Orchestrator.
Next use: any cancelled Playwright run, and every "is 3211 free?" check.
Promotion candidate: Active Lessons (merge into the port-verified-PID lesson) — pending the prune. — promoted 2026-10-26 by MERGING into the port-verified-PID lesson's block (the prune's scope two)
Status: promoted
```

```text
Date: 2026-10-24
Context: e2e pins that wait on a write the product may REFUSE.
Observation: a rejected write never satisfies an `ok()` wait, so a test that awaits only `response.ok()`
turns a refusal into a TIMEOUT instead of an assertion — the failure then looks like a flake rather than
the refusal it is. Wait for ANY response and assert its status.
Evidence: the verification-hygiene unit's settings work (a refused week-start commit), and the existing
optimistic-UI lesson, which covers the opposite hazard (a canonical-state read racing an in-flight PUT).
Source roles: Builder, Orchestrator.
Next use: any e2e that awaits a write which can be refused (a refused setting commit, a refused
disposition).
Promotion candidate: Active Lessons (merge into the optimistic-UI lesson) — pending the prune. — promoted 2026-10-26 by MERGING into the optimistic-UI lesson's block (the prune's scope two)
Status: promoted
```

```text
Date: 2026-10-24
Context: the verification-hygiene unit's commits and their evidence rows.
Observation: a commit cannot carry its OWN hash — the hash travels in the Builder/Checker handoff, or in a
later ledger row that names the earlier commit. The same holds for the diff fingerprint, which never
enters the evidence file it describes.
Evidence: the repair round's handoff, which reports the commit and the fingerprint separately because a
commit message cannot name itself.
Source roles: Builder, Orchestrator.
Next use: every commit whose message or ledger row wants to name itself.
Promotion candidate: Active Lessons (merge into the fingerprint lesson) — pending the prune. — promoted 2026-10-26 by MERGING into the fingerprint lesson's block (the prune's scope two)
Status: promoted
```

```text
Date: 2026-10-24
Context: the incremental Reviewer's re-audit of VH.1's post-repair surface.
Observation: a correction is a CLAIM ABOUT A TREE. The previous round's seven `file:line` corrections
were true of the tree they were measured on and stopped being true the moment the next commit inserted
lines above them — the repair round's 59-line insertion moved every cited line in one spec file by +59,
and one pointer had never been corrected at all, while the disposition claimed it had been. A correction
must be labelled with the tree it belongs to and RE-VERIFIED after the tree moves; re-verify by the
test's TITLE and the cited code's CONTENT, never by the number.
Evidence: the incremental Reviewer's finding, and the twice-repeated failure of the same disposition.
Source roles: Reviewer, Orchestrator.
Next use: every correction of a `file:line` citation, count or byte figure in an evidence record.
Promotion candidate: Active Lessons (merge into the "claims written into records" family) — pending the prune. — promoted 2026-10-26 by MERGING into the 'claims written into records' lesson's block (the prune's scope two)
Status: promoted
```

```text
Date: 2026-10-24
Context: VH.1.4's pin on a timed multi-day span's edge resize.
Observation: measure a geometric pin's margin to the boundary that can actually FLIP the result, not to
the nearest gridline — for a rounding snap that boundary is the MIDPOINT between gridlines (a drop at
03:40 sat only 1.333 px below the decisive 03:45 midpoint, not the 2.67 px an earlier disposition
assumed), and the margin scales with the pixel constant (`TIMELINE_GRID_STEP_PX` 8, the same at every
tier: the 30-minute tier runs 16 px per hour, so one minute is `STEP/30` px). State the precondition's
ITEMS and its STRICTNESS CONVENTION — "the distance to the decisive midpoint is at least 1 px" and "the
margin exceeds 1 px" are different claims, and comparing their numbers across rounds is a category
error. Chromium truncates `clientX` to an integer, so the RESOLVED minute is not the drop's minute.
Evidence: the Reviewer's measurements (and its failed attempt to falsify the `STEP >= 3` precondition:
with the tier snap disabled the pin stayed red at both STEP=8 and STEP=3).
Source roles: Reviewer, Builder, Orchestrator.
Next use: every pixel-snapped pin.
Promotion candidate: Active Lessons (merge into the live-geometry lesson) — pending the prune. — promoted 2026-10-26 by MERGING into the live-geometry lesson's block (the prune's scope two)
Status: promoted
```

```text
Date: 2026-10-25
Context: VH.2.3 — the tier control's first click after a dnd-kit drag ends, and the repair round that
narrowed it.
Observation: two rules came out of the same fix. (1) DEFINE THE TRIGGER BY ACTIVATION, NOT BY A RAW
POINTER EVENT. `pointerdown` fires for EVERY pointer button and for a press that is dragged away, so a
control bound to it answers gestures that are not activations at all; a right-click dispatches NO `click`
(only `auxclick`), and a press that is dragged away dispatches its click to the COMMON ANCESTOR of the
press and the release, never to the button. Binding the control to the browser's own `click` and letting
the browser decide the target makes both non-activation gestures fall out for free. (2) PROVE THE
WORKAROUND IS LOAD-BEARING BY MAKING THE ORIGINAL PATH INVISIBLE. A green pin cannot tell "the new path
works" from "the old path still works" — the decisive counterfactual is to count the events the OLD path
would have received: with dnd-kit's post-drag swallow armed, a button-level click counter recorded ZERO
clicks at the button while the tier still switched, which only a window capture-phase listener can
explain.
Evidence: the Checker's F-1 and F-2 (a right-click and a press-and-drag-away both switched the tier); the
repair round's two new pins plus its M1 and M2 mutations; the Reviewer's decisive probe and its reading
of the installed dnd-kit 6.3.1 (`AbstractPointerSensor.detach` arms a document capture-phase
`stopPropagation` for 50 ms after a drag).
Source roles: Checker, Builder (repair round), Reviewer, Orchestrator.
Next use: any control that must answer a click the framework swallows, and any UI that must distinguish a
real activation from a raw pointer gesture.
Promotion candidate: Active Lessons (merge into the activation / first-click family) — pending the prune.
Status: inbox
```

```text
Date: 2026-10-25
Context: VH.2b — the controlled-revert question the verification-hygiene contract asked ("reproduced and
fixed, or refuted with recorded evidence"), and the 2026-10-21 Candidate Inbox entry above about a
controlled control that fails to restore.
Observation: a REFUTATION IS A RESULT, and the CONDITION inside a promise decides what counts as a
counterexample. The truth layer's scenario is conditioned on "WHEN the server refuses", so a TRANSPORT
FAILURE is a DIFFERENT path, not a counterexample: the promise is MET for a refusal and merely SILENT
elsewhere, and the honest verdict is "the promise holds under the attempts made, and the uncovered path is
disclosed" — never "verified forever", and never "the promise is broken". The mechanism behind it is worth
recording: a CONTROLLED native `<select>` restores its own DOM value from the prop at the END of the
change event, with NO re-render involved — react-dom 19.2.8's `restoreStateOfTarget` → `case "select"` →
`updateOptions(target, !!props.multiple, props.value, !1)` (the helper's signature is `updateOptions(node,
multiple, propValue, setDefaultSelected)`, so the value is the THIRD argument, and the DOM value is taken from
the prop). React 19 **removed** the `restoreStateIfNeeded`/`enqueueStateRestore` helpers (both present in React
16–18) and inlined their bodies into `batchedUpdates$1`; `restoreTarget`/`restoreQueue` are unchanged, and
`restoreStateOfTarget` has existed under that name since React 16. That is why React's eager `useState` bailout
does not strand the control on an un-committed value. This CORRECTS the 2026-10-21 entry above: its point (b) —
that a second identical refusal leaves the controlled value un-restored — is FALSIFIED, and its second hazard
(the un-guarded `fetch`) is CONFIRMED.
Evidence: the Builder's three refusals and its characterising pin (the mutation `value` →
`defaultValue` gives Expected `monday` / Received `sunday`); the Checker's decisive probe (the request
delayed 3000 ms, the control read 11 ms after the route was hit — still `monday`); the Reviewer's five
probes and its reading of the installed react-dom.
Source roles: Builder, Checker, Reviewer, Orchestrator.
Next use: any "reproduce or refute" question about a promise, and any controlled control whose value must
be restored after a refused commit.
Promotion candidate: Active Lessons (merge into the controlled-control family; the react-dom mechanism is
RepoWiki-shaped) — pending the prune.
Status: inbox
```

```text
Date: 2026-10-25
Context: the VH.2 Reviewer's F6 — a full-suite failure in the e2e test "011.1 timeline: the view opens on
the current day" that appeared during this unit.
Observation: when a gate turns red inside a unit, establish INDEPENDENCE by reverting to the BASE of the
unit, not only to the state before your last change — the Reviewer ran the failing test against THREE
product-file states (current, pre-repair, and the pre-unit base) and got the IDENTICAL numbers on the two
older ones, which moved the failure out of the unit's diff entirely. Independence needs the BASE, because
"it predates my last change" is not "it predates my unit". Pair it with the mechanism MEASURED from the
running product rather than argued: scrollWidth 2808, clientWidth 660, maxScrollLeft 2148, a desired scroll
of 2304 for a Sunday (index 6) and an overhang of exactly the observed 156 px. A promise that the geometry
makes UNSATISFIABLE on some days (a closed unit's "the current day is at the left edge of the viewport"
when today is the LAST visible day) is then a RULING for the human, not a bug for the builder.
Evidence: the Reviewer's three-state run and its geometry probe; the Builder's independent reproduction
with the pre-repair file; the Orchestrator's own re-derivation of the same arithmetic.
Source roles: Builder, Reviewer, Orchestrator.
Next use: any red that appears mid-unit, and any calendar-dependent promise.
Promotion candidate: Active Lessons (merge into the "claims written into records" / calendar family) —
pending the prune.
Status: inbox
```

```text
Date: 2026-10-25
Context: writing VH.2's reviewed `review_fingerprint` into `loop/CURRENT.md`.
Observation: the fingerprint's `current-basis` hash covers EVERY line of `loop/CURRENT.md` except the
stripped ones (`status`, `last_run`, `checker`, `reviewer`, `review_fingerprint`, `next`) — and "stripped"
means the whole LINE, so the stripped FIELDS are excluded but a PROSE COMMENT beside them is not. Adding a
three-line comment next to the `review_fingerprint` field changed the recorded value from `5e69a600…` to
`20d4ff60…` without touching a single stripped field. The house's own explanation of the field lives in the
comment block at the TOP of the file, where it is equally inside the hash — so the rule is not "keep
comments out of the pointer" but "COMPUTE THE VALUE LAST, over the final content, and RE-VERIFY it after the
field is written". A fingerprint that was computed before the last edit is stale, and the prepush gate's
equality check would catch it — but only at push time, which this repo never reaches.
Evidence: the Orchestrator's own near-miss during VH.2's learning write (the value changed after the field
was written), and the incremental Reviewer's independent re-derivation at two bases.
Source roles: Orchestrator.
Next use: every write of `loop/CURRENT.md` that is followed by a fingerprint, and every pointer edit that
adds prose.
Promotion candidate: Active Lessons (merge into the fingerprint family) — pending the prune.
Status: inbox
```


```text
Date: 2026-10-29
Context: the verification-hygiene unit's and slice 011's gate clauses that read "3210 = PID 53795 and untouched"
Observation: expressing "do not touch somebody's service" with an EPHEMERAL IDENTIFIER (one concrete PID) makes
  the clause literally unsatisfiable once the machine reboots — and the only way to satisfy it is to do the very
  thing the clause forbids (start that service with that exact PID). Write such a clause as INTENT plus a
  RECORDED OBSERVATION: the service is left as found, its observed state is recorded as measured, and the run
  must not start, stop or restart it. That is STRONGER than the original, which forbade only "altering" it.
  The same reading applies to any "must never be touched" clause: prefer the intent wording, and never let an
  identifier stand in for a prohibition.
Evidence: the host rebooted twice after the 2026-10-26 measurement (last reboot: 2026-10-26 21:40 and
  2026-10-27 16:07) and the user's UAT dev server on 3210 did not come back; lsof -nP -iTCP:3210 -sTCP:LISTEN
  was empty and ps -p 53795 had no such process. On the tree at `a029fbe` the same clause class stood LIVE in
  SEVEN places — LIVE meaning a clause a run on that tree still had to satisfy, not a dated record of a closed
  unit's gates: the pointer's `success_predicate` (4) and its `next:` line, the verification-hygiene contract's
  VH.3 item 4, its acceptance item 13, its own `## Verification` command block (whose comment read "must be PID
  53795"), slice 011's contract 011.5 item 8, and slice 011's ledger 011.5 row. Commit 7c817d7 reworded SIX of
  them — the pointer's two, VH.3 item 4, the verification command block, 011.5 item 8 and the 011 ledger row;
  the acceptance item 13 STILL literally reads "3210 is PID 53795 and untouched" because it sits inside the
  md5-protected Objective Acceptance block and was therefore clarified by a post-acceptance ruling OUTSIDE that
  block. The dated occurrences elsewhere — `loop/VERIFIERS.md`'s closure records, the closed units' ledger rows,
  the checkpoint's 2026-10-26 block — keep their literal wording: a record's number is a claim about the tree
  it was measured on, and rewriting a closed unit's evidence row would reopen a verdict reached under its own
  freeze. The occurrence count is not visible from any single place, so the fix has to be a SWEEP over the whole
  write surface, not a patch at the reported spot.
Source roles: Reviewer, Orchestrator.
Next use: any gate clause that names a PID, a port's owning process, or another ephemeral identifier; and any
  correction found in one place that must be swept across a contract, a pointer, a verifier file and two ledgers.
Promotion candidate: AGENTS.md
Status: inbox
```

```text
Date: 2026-10-29
Context: records written while the environment changed under them
Observation: a CAUSAL ADVERB about an environment ("it stopped on its own") is an assertion about an UNKNOWN
  cause; a reboot is an equally sufficient explanation the record does not consider. Write "the cause is NOT
  established here" plus the measured facts. And a command that reports the CURRENT state cannot prove a
  PAST event: sysctl kern.boottime shows the boot in effect now, so it stops reproducing the cited date after
  the next reboot — cite last reboot for a historical reboot and name sysctl kern.boottime only for the current
  boot.
Evidence: the incremental Reviewer found that the cited command no longer reproduced the cited date after a
  second reboot, and flagged the causal phrase as stronger than the measurement; sysctl kern.boottime now
  reports 2026-10-27 16:07:40 while last reboot lists both 2026-10-26 21:40 and 2026-10-27 16:07.
Source roles: Reviewer, Orchestrator.
Next use: any record that describes an environment event the writer did not cause, and any record that cites a
  command as evidence for a historical fact — the latter clause is destined for the Active Lessons' "claims
  written into records" family at the next prune, NOT for AGENTS.md.
Promotion candidate: AGENTS.md
Status: inbox
```

```text
Date: 2026-10-29
Context: an eight-round incremental Reviewer chain over one records write surface
Observation: in a multi-round incremental review, EVERY round's disposition is itself a new write surface, so
  a PASS only ever covers the tree that round audited. Assume "this is the last round" is wrong: re-derive the
  fingerprint, re-dispatch, and enumerate the previous round's findings EXPLICITLY alongside the new ones.
  Two failure shapes recur here and are worth naming: (a) a correction applied at the reported spot while the
  SAME defect class survives in a sibling location the round did not enumerate — the fix must be a sweep; and
  (b) a Reviewer that ends a turn without delivering its structured block has produced no verdict, so its task
  must be continued (task_append) rather than treated as a pass.
Evidence: an eight-round incremental Reviewer chain over one records write surface — rounds 1–8, one of them interrupted
  by a network error and therefore carrying no verdict, the last PASS (risk low). That chain's per-round verdicts are
  recorded in commit `7c817d7`'s message. The numbered findings F-1…F-12 and V-1…V-12 belong to a DIFFERENT chain — the
  four-reviewer chain over base `338e2d7` (risk medium, medium, low, low), whose rounds 1 and 2 raised them, recorded in
  commit `6b496b0`'s message and in `specs/011-gantt-time-axis/tasks.md`'s "011.5 prelude" row. The eight-round chain's own
  findings are not numbered F-1…F-12 or V-1…V-12.
Source roles: Reviewer, Orchestrator.
Next use: any incremental review chain that spans more than one round. The "continue it instead of passing it"
  clause is the STANDING rule until the guard exists: loop/TODO.md holds the capability to be BUILT, not the
  rule to follow. The Observation's FIRST clauses (a PASS covers only the tree that round audited; re-derive the
  fingerprint, re-dispatch and enumerate the previous round's findings explicitly) reached no always-loaded file
  — the first is carried by `loop/README.md` and `loop/agents/reviewer.md` — and stay here. This entry and its two
  sisters keep `Status: inbox`: each entry's promotion-target rule was delivered to the root `AGENTS.md`, while `Status: promoted` marks
  a merge into the Active Lessons, which the human's deferred drain has not done.
Promotion candidate: AGENTS.md
Status: inbox
```
