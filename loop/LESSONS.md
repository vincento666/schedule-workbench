# Loop Lessons

Store concise, non-obvious lessons that can improve later runs. Do not duplicate progress, specs,
logs, or broad repository documentation.

## Active Lessons

Read this section on every Loop entry. Keep only current evidence-backed rules that change later
execution.

```text
When adding tests outside tests/, confirm the root Vitest include/exclude does not collect browser
or package-specific specs. Evidence: root vitest.config.ts and loop/VERIFIERS.md.
```

```text
diff_fingerprint travels in the Builder/Checker handoff message, never inside the evidence file it
describes — appending it to tasks.md drifts the fingerprint structurally. Evidence: 004.2 Checker
note and all 004.UAT round handoffs.
```

```text
Gates must be isolated from any live manual dev server on all three axes: port, data root, and
build distDir. Sharing web/.next with next build corrupts the dev cache and serves stale chunks
("fixes not visible" incident); sharing the data root lets specs write user workspaces (3 tz-flip
incidents). Prove zero writes via a before/after manifest. Enforced by web/playwright.config.ts +
next.config.ts; keep the invariant when changing the harness.

Those three axes do NOT bound where a spec may write. `web/e2e/screenshots.spec.ts` captures into
`../specs/002-interaction-prototype/screenshots/` — a tracked, locked UAT baseline outside the
sandbox — so a full gate run dirties the tree and silently replaces a locked slice's UAT evidence
with a later slice's UI. After any full gate run, `git status` is part of the gate, not a courtesy:
restore unintended writes with `git checkout --` before reading evidence. A gate that leaves tracked
files modified has failed even when every test passes. A reviewer's or checker's own probe files
inside the repo are part of that manifest — delete them before recording a verdict, and re-run the
gate clean afterwards. Evidence: 007 close-out 2026-10-15 (both 002 baseline PNGs overwritten;
`web/next-env.d.ts` left pointing at `.next-e2e`); 008.4 round 2 (two `web/e2e/zz-checker-*.spec.ts`
probes left in the tree by an interrupted Checker).

The write-isolation check's OPERATIVE form is "the gate run left no TRACKED file modified", read as
before/after snapshot EQUALITY; the absolute `test -z "$(git status --porcelain)"` also forbids
untracked files, so it fails on out-of-scope leftovers it did not create. When the absolute form is
unsatisfiable, say so plainly and check the operative form — do not report the gate as passed, and
do not call it failed for a directory another session left behind. Evidence: 010.1 Checker F4 and
Reviewer finding E (the untracked docs/ directory of a rolled-back parallel session); the absolute
form becomes load-bearing at the slice gate, where acceptance requires an empty
`git status --porcelain`.
```</newString>

```text
dnd-kit 6.3.1: onDragMove receives a one-render-stale `over` (over-state syncs in a later effect).
Any drag preview must resolve its target by pointer hit-testing, sharing one resolution function
between preview and drop. Evidence: 004.UAT R4 item 3, web/app/prototype/workspace.tsx
resolveWeekGridTarget.
```

```text
e2e authoring: /api/state returns items id-alphabetical (readJsonDirectory filename sort), never
insertion order — an order-dependent RED can pass by UUID coin flip. Tests must force the draw or
not depend on order; and create their own data at the real today instead of relying on fixed seed
dates (a mid-round date rollover broke month tests). Evidence: 004.UAT R4 Builder notes.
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
Narrowing a claim in the evidence ledger does not narrow its other copies — the archived change, a
module docstring and a test comment each keep the sentence that was already corrected. Grep every
copy of the claim when correcting it, and count the POINTERS to the claim as copies too: a
`file:line` citation goes stale the moment the cited file is amended, and a stale pointer reads as a
false statement about that file. Evidence: 009.1 Reviewer F2 (the archive still carried the
drift claim the ledger had narrowed), 009 slice Reviewer F1 (the same wording surviving in three
places: the module docstring, the archived design and the test comment), 010 slice Reviewer F1 (two
records still cited `loop/VERIFIERS.md:16` for the strict tree-empty form after the human-ruled
amendment moved that form to line 19).
```

```text
A count written into an evidence record is a claim about the tree it was measured on — a later fix
that adds or removes what is being counted silently invalidates it. Restate the number with its
composition, or label it with the tree it belongs to. Evidence: 009.1 Checker F3 ("7 new + 3 moved"
was 6 + 3), 009.2 Checker F6 (the "15 existing 005.x pins" were 12 x 005.x + 3 x 007.4), 009 slice
Reviewer F2 (the targeted run's "17/17" went stale when the F2 fix added a third pin).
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
```

```text
A quoted command in a record is a claim about what was run — escaping changes its meaning, so
transcribe the command EXACTLY, WITH ITS PATHSPEC, and say what it matches. Over `web/app web/e2e`,
`grep -rn '"monday" \| "sunday"'` is a BRE ALTERNATION (13 hits, including plain value comparisons)
and the literal-pipe form `grep -rn '"monday" | "sunday"'` gives 4 source lines; the same two
commands run from the repo root over the whole tree give 77 and 19 hits, so a hit count is
meaningless without the pathspec. One mis-transcribed command cost three rounds of correction to a
single ledger sentence. Evidence: the 010.1 ledger sentence — `241c3a7`
draft (escaped pipe, claimed "only week-start.ts:25 plus two prose mentions") → `8bec3e7` F1 (the
third prose mention `route.ts:41`) → `ed2b748` (scope narrowed from `web/` to `web/app web/e2e`,
still the escaped pipe) → the 010.1 Reviewer's finding A (escaped → literal pipe).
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
A truth-layer correction must travel the change route, and that route has two sharp edges: revert the
truth file to its PRE-change state FIRST (otherwise `openspec archive` aborts with `RENAMED failed for
header "…" - source not found` and changes nothing), and the `## Purpose` preamble survives only
because a human re-applies it by hand — the CLI preserves the preamble as it stands and cannot
regenerate it. The committed tree is therefore not a state the route can be re-run from: the archive is
a ONE-SHOT artifact. Evidence: 011.1 repair round F-5/F-6, 011.1 Checker N-2 (the abort reproduced),
011.1 Checker round-2 audit (the re-archive came out byte-identical).
```

```text
A structural "nothing unexpected is painted here" assertion must enumerate EVERY instance of its
container, not the first: a `.first()` locator turns "nothing unexpected anywhere" into "nothing
unexpected in row one", and a defect drawn only on the later rows passes. Create enough rows for the
strengthening to be non-vacuous (assert the instance count) and enumerate them inside the browser in
one `evaluateAll`, not one call per instance. Evidence: 011.1 Checker N-1 (a tick drawn on every row
except the first slipped through the no-ticks pin).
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
