# Loop Lessons

Store concise, non-obvious lessons that can improve later runs. Do not duplicate progress, specs,
logs, or broad repository documentation.

## Active Lessons

Read this section on every Loop entry. Keep only current evidence-backed rules that change later
execution. The section is capped at 24000 B by `loop/context-pack.sh` (`LOOP_CONTEXT_LESSONS_MAX_BYTES`);
when it would exceed the cap, PRUNE per the rule in `loop/README.md` instead of raising the cap. Raising
the cap is a separate, human-visible decision recorded in `loop/TODO.md`.

```text
When adding tests outside tests/, confirm the root Vitest include/exclude does not collect browser
or package-specific specs. Evidence: root vitest.config.ts and loop/VERIFIERS.md.
Before writing a criterion, check the DOMAIN PRECONDITION it silently assumes — the phrase may be
unsatisfiable for ANY implementation (VH.1's 改期明天 criterion could not hold for any span: the shift was
at least 3 days). The remedy is not a rewrite but a human RULING that CLARIFIES the phrase, recorded as a
post-acceptance ruling that narrows nothing and leaves the acceptance md5 untouched. Derive the
impossibility yourself first, so the ruling rests on a proof.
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

Define a control's TRIGGER BY ACTIVATION, not by a raw pointer event: `pointerdown` fires for every
button and for a press that is dragged away, so a control bound to it answers gestures that are not
activations at all — a right-click dispatches no `click`, and a press dragged away dispatches its click
to the COMMON ANCESTOR, never to the button. Bind the control to the browser's own `click` and let the
browser pick the target, and non-activation gestures fall out for free. Then prove the workaround is
LOAD-BEARING by making the original path invisible: count the events the OLD path would have received —
with dnd-kit's post-drag swallow armed (a document capture-phase `stopPropagation` for 50 ms after a
drag), a button-level click counter recorded ZERO clicks at the button while the tier still switched.
Evidence: VH.2.3's Checker F-1/F-2 (a right-click and a press-and-drag-away both switched the tier), the
repair round's two pins and its M1/M2 mutations, the Reviewer's decisive probe.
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

And the hit-test criterion has its OWN blind spot: Chromium's `elementFromPoint` AND `elementsFromPoint`
do NOT return a `pointer-events: none` element, so such an occluder is invisible to it — pin the OCCLUDER
itself too, and prove the pin by mutating the occluder to `pointer-events: none` (011.3's MU15).
```

```text
Playwright getByRole name matching is substring-based by default — renaming a label so it
becomes a superstring of another ("时间" ⊂ "实际时间") turns existing locators into strict-mode
violations. Use exact: true when labels share substrings. Evidence: 006.UAT R3 zh-CN sweep fix,
web/e2e/table-view.spec.ts.

And pinning a string's VALUE by its zh-CN literal does not satisfy a clause that names its SOURCE: a
component that hardcodes the very same literal passes the equality pin, and the repo has no lint that
scans components for hardcoded user-facing literals. Either import the module and compare, and say
plainly in the comment that this catches DRIFT but not duplication, or add the lint — never let a comment
claim provenance the assertion cannot deliver. Evidence: 011.1 Checker round 2 unpinned-claim 3, and its
Reviewer F-3.
```

```text
A pin must still hold when the calendar moves; the DAY-level form of that rule is distilled
into the root `AGENTS.md`.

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

When a gate turns red inside a unit, establish INDEPENDENCE by reverting to the BASE of the unit, not
only to the state before your last change — "it predates my last change" is not "it predates my unit".
And a promise the geometry makes UNSATISFIABLE on some days is then a RULING for the human, not a bug
for the builder. Evidence: VH.2's Reviewer F6, which ran the failing test against three product-file
states and got identical numbers on the two older ones.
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

A REFUTATION IS A RESULT, and the CONDITION inside a promise decides what counts as a counterexample: the
truth layer's scenario is conditioned on "WHEN the server refuses", so a TRANSPORT FAILURE is a
DIFFERENT path, not a counterexample. The honest verdict is "the promise holds under the attempts made,
and the uncovered path is disclosed" — never "verified forever", and never "the promise is broken".
Evidence: VH.2b's Builder, Checker and Reviewer.

The fingerprint's `current-basis` hash covers EVERY line of `loop/CURRENT.md` except the stripped ones,
and "stripped" means the whole LINE — a PROSE COMMENT beside a stripped field is still inside the hash.
So the rule is not "keep comments out of the pointer" but "COMPUTE THE VALUE LAST, over the final
content, and RE-VERIFY it after the field is written": a value computed before the last edit is stale.
Evidence: the Orchestrator's near-miss during VH.2's learning write, and the incremental Reviewer's
independent re-derivation at two bases.

And a command that reports the CURRENT state cannot prove a PAST event: `sysctl kern.boottime` shows
the boot in effect now, so it stops reproducing the cited date after the next reboot — cite
`last reboot` for a historical reboot and name `sysctl kern.boottime` only for the current boot.
Evidence: the incremental Reviewer that found the cited command no longer reproduced the cited date
after a second reboot.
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
A truth-layer correction must travel the change route, and one edge of that route bites every time:
revert the truth file to its PRE-change state FIRST — otherwise `openspec archive` aborts with
`RENAMED failed for header "…" - source not found` and changes nothing. Each archived artifact is
one-shot: the CLI cannot re-apply a delta to the file it already produced. It is, however, RE-RUNNABLE
from the committed tree (`git mv` the archived change back, revert the truth file, correct the DELTA,
validate, re-archive), and 011.2 ran it twice more on the same artifact. Consequences: a re-archive
CHANGES the archived delta's bytes, so every earlier byte-diff proof over that file must be labelled with
the tree it belongs to; and the unit keeps exactly ONE archived proposal — a later change is a CORRECTION
of the first, never a second file.

The SECOND edge is VERSION-DEPENDENT and must be re-measured, not assumed: on openspec 1.1.1 the
`## Purpose` preamble SURVIVED the archive on its own, where an earlier version needed a human to
re-apply it by hand. Re-measure the route's edges on the CLI version in use; do not carry an old
version's trap forward as fact. Evidence: 011.1 repair round F-5/F-6, 011.1 Checker N-2, 011.2's two
repair rounds, VH.1 Builder and Checker.
```

```text
A "pre-existing" or "legacy" label in a finding is a CLAIM about the tree, and it must be MEASURED
before the finding is deferred: 011.2's Checker called the 2 CSS px grab strip on the narrowest bar
"fiddly, not a gate failure", the Orchestrator recorded it as DISCLOSED LEGACY without measuring where
it came from, and the Reviewer's audit measured both trees and found it 011.2-INTRODUCED for the
same-day `time_block` (011.1: no handles at all, a 16px move target; 011.2: both edge handles, a 2px
strip). A deferred finding whose provenance was never measured can hide a regression the unit
introduced — and a user-visible consequence of an ACCEPTED criterion has to go to the human for an
explicit waiver, not into the backlog as "legacy". And adding a resize handle REMOVES that strip
from the bar's MOVE target — measure the grab affordance whenever handles are added to a bar.
Evidence: 011.2 Checker round 1 (the label), the
Orchestrator's deferral, the Reviewer's finding 1 (the measurement that overturned it), and the human's
waiver `ask_46540e78a0d137e7074c076e`.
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
`page.locator(...).boundingBox()` on a possibly-absent element AUTO-WAITS to the test timeout —
`.catch(() => null)` does not short-circuit the wait. Count the instances first, then measure. Evidence:
011.2 Reviewer's probe (a missing handle's box waited out the timeout instead of returning null).
```

```text
A pin that claims "nothing changed" must be able to SEE a change, and there are two ways it silently
cannot. (1) The compared field set must cover every field a write touches — the item model carries
`version` and `updatedAt`, which EVERY write bumps, so a write touching only `estimatedMinutes` left the
compared set identical and the pin reported GREEN on a demonstrably written item. (2) A bounded probe
window does not make a negative proposition true — three reads 150 ms apart missed a write that settled
400 ms later. The working shape is TWO INDEPENDENT SIGNALS inside the window: an exhaustive
field-set comparison plus a coverage guard that turns the pin red if the model grows a field the
comparison does not carry, AND a mutating-request log armed before the interaction — the request log is
what catches a REFUSED write, which leaves no state trace at all. The same shape generalizes "nothing
unexpected anywhere": enumerate EVERY instance of the container in one pass, never the first, and make
the enumeration non-vacuous by asserting the instance count. Evidence: VH.1's incremental Reviewer,
which reproduced both false greens, and the repair round's sixth proof.
```

```text
A pin whose expectation is DERIVED FROM THE SURFACE can still be a tautology: deriving "the scroll the
axis asked for" from the DOM proves only that the axis asked for what the pin expected. When a pin replaces
an exact geometric promise, keep asserting that OLD promise on the days where it still holds — here, the
reachable days of the visible week — so the rewrite cannot silently weaken what a closed slice pinned.
Evidence: 011.5 (2026-11-14), the rewritten 011.1 timeline pin.
```

## Candidate Inbox

Candidates are digested into the root `AGENTS.md` and the `## Active Lessons` section above at every
Compound Gate. A digested entry is DELETED from this inbox, not parked here: the one-line pointer that
records where it went lives in `loop/LESSONS-ARCHIVE.md`, which no Loop reads. An entry stays here only
while it is genuinely undigested.

```text
Date: <when the lesson was learned>
Context: <what it came from>
Observation: <the rule>
Evidence: <the measured facts, with the tree they were measured on>
Source roles: <which roles contributed>
Next use: <when it applies>
Promotion candidate: AGENTS.md | Active Lessons | solution document | verifier/eval | RepoWiki | none
Status: inbox
```

```text
Date: 2026-12-12
Context: unit 012.1's post-commit verification — the Orchestrator re-derived the diff fingerprint while
  the full Playwright suite was still running.
Observation: never re-derive the diff fingerprint while a gate is in flight. A gate can transiently
  rewrite tracked files (the e2e run rewrites `web/next-env.d.ts` for its own distDir), so a fingerprint
  measured mid-run reads as a phantom drift that no tree state explains. Measure only on a quiet tree,
  after the gate has exited.
Evidence: measured on the tree over base 021e4a1 with unit 012.1's candidate committed — the mid-run
  fingerprint differed from the post-run one, while `git status --porcelain=v1` showed only the other
  line's untracked `docs/` in both cases and no tracked file was modified once the suite had exited.
Source roles: Orchestrator.
Next use: any fingerprint re-derivation that overlaps a gate, build or e2e run.
Promotion candidate: AGENTS.md
Status: inbox
```
