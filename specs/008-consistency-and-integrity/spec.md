# 008 Consistency & Integrity (Slice 6)

status: accepted
accepted_on: 2026-10-17
execution_authority: STARTED 2026-10-17 (human accepted the contract and the Direction 1 scope)
proposed: 2026-10-17
source: Slice 007 close-out Product Re-entry (2026-10-15, `3892ce8`) → user selected
**Direction 1 (debt and integrity)** on 2026-10-17 after reviewing
`.omx/drafts/2026-10-15-slice-008-product-reentry.md`. Material decisions confirmed by the
user 2026-10-17: candidate B kept as a unit at lower priority; candidate A fixed by moving the
screenshot capture out of the default suite into an explicit capture entry point; the
`next-env.d.ts` churn automated inside 008.1.

## Outcome

The gate stops destroying the evidence it exists to protect, the three calendar views agree on
what "the week" means, the two deferred accessibility findings are closed, and the render edges
that only unit tests cover get real e2e pins. No new product surface.

## Accepted Scope

Four bounded units, executed one at a time. Each may shrink but never grow its pinned scope
without an orchestrator note.

### 008.1 Gate write-isolation (Candidates A + next-env automation)

> **Orchestrator scope note (2026-10-17, after acceptance).** 008.1 as accepted covered only the
> e2e gate. During the unit's own acceptance run the same defect surfaced on the *other* build gate:
> the `.next-gate` production build also rewrites `web/next-env.d.ts` and `web/tsconfig.json`, and
> nothing protected it — VERIFIERS.md still relied on the manual "restore afterwards" step. Since
> acceptance item 7 requires a final empty `git status --porcelain`, and a bare
> `next build` under a non-default distDir makes that untrue, the guard was widened to cover both
> gates (`web/scripts/distdir-guard.mjs`, modes `serve` and `build-gate`), `.next-gate` was added
> to `.gitignore`, and VERIFIERS.md now points the production build gate at `pnpm --filter web run
> build:gate`. Checker independently flagged the ungated `.next-gate` as a Low finding and judged
> it outside the accepted scope; the Orchestrator judged it in scope because it is the same defect
> class this unit exists to eliminate and it blocks a stated acceptance item. Recorded here rather
> than absorbed silently.

- **Move screenshot capture out of the default suite.** `web/e2e/screenshots.spec.ts` writes to
  `../specs/002-interaction-prototype/screenshots/` — a tracked, locked 002 UAT baseline, outside
  the sandbox on all three enforced isolation axes (port 3211, `.local-data/e2e-workspace`,
  `.next-e2e`). The default gate must never write inside the repository. Captures move to an
  explicit entry point (`playwright.capture.config.ts` + a `capture:screenshots` script), so
  refreshing a locked baseline stays a deliberate act. The spec file itself keeps its assertions
  and its fixed `SCHEDULE_WORKBENCH_TODAY: 2026-07-22` fixture determinism.
- **Automate the distDir restore.** `web/playwright.config.ts` `webServer.command` builds with
  `SCHEDULE_WORKBENCH_NEXT_DIST_DIR=.next-e2e`, and that build rewrites `web/next-env.d.ts` to
  import from `.next-e2e/types/routes.d.ts`, leaving the tree dirty after any gate run. A
  webServer wrapper snapshots `web/next-env.d.ts` and `web/tsconfig.json` before building and
  restores them on every exit path (normal, SIGINT, SIGTERM), turning the VERIFIERS.md "restore
  afterwards" step from discipline into mechanism.
- **RED/TDD:** RED 1 — a root unit test asserts the default Playwright config does not select the
  capture spec (fails today: it is collected by `testDir: "./e2e"`). RED 2 — a gate check runs the
  e2e suite and then asserts `git status --porcelain` is empty; this reproduces today's observed
  defect (both 002 baseline PNGs rewritten, `next-env.d.ts` left on `.next-e2e`). GREEN — the
  capture config + the wrapper. RED must be quoted in evidence before GREEN.
- **No scope growth:** do not move any other spec, do not change fixture determinism, do not add a
  screenshot assertion, and do not touch the 002 baseline PNGs themselves.

### 008.2 Timeline honors `weekStart` (Candidate B — lower priority than 008.1)

- `web/app/lib/timeline-layout.ts:86-89` `weekDates()` hardcodes `mondayOfWeek(anchorIso)` and
  takes no week-start argument. `week-agenda.tsx:45-47` and `month-calendar.tsx:35-38` both honor
  both values. `weekStart: z.enum(["monday","sunday"])` is a first-class field in
  `packages/core/src/domain/workspace.ts:50`. Timeline becomes the last view that respects it.
- **Severity is latent, not user-visible today** (verified 2026-10-17): there is no write path.
  `web/app/actions.ts:10` is a *read* type, `web/app/api/state/route.ts:44` and
  `web/app/api/seed-fixtures/route.ts:77` both hardcode `"monday"`, and no settings control
  exists. Only a direct `workspace.json` edit or an import can set `sunday`.
- Therefore **008.2 does not add a `weekStart` settings UI.** It closes the view-consistency gap
  so the existing field means one thing across three views.
- **RED/TDD:** RED — unit test that `weekDates(anchor, "sunday")` starts on Sunday (today the
  second argument does not exist), plus an e2e that the timeline's day columnheaders shift under a
  `sunday` workspace. GREEN — thread the value from `workspace.tsx:1790/1808` down.
- **Regression constraint:** every 007 span-geometry pin (fractional coordinates, visible-week
  clamp, timed first/last-day proportional clip, squared continuation ends, 56px floor) must stay
  green under `monday` **and** gain a `sunday` counterpart. Do not weaken an existing assertion to
  make the new case pass.
- **Candidate E folds in here:** `timeline-layout.ts` header/layering cleanup and the
  `TimelineBar`/`TimelineSpanBar` markup duplication are in scope only if they are genuinely
  entangled with the `weekStart` change. Pure refactoring with no bearing on the fix is deferred.

### 008.3 Close the two deferred accessibility findings (Candidate C)

- Remove `web/e2e/a11y.spec.ts:19-23` `color-contrast` / scope `month` — `.month-cell-out` at
  opacity 0.45 mutes out-of-month day numbers below 4.5:1. The fix must not shift in-month cells
  or change the "today" ring. **DONE.**
- Remove `web/e2e/a11y.spec.ts:14-18` `nested-interactive` / scope `failure-notice` — the selected
  matrix chip nests a pointer-only delete button inside the draggable `role="button"` node (002
  chrome). **SHRUNK, see the note below — this entry stays.**
- **RED/TDD:** RED is deleting each `KNOWN_ISSUES` entry — the axe scan must then fail with that
  exact rule id and scope. GREEN is the fix. An entry may be removed **only** when its own scope
  scans clean; a fix that silences the scan by narrowing the scope does not count.
- **No scope growth:** do not restructure unrelated chip markup, and do not touch other
  `KNOWN_ISSUES` scopes.

> **Orchestrator shrink note (2026-10-17).** The `nested-interactive` pin proves unsound as
> written and is **shrunk, not delivered**. RED was observed cleanly — emptying `KNOWN_ISSUES`
> fails `a11y.spec.ts` with `nested-interactive (serious): 1 nodes` on `.node-selected`
> (`role="button"`). The Builder then implemented the semantically correct fix: hoist the delete
> `<button>` out of the chip's button role. It works for axe, and it **broke two suites** — and
> more importantly it broke them *unsafely*.
>
> `schedule-node` is the chip's own test surface, not a neutral handle. 17 assertions across the
> suite read `toHaveClass(/node-…)` from it, and `delete-node.spec.ts:95` reads
> `getComputedStyle(node).outlineStyle` from it to prove that hover alone does not outline the
> chip. Moving `data-testid` onto a wrapper makes those probes read a shell that carries neither
> the state classes nor the outline: `toHaveClass` fails loudly (survivable), but the
> "hover must not highlight" probe would have passed **vacuously** on a permanently outline-less
> element. `matrix-layout.spec.ts:159` also measures chip width against
> `.matrix-cell .node { align-self: stretch }`, which stops applying once the flex item is the
> wrapper.
>
> Landing that would mean migrating the chip's identity and visual state together and
> re-pointing 17 assertions on purpose — which the same contract forbids ("do not restructure
> unrelated chip markup"). This item has been deferred at 002, 006 and now 008 precisely because
> the cost is not localized. So it stays in `KNOWN_ISSUES` with the reason recorded at the entry,
> and a future fix must move testid + state classes + visual state together. The
> `color-contrast` half of this unit landed and its entry was removed with the month scope
> verified clean.

### 008.4 Month-boundary and matrix render-edge e2e pins (Candidate F)

- Add real e2e pins for cases that exist only as unit tests. The month-boundary seam is
  demonstrably load-bearing: a `10-27 → 11-04` spanning item must repeat into the following month
  grid, which is exactly where a render-edge regression would hide.
- **RED/TDD:** these are regression pins with no product fix attached, so RED must be *proven* by
  temporarily mutating the behavior or the assertion and observing the pin fail, then reverting.
  Record both the mutation and the revert in evidence. A pin that has never been seen red is not
  accepted.

## Non-goals

- No new product surface, feature, or chrome.
- **No Direction 2 work**: no cross-view search/filter, no virtualization, no mobile agenda, no
  DST/timezone work. Those come from the PRD §12 reconstruction in the Product Re-entry draft and
  require re-confirming the source document first (the PRD is historical — see below).
- **No change to the rollover panel** span-range display (Candidate D stays held pending a product
  call; the ◦ pin in 007 specifies the table view only).
- No `weekStart` settings UI, no schema change to `weekStart`/`defaultTimeZone`.
- No change to the 002 baseline PNG content; no historical backfill of slices 001–007.
- No product-write authority before this contract is accepted.

## Source Of Truth And Assumptions

- Slice 5 delivered behavior: `specs/007-multiday-gantt/spec.md` (CLOSED 2026-10-15,
  `3892ce8`). All slice 0–5 interactions stay regression-guarded.
- Gate isolation contract: `loop/VERIFIERS.md`, `web/playwright.config.ts`,
  `web/next.config.ts`, and the Active Lesson extended at the 007 Compound Gate.
- The PRD `900 产品管理/920 Spec/定制日程管理 Web 站产品规划-v0.1.md` is **historical**. Per the
  user 2026-10-17, the project started from it, then moved to directly raised in-session
  requirements, so it was never maintained and no longer exists on this machine. It must not be
  treated as current product truth without deliberate re-reading. Current product intent = the
  accepted slice specs plus recorded grill-me decisions.
- `weekStart` has no write path today; 008.2 must not introduce one.
- OpenSpec capability-truth layer lands at this Contract Gate, not as a unit: `openspec/` already
  exists, created with `openspec init --tools none` (root `AGENTS.md` verified untouched). The
  first capability spec is `timeline-view`, so 008.2's delta change has a real target.

## Objective Acceptance

1. **Gate write-isolation:** a full e2e run leaves `git status --porcelain` empty; the capture
   spec is not selected by the default config and is reachable only through the explicit capture
   entry point; the default Playwright count reflects the capture's removal.
2. **Gate restore:** after any e2e run and after the production build gate,
   `web/next-env.d.ts` still imports from `./.next/dev/types/routes.d.ts` and
   `web/tsconfig.json` is unchanged — for normal exit, a non-zero build, and an
   interrupt that arrives after the server has started.
   - **Amended after acceptance (2026-10-17, Checker round 2 F5).** This clause originally
     promised the same for *any* interruption, including one during the build itself. Checker
     measured it: a `SIGKILL` inside the build window (caught at ~2.2s with a 0.2s poll) leaves
     both files dirty, because no in-process snapshot/restore can survive `SIGKILL` — the
     process is gone before any handler runs. The original wording over-promised something no
     design can deliver. The guarantee is now scoped to what is real: the tree is clean from the
     moment the server begins serving, so an interrupt during the Playwright run is covered; only
     a hard kill *during the build* can dirty the tree, and its recovery is `git checkout --`.
   - **Also measured (F4):** a build under the *default* `.next` distDir rewrites `next-env.d.ts`
     too. `DIST_DIRS` being module-internal keeps the two designated gates safe, but it does not
     make a bare `pnpm --filter web run build` safe. This is pre-existing and outside 008.1's
     remit; VERIFIERS.md warns against the bare command.
3. **View consistency:** with `weekStart: "sunday"` in the workspace, month, week, **and**
   timeline all start the week on Sunday; with `"monday"` all three start Monday. The 007
   span-geometry pins stay green on both.
4. **Accessibility:** both `KNOWN_ISSUES` entries are removed with each scope proven clean, and
   the full axe scan set stays green.
5. **Regression pins:** the month-boundary spanning case and the matrix render-edge case have e2e
   pins, each proven red by a recorded mutation.
6. **Localization:** any new chrome goes through `strings.ts` in zh-CN; the capture script's
   output paths and comments stay consistent with the existing Chinese/English conventions.
7. **Regression:** slice 0–5 suites stay green; root vitest, three typechecks, full Playwright,
   and the `.next-gate` production build all pass; a final `git status --porcelain` is empty.
8. **Human UAT:** not required as a separate leg set — this slice changes no user-facing product
   behavior except 008.2's column alignment, which is verified by e2e geometry. If a human wants
   a visual pass on the timeline column shift, record it here.

## RED/TDD Plan (unit order)

1. **008.1** — config `testIgnore` + capture config + webServer snapshot/restore wrapper.
2. **008.3** — delete the two `KNOWN_ISSUES` entries (RED), then fix each scope.
3. **008.4** — month-boundary and matrix render-edge pins, mutation-proven.
4. **008.2** — `weekDates` week-start parameter, threaded from the workspace, plus `sunday`
   counterparts for the 007 geometry pins. Deliberately last: it is the only unit touching
   product layout.

One bounded unit at a time; evidence in `specs/008-consistency-and-integrity/tasks.md`. Each unit
is Builder TDD → independent Checker → Reviewer, per `loop/README.md`.

## Verification

Verifier: `loop/VERIFIERS.md` (008 section to be added at this Contract Gate). Gates: root
`pnpm run test`, `pnpm run typecheck`, `pnpm --filter web run typecheck`,
`pnpm --filter @schedule-workbench/core run typecheck`,
`pnpm --filter web exec playwright test`, and
`SCHEDULE_WORKBENCH_NEXT_DIST_DIR=.next-gate pnpm --filter web run build`.

008.1 adds one new check to the slice gate: after the Playwright gate, assert
`git status --porcelain` is empty and that `web/next-env.d.ts` still references `./.next/dev`.
Missing CI or deployment targets remain `SKIPPED-NO-TARGET`, never PASS.

## Delivery Boundary

Same as 007: `main` branch, no push without explicit user request, commits authorized per
unit/round with `008:` prefixes. The loop harness files (`loop/CURRENT.md`, `STATE.md`,
`VERIFIERS.md`, `LESSONS.md`) are Orchestrator-only. Stop rules: any unit that cannot produce a
quoted RED, or any gate that would require weakening an existing assertion, returns to Open Loop
instead of proceeding.
