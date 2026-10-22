# Slice 010 Product Re-entry Review (DRAFT — not a canonical contract)

date: 2026-10-20
status: direction selected — **Direction 2 (make `weekStart` reachable)**, user 2026-10-20, together
with the confirmation that slice 009's acceptance item 4 stands MET under the predicate's reading.
The contract is at `specs/010-week-start-reachability/spec.md` — **accepted by the human on
2026-10-21, as drafted**. Draft only: no canonical issue, PR, merge or product change until the
Contract Gate passes.

## Open conflict — two candidate directions for slice 010 (RESOLVED)

This review's human answer was "Direction 2 (make `weekStart` reachable)" at 23:12. Separately, a
**parallel thread on this same worktree** had already, at 23:03–23:04, drafted a much larger
direction and rewritten the runtime pointer:

- `docs/prd/2026-10-20-team-project-workbench-prd.md` — the incremental PRD for a **local-first,
  agent-native small-team project workbench** (dual-form on one data base, board view, agent-friendly
  CLI/skill first, four-slice plan T1–T4), plus supporting research in
  `docs/prd/2026-10-20-competitive-research.md`.
- `loop/CURRENT.md` was rewritten to `mode: Open Loop`, `state: PRD_DRAFT_PENDING_ACCEPTANCE`,
  `contract: none — PRD draft pending human acceptance`.
- `loop/spec-flow.md` gained the convention that PRDs live in `docs/prd/` and that a file there is a
  **pending proposal, not a contract**.

The PRD is **not accepted** (its own §11/§13 say a PRD only becomes a contract through human
acceptance and a `specs/010-*/spec.md` Contract Gate). The two directions do not overlap in content:
the PRD never mentions `weekStart`, a settings surface, or a week-start write path, and its T1 is
"team-dimension model + stage template".

**Resolved at 23:41 on 2026-10-20:** the human, shown both proposals side by side, picked
**Direction 2 (make `weekStart` reachable)** for slice 010. The team-project-workbench PRD stays a
**parallel, unaccepted proposal** and is explicitly out of 010's scope — 010 must not touch
`docs/prd/`.

Two process facts stay on the record:

1. **Two Orchestrators on one worktree.** `loop/README.md` allows only one Orchestrator per worktree
   to write `CURRENT.md` / `STATE.md` / `VERIFIERS.md` / learning artifacts. This review's commits
   deliberately did NOT stage the parallel thread's `loop/CURRENT.md` fields, `loop/spec-flow.md` or
   `docs/prd/*` — they are left in the working tree, untouched and uncommitted, for that thread to
   commit. A `git checkout`-style revert of `loop/CURRENT.md` and `loop/spec-flow.md` also discarded
   this session's uncommitted `CURRENT.md` edit AND the parallel session's own PRD-storage
   convention, so that convention needs restoring by that thread. **Update 2026-10-22:** the human
   ruled that the convention belongs to the 010/011 closure line, and that line wrote it back into
   `loop/spec-flow.md`.
2. **010's contract corrects two facts this review got wrong.** The re-entry draft's Candidate A
   assumed there was no settings surface and that a new control (and a 002 baseline re-capture) would
   be needed. The implementation already has one: `SettingsPopover` (005.6) carries the 每日容量
   field, is opened by the 设置 button, and renders only when its anchor is set — so it is **closed**
   in the captured view and the locked 002 baseline does **not** move. 010's contract therefore adds
   one field to an existing popover instead of building a toolbar control, and pins "the settings
   dialog is absent on load" to keep the baseline valid.

## Closed Milestone Evidence

- Slice 7 (009 View Consistency Completion) closed 2026-10-20 on `main`, **not pushed** (the repo has
  no remote). Goal Gate: **SATISFIED, no item waived** — every Objective Acceptance item is met, and
  unlike slice 008 no criterion needed a human waiver. The slice-level Reviewer trust audit was
  **PASS** (`Goal trust: PASS`, risk low) with **no code defect** in either unit; its three record
  defects are corrected.
- Delivered across 009: 009.1 (`c859012`, corrections `988a901`) — the matrix's 28-day data range
  now follows the workspace's `weekStart`, and the `"monday" | "sunday"` union has exactly ONE
  declaration (`web/app/lib/week-start.ts:25`); 009.2 (`b404f44`, corrections `56d1c46`) — the
  rollover panel renders a span's range with the table view's existing `formatDateRangeZh` instead of
  its start date alone.
- Slice gate re-run 2026-10-20: root vitest 209/209, typecheck ×3 exit 0, playwright 276/276 (2.9m),
  `build:gate` OK, `openspec validate --specs` 3 passed, `git status --porcelain` identical to the
  pre-gate baseline, `web/next-env.d.ts`/`tsconfig.json` clean. 3210 dev server (PID 53795) and
  `.local-data/default-workspace` never touched; 3211 free afterwards.
- The OpenSpec capability-truth layer now carries three capabilities — `matrix-view`, `rollover`,
  `timeline-view` — with 009's two changes archived as `2026-10-20-matrix-week-start` and
  `2026-10-20-rollover-span-range`.

## Product Re-entry Inputs

- **The PRD is a historical source and no longer exists on this machine.** It was the accepted
  product truth for slices 001–007, was never maintained, and is gone. The current product intent is
  the accepted slice specs plus the recorded decisions. Any candidate that depends on PRD §12 (see
  Candidate F) needs the human to re-confirm intent before it can be contracted — the reconstruction
  rests on one citation line in `specs/003-local-first-core/product-reentry.md`.
- **The 009 work is correct but unreachable.** `weekStart` is first-class in the schema
  (`packages/core/src/domain/workspace.ts:50`), but ALL THREE write paths hardcode it:
  `web/app/api/state/route.ts:26`, `web/app/api/seed-fixtures/route.ts:77` and the CLI's
  workspace-init (`src/cli/main.ts:50`) all write `weekStart: "monday"`. There is no settings
  surface and no write path — a Sunday workspace can only exist in a hand-edited or imported
  workspace file. 009.1 made every week-shaped view agree under a Sunday week; today no user can
  produce one.
- **Three truth-layer statements are true but unproven** (recorded by 009.2's Checker, deliberately
  left unpinned because they are outside that unit's subject): "An outside click does not dismiss the
  dialog" (`web/app/components/rollover-dialog.tsx:71` — the overlay has no `onClick`); "改期明天 …
  a spanning item's end moving with it" (`web/app/prototype/use-rollover.ts:128` uses the same
  `spanShiftPatch`, but 007.4 pinned only 改期今天 / 收回收件箱 on a span); and the corrected
  "标记完成 preserves the dates" scenario (the 005.5 pin asserts `status` only).
- **Carried-forward open points from 007:** the FilePanel inspector rail could intercept
  view-switcher clicks — never reproduced at 1280×800, so it is an observation without a
  reproduction. (The other 007 point, the rollover panel's start-date-only label, is **closed** by
  009.2.)
- **Deferred engineering candidates, unchanged** (009's contract excluded each with a reason, so the
  exclusions are decisions): `timeline-layout.ts` module split, `applyMove` options-object refactor,
  `TimelineBar`/`TimelineSpanBar` markup dedup, `plainDate`/`date` naming alignment. The duplicated
  `"monday" | "sunday"` unions are **no longer** on this list — 009.1 collapsed them.
- **One reading is still the human's to make.** 009's acceptance item 4 was judged under the
  predicate's own scoping (the matrix pins that discriminate the week start — column order / count —
  do have Sunday counterparts; the eight pre-existing pins in `web/e2e/matrix-layout.spec.ts` are
  layout/styling pins that are week-start-agnostic and were never duplicated). The criterion was not
  narrowed. If the human prefers the literal broader reading, it becomes a second waived item, and
  the work it implies is Candidate G below.

## Candidate A — give `weekStart` a write path so the consistency work is reachable (new surface)

- Observation: `weekStart` exists in the schema, every view now honors it, and no code path can set
  it to `"sunday"`. The 009/008.2 correctness work is therefore invisible to every user of the app.
- Scope that would be needed: a settings affordance that writes `weekStart`, plus all three write
  paths (`api/state`, `api/seed-fixtures`, the CLI's workspace-init) honoring it instead of hardcoding
  `"monday"`. No schema change is needed — the field is already first-class, and the route already
  reads `workspace.weekStart`.
- Risk: low technically (the rule exists and is pinned), but this is **new chrome** — it needs
  zh-CN strings through `web/app/lib/strings.ts`, an a11y-clean control, and its own acceptance. It
  is the smallest candidate on this list that adds product surface, and the only one that makes two
  finished slices observable.

## Candidate B — pin the three true-but-unproven truth-layer scenarios (no surface)

- Observation: three scenarios in `openspec/specs/rollover/spec.md` are correct today but have no
  test. They are cheap to pin (the behavior is already there) and each one is a behavior a user
  depends on: the dialog must not close on an outside click, 改期明天 on a span must move the end
  with it, and 标记完成 must not wipe the dates.
- Scope that would be needed: e2e pins in `web/e2e/rollover.spec.ts` (or a sibling spec), each
  mutation-proven red. No product code changes.
- Risk: very low. The one discipline this carries is that a pin must be anchored on the dimension
  that distinguishes the behavior (007.4 already pins 改期今天 / 收回收件箱 on a span — 改期明天
  should use the same shape), and must not weaken anything it replaces.

## Candidate C — one of the four deferred engineering items, as its own slice (no surface)

- The `timeline-layout.ts` module split, the `applyMove` options-object refactor, the
  `TimelineBar`/`TimelineSpanBar` markup dedup, and the `plainDate`/`date` naming alignment. 009's
  contract deferred each with a reason, and the reasons still hold: the first two are mechanical with
  a real regression net, the third has demonstrated blast radius (the chip's markup IS the test
  surface), and the fourth is a persisted-data-contract rename (`items/*.json` stores `plainDate`).
- Value: real for maintainability; zero user-visible change. `plainDate`/`date` is the one with the
  largest blast radius and the clearest payoff (one field name across the API contract and every
  consumer) — but it is a naming decision, not debt, and it needs its own contract.
- Risk: low for the first three, moderate for the fourth (it touches persisted data).

## Candidate D — settle the FilePanel inspector-rail observation (repro or dismiss)

- Observation: the inspector rail could intercept view-switcher clicks at some viewport sizes. It
  never reproduced at 1280×800, and the 009 contract recorded it explicitly as an observation, NOT
  as a unit.
- Scope that would be needed: a reproduction at a narrower viewport, or a dismissal with the
  evidence that it does not occur. A blind fix would be a change without a failing case.
- Risk: low, but it may legitimately end as "no reproduction, closed".

## Candidate E — the suspended `nested-interactive` a11y finding (available, NOT recommended)

- The only measured fix removes the axe violation with no DOM restructuring, but the chip loses its
  accessible name and its drag announcement. It was measured, reverted, and suspended by human
  decision on 2026-10-20. It stays on the shelf as a product decision, not an engineering backlog
  item; the cost of the alternative is recorded in `specs/008-consistency-and-integrity/tasks.md`.

## Candidate F — the PRD §12 capability gaps (need product intent re-confirmed first)

- Cross-view 搜索筛选 (today it is a table-view chrome only), 虚拟化 (never started; premature until
  the board demonstrably has a scale problem), DST/时区 (partial — the field exists and
  `today-timezone.spec.ts` pins today-in-timezone, but the views do not use it), 移动议程 (never
  started; explicitly frozen by every slice, so taking it is a deliberate unfreeze).
- These are the only candidates that are **substantial new product surface**. They need the human to
  re-confirm what §12 meant, because the PRD is gone.

## Candidate G — conditional: duplicate the matrix layout pins under a Sunday workspace

- Only if the human prefers the literal reading of 009's acceptance item 4 (see the inputs). The
  work would be adding Sunday counterparts for the eight pins in `web/e2e/matrix-layout.spec.ts` —
  most of which are week-start-agnostic, so the copies would assert the same thing twice. It is
  listed so the choice is visible, not because it is worth doing.

## Recommendation

Two defensible directions. Pick one; do not mix them in a single slice.

### Direction 1 — close the verification and reachability debt, no new product surface

**B → D → one item of C.** B is the smallest unit that converts three true-but-unproven statements
into pinned ones, using a pattern the repo already has (007.4's span pins). D ends an open
observation with a repro or a dismissal instead of leaving it in every close-out. C takes one debt
item as its own slice — my own preference would be `plainDate`/`date`, because it is the one with a
real payoff and a real blast radius, and because it deserves a contract rather than a rider.

This direction is what slices 006–009 have been: careful, low-risk, and it keeps the records honest.

### Direction 2 — make `weekStart` real (new product surface, smallest possible)

**A.** One settings affordance plus the two write paths. It is the only candidate that makes
008.2 and 009 observable to a user, and it is small — but it is new chrome with its own a11y and
localization acceptance, so it is a genuine product slice, not a cleanup.

### What I would not do

- Take A as a rider on a verification slice (Direction 1). New chrome needs its own acceptance.
- Fold Candidate E back in "because the axe rule is still there". It was measured and declined for a
  reason; re-opening it is a product decision, not a cleanup task.
- Contract a §12 feature slice (Candidate F) without the human re-confirming intent. If §12 can be
  pasted back into the conversation, Direction 2's bigger siblings become as solid as Direction 1.
- Backfill slices 001–007 into the OpenSpec capability-truth layer. It now carries three real
  capabilities and validates; a historical backfill would turn it into a second source of truth,
  which `loop/spec-flow.md` forbids ("never maintain permanent dual writes").
- Spend Candidate G's effort unless the human actually asks for the literal reading of item 4 — the
  copies would mostly assert what the existing pins already assert.
