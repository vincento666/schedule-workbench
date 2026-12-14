# 013 Board View And Swimlanes (Direction 2, T2)

status: accepted
accepted_on: 2026-12-12
proposed: 2026-12-12
execution_authority: ACCEPTED 2026-12-12 — the human settled this contract's Contract Gate in ONE
  questionnaire round (`ask_afdbf4547030e4191695d635`), taking the Orchestrator's recommendation on
  all THREE open decisions, and then accepted the contract as proposed with those rulings applied.
  The three decisions are the human's own, recorded verbatim under "Contract Gate decisions" below;
  nothing in this contract was narrowed to make it pass, and the PRD's product intent is carried
  unchanged — what the house added is falsifiable acceptance criteria, explicit non-goals, and the
  three questions the PRD itself left open.
parent_contract: none — Direction 2's T1 to T4 are sibling slices of ONE product intent, not a
  parent/child chain. T2 consumes T1's model (`members[]`, `assigneeId`, the seeded default stages)
  as INPUT and modifies nothing in T1's contract, its acceptance text or its evidence ledger.

> **Orchestrator note (2026-12-12).** The PRD's §5-T2 is the product intent; this contract is the
> HOUSE's version of it — the same intent, with the acceptance criteria made falsifiable, the
> non-goals made explicit, and the open questions written down as open. Where the PRD is explicit
> (a first-class board view beside 矩阵 / 日历 / 表格, columns = stages, swimlanes = assignees with a
> degradation when there are no members, the five card facts, the drag that must go through the
> existing `putItem` write path, column order through the existing `moveStage`, a visual baseline
> that does not break the locked 002 one), this contract says the same thing in the house's terms.
> Where the PRD leaves a question open, this contract asks it and does NOT answer it.

## Outcome

The workbench can SHOW the team dimension T1 modelled. A first-class 看板 view sits beside the
matrix, the calendar and the table: its columns are the workspace's existing stages, its swimlanes
are the workspace's members, and each card carries the five facts a team lead reads at a glance.
Moving a card changes the item's stage and NOTHING else, through the write path the repository
already owns.

This is deliberately a **view-first** contract, split by the human's ruling into two bounded units:
013.1 is the read-only board and 013.2 is the move plus the WIP limit. Neither unit executes a
permission: `role` and `agent` stay stored and never consulted, exactly as T1 left them. The CLI,
the Agent identity and the first AI workflow are T3; the metrics are T4.

## Accepted Scope

### Unit 013.1 — the board view, read-only

**IN — the view (this unit opens NO write path at all):**

1. `ViewMode` gains a fourth value, `board`. The board is a tab in the EXISTING 「视图切换」 tablist,
   beside 矩阵 / 日历 / 表格, and its selection persists through the EXISTING `sw.view` localStorage
   key — no second persistence mechanism.
2. Columns are the workspace's EXISTING `stages` array, in its existing order. The board adds no
   stage field, no stage template and no second ordering mechanism.
3. Swimlanes are the workspace's `members`. A workspace with NO `members` degrades to 任务类型
   (`kind`) / 项目 (`projectId`) lanes, and an item with no assignee has an explicit lane of its own.
4. A card shows 标题 / 阶段 / 负责人 / 截止日 (`plainDate`, `endsDate` for a span) / 估算-实际
   (`estimatedMinutes` against `actualMinutes`). A missing value renders as the Chinese 「无」 —
   never blank, never an error.
5. A column header shows that column's item count — the WIP hint. **No limit and no over-limit
   emphasis in this unit**: the limit is 013.2's (DECIDED-1).
6. Empty states: a workspace with no stages shows a Chinese empty state that WRITES NOTHING, and a
   narrow viewport keeps the board readable and operable.
7. Every new string is zh-CN in `web/app/lib/strings.ts`. The board joins the EXISTING axe scan
   (`web/e2e/a11y.spec.ts`) and the EXISTING English-residue sweep (`web/e2e/localization.spec.ts`).
8. The board's visual baseline is a NEW one under `specs/013-board-view/screenshots/`, reached by
   this unit's own capture path (DECIDED-2). The locked 002 PNGs are not re-captured, not modified
   and not referenced by any new pin.
9. The truth layer gains ONE new capability, `openspec/specs/board-view/`, through EXACTLY ONE
   archived change proposal. No existing capability file is touched and no existing scenario is
   weakened or deleted.

**RED/TDD (013.1).** The pins exist before the view does: `ViewMode` carries no `board`, no board
component exists, and no view reads the stage or member data. Every pin fails AT ITS ASSERTION — not
at a compile error and not at a locator timeout — and each is then proven red again by a recorded,
reverted mutation against the FINAL pin file.

**NOT in 013.1.** Every write. A card cannot be moved, a column cannot be reordered from the board,
and opening or switching to the board writes no file and bumps no version.

### Unit 013.2 — moving a card, and the WIP limit

**IN — the write (one existing path, one new optional field):**

1. Moving a card to another column writes ONLY `stageId`, through the EXISTING item route
   (`PUT /api/items/[id]`), which already carries every field it does not mention forward. No new
   write path, no new route, no bypass of the `putItem` funnel.
2. The move has a pointer gesture AND a keyboard equivalent. The landing is resolved against the
   LIVE DOM by ONE shared resolution that drives both the preview and the drop — never from dnd-kit's
   `over` (004.UAT R4 item 3, 011.3, 011.4).
3. Column order changes go through the EXISTING `moveStage`. The board adds no ordering mechanism.
4. The stage schema gains ONE optional field, `wipLimit?: number` (a positive integer).
   `schemaVersion` stays 1 and there is no migration; an ABSENT `wipLimit` means "no limit" and
   renders exactly as 013.1 rendered. The EXISTING 阶段 surface sets and clears it.
5. A column whose item count exceeds its `wipLimit` is emphasized; a column without a limit is not.
6. The truth layer carries this unit's requirements into the SAME `board-view` capability through
   EXACTLY ONE archived change proposal, weakening nothing.

**RED/TDD (013.2).** The pins exist before the write does. Two mutations are mandatory because two
measured traps sit under this unit: one that writes `assigneeId` and `timelineRank` alongside
`stageId` (proving "only `stageId` changes" is pinned), and one that makes `addStage` drop the new
stage field (proving the field survives every stage path). Each pin fails AT ITS ASSERTION.

**NOT in 013.2.** Anything about permissions, members, filters, bulk operations or a persisted card
order — see Non-goals and Deferred.

## Objective Acceptance

Each item is written so that a pin can FAIL it. The item numbers are the acceptance items the
Checker audits against, per unit.

### Unit 013.1 — acceptance

1. **The board is a first-class view and nothing else regresses.** 「看板」 is a tab in the existing
   视图切换 tablist; with it selected the matrix, calendar and table DOM are all ABSENT; the
   selection survives a reload through the existing `sw.view` key. Every existing pin stays green
   (the FULL Playwright suite) and the locked 002 PNGs stay byte-identical.
2. **Columns are the workspace's stages, in the workspace's order.** Adding, deleting, renaming,
   recolouring or reordering a stage through the EXISTING stage surface changes the board's columns
   accordingly; the board introduces no second stage list and no ordering mechanism.
3. **Swimlanes are assignees, with the PRD's degradation.** A workspace with members lanes by member;
   a workspace without members lanes by 任务类型 / 项目; an item with no assignee has its own explicit
   lane. **The board never hides an item**: an item with no `stageId`, and an item whose `stageId`
   names a stage that no longer exists, are BOTH visible.
4. **The card shows the five facts and never lies about a missing one.** 标题 / 阶段 / 负责人 /
   截止日 / 估算-实际 each render from the canonical record; an absent value renders as 「无」.
5. **The column header shows the count, and nothing is enforced.** No limit, no emphasis, no
   filtering, and no behaviour anywhere depends on a member's `role` or `agent` — the product
   consults neither in any of the four NAMED read forms 012.1's scan covers (dot, bracket,
   destructuring, destructuring parameter), and no dynamic-key lookup can reach a member's `role`
   or `agent` either.
6. **Empty and narrow are usable, and reading writes nothing.** A workspace with no stages shows a
   Chinese empty state; opening or switching to the board writes NO file and bumps NO version; a
   narrow viewport keeps the board readable and operable.
7. **The board's baseline is its own.** `specs/013-board-view/screenshots/` carries this unit's
   captures through this unit's own capture path; the locked
   `specs/002-interaction-prototype/screenshots/` PNGs are neither re-captured nor modified
   (DECIDED-2).
8. **The truth layer carries it once.** `openspec/specs/board-view/` is created through EXACTLY ONE
   archived change proposal; no existing capability file is touched; no existing scenario is weakened
   or deleted; `openspec validate --specs` is green.
9. **Every claim is pinned and proven.** Items 1–8 are pinned (an e2e pin where the claim is
   user-visible) and each pin is proven red by a recorded, reverted mutation that fails AT THE
   ASSERTION — not a compile error, not a timeout.

### Unit 013.2 — acceptance

1. **A move writes only `stageId`.** After one move, every other field of that item — `assigneeId`,
   `timelineRank`, `estimatedMinutes`, `actualMinutes`, `endsDate`, `startsAt` / `endsAt`,
   `plainDate`, `projectId`, `status`, `kind`, `title` — is byte-identical on disk; the write goes
   through the EXISTING item route, and no second item-write path exists anywhere in the repository.
2. **The write stays inside the existing funnel.** The same shape written with `actor: "ai"` under
   `aiWritePolicy: manual_each` still lands as a PENDING proposal — a counter-proof pin of EXISTING
   behaviour, not a new feature — and the assignee referential rule still rejects a dangling
   reference.
3. **The move is operable by pointer and by keyboard, and the landing is resolved against the live
   DOM.** One shared resolution drives both the preview and the drop; the drop is never keyed off
   dnd-kit's `over`.
4. **Column order changes only through `moveStage`.** The board adds no ordering mechanism, and a
   reorder changes the workspace's stage array through the existing service call.
5. **The WIP limit is one optional field, and absent means today's board.** `stageSchema` gains
   `wipLimit?: number` (a positive integer); `schemaVersion` stays 1; there is no migration; a stage
   file without the field parses unchanged and renders exactly as 013.1 rendered; a column over its
   limit is emphasized and a column without a limit is not.
6. **No stage path silently drops the new field.** `addStage` with an explicit id that hits an
   EXISTING stage replaces the whole stage object — measured on this tree — so `wipLimit` must
   survive `addStage`, `renameStage`, `recolorStage`, `moveStage` and the delete / undo path, each
   pinned.
7. **The truth layer carries it once.** This unit's requirements reach the SAME `board-view`
   capability through EXACTLY ONE archived change proposal; nothing is weakened; `openspec validate
   --specs` is green.
8. **Every claim is pinned and proven.** Items 1–7 are pinned and each pin is proven red by a
   recorded, reverted mutation that fails AT THE ASSERTION — including the two mandatory mutations
   named in this unit's RED/TDD plan.

## RED/TDD Plan

- **RED** — the pins exist before the behavior does, and every pin fails at its assertion. For 013.1
  that means no `board` view mode, no board component and no view reading stages or members; for
  013.2 it means no card move and no `wipLimit` field.
- **GREEN** — the minimum that turns each pin green: the view mode and the board component for
  013.1; the move through the existing route and the one optional stage field for 013.2.
- **REFACTOR** — only what the units need. The board's column/lane derivation is a pure function so
  that "never hides an item" is a property of the FUNCTION and not of the call site, and the
  landing resolution is shared by the preview and the drop for the same reason 004.UAT R4 item 3
  recorded.

## Non-goals

- **No permission execution of any kind.** No login, no session, no auth middleware, no visibility
  filtering, no per-role behaviour anywhere. `role` and `agent` stay stored and never consulted.
- **No cross-device sync.** One browser session, one local workspace, exactly as today.
- **No `schemaVersion` bump and no migration.** The repository has no migration mechanism and does
  not need one; `wipLimit` follows the same optional-field convention as `actualMinutes`,
  `estimatedMinutes`, `endsDate`, `timelineRank`, `assigneeId` and `members`.
- **No change to any existing view's rendering**, and no change to any existing field's meaning.
- **No second ordering mechanism.** Columns use the existing `moveStage`; cards inside a column use
  a DERIVED stable order — `plainDate` ascending with absent dates last, then `title`, then `id` —
  and no persisted rank field.
- **No new write path and no new route.**
- **No member add or remove surface** (012.1's disclosed gap (2); T3's).
- **No card click-through to the inspector and no inline editing.**
- **No filtering, search, archiving or bulk operations.**
- **No re-capture and no modification of the locked 002 baseline.**
- **Nothing from `docs/prd/`** is modified, staged or committed. That directory is another line's
  untracked drafts.

## Deferred — explicitly NOT in this contract's units

- 012.1's disclosed gaps that T2 does not close: (13) the referential rule binds the item WRITE side
  only, so removing a member still leaves dangling `assigneeId`s; (14) `setMembers` is exported with
  no caller and no pin; (2) there is no user-visible member removal surface.
- Persisting a card order inside a column, if the derived order proves insufficient.
- Card click-through to the existing inspector.
- T3's Agent-facing surface: the CLI / skill, the `--json` outputs, the Agent identity and the first
  AI workflow (status inspection + risk flags + weekly draft), which must stay read-only.
- T4's metrics, the capability-items model and the self-assessments.
- Stage-template versioning against concurrent Agent writes (T1's DECIDED-3: T3, with the Agent
  identity).

## Source Of Truth And Assumptions

- **The PRD is the product intent** (`docs/prd/2026-10-20-team-project-workbench-prd.md`, §4 C-3,
  §5-T2 and §13 item 5). It is read-only here.
- **T1's model is the input.** `Workspace.members?`, `ScheduleItem.assigneeId?` and the seeded
  default stages come from `specs/012-team-dimension-model/spec.md` (accepted 2026-11-20). This
  contract modifies nothing in T1's contract, acceptance text or ledger.
- **Measured on this tree (2026-12-12), and therefore binding on the design:**
  - the item route is read-modify-write and carries every field it does not mention forward;
    `stageId` accepts a string or an explicit `null`;
  - `moveStage` swaps a stage with its neighbour and is a no-op at either edge;
  - `deleteStage` cascades and clears `stageId` on every referencing item;
  - `addStage` with an explicit id that hits an EXISTING stage REPLACES the whole stage object, so a
    new stage field is silently dropped on that path;
  - the workspace's global `collisionDetection` returns only the `inbox` collision when the matrix
    is rendered and the pointer is outside it, and falls back to `pointerWithin` when the matrix is
    absent;
  - `handleDragStart` and `handleDragEnd` dispatch by id prefix (`block:`, `resize:`, `tresize:`,
    `trow:`);
  - the default e2e workspace carries no `stages` and no `members`, so the board's empty state is
    what the default suite sees;
  - the locked 002 baseline is two full-page PNGs produced by a SEPARATE capture config that the
    default gate ignores, so adding a tab leaves those files untouched but makes them no longer
    reproducible from the current app — which is why DECIDED-2 gives the board its own baseline.
- **Assumptions to check at build time**: how the board coexists with the workspace's global
  DndContext; the shape of the 阶段 surface for the `wipLimit` editor; the axe and localization
  specs' entry points; `strings.ts`'s key layout.

## Verification

The gates each unit must pass, each on the tree the unit's product source is in:

- the root suite (`pnpm run test`), the three typechecks (`pnpm run typecheck`,
  `pnpm --filter web run typecheck`, `pnpm --filter @schedule-workbench/core run typecheck`),
- the FULL browser E2E suite (`pnpm --filter web exec playwright test`) — the decisive gate — and
  the focused spec for the unit's pins,
- `pnpm --filter web run build:gate`, `openspec validate --specs`,
- the write-isolation gates (`git diff --exit-code && git diff --cached --exit-code`, and the stray
  artifact check over the source and test paths), the distDir restore, and the 002 baseline PNGs
  byte-identical,
- 3210 is the human's UAT server: **observed only**, never started, stopped or restarted; 3211 is
  free before and after every Playwright run, and the e2e gates run **serially**.

## Contract Gate decisions

**Settled by the human on 2026-12-12 in ONE questionnaire round
(`ask_afdbf4547030e4191695d635`). These are the human's decisions. The Orchestrator's
recommendation was taken on each of the three, and it is recorded below only so that the choice is
traceable — it is not the authority.**

### DECIDED-1 — the WIP limit is ONE optional field on the stage

**The decision.** `stageSchema` gains `wipLimit?: number` (a positive integer). An absent field
means "no limit"; the EXISTING 阶段 surface sets and clears it; a column over its limit is
emphasized. `schemaVersion` stays 1 and there is no migration.

**Why.** The PRD requires a column-header WIP hint AND an over-limit emphasis, but nothing in the
model carried a limit, so the emphasis had no source. This is the only shape that delivers the
PRD's clause without a `schemaVersion` bump. Its cost is measured, not guessed: `addStage` with an
explicit id that hits an existing stage replaces the whole stage object, so the field must be pinned
as surviving every stage path (unit 013.2, acceptance item 6).

**Rejected alternatives.** B (count only this round, defer the emphasis) would have dropped a PRD
deliverable and needed a narrowing the house does not make on its own authority. C (one
workspace-level default for every column) cannot express "this column has no limit".

### DECIDED-2 — the board gets its OWN visual baseline

**The decision.** The board's captures live under `specs/013-board-view/screenshots/`, reached by
this unit's own capture path. The locked `specs/002-interaction-prototype/screenshots/` PNGs are
not re-captured, not modified and not referenced by any new pin.

**Why.** The PRD requires 「美观」 to have a regressable criterion AND requires the locked baseline
not to be broken. Those two cannot both hold inside the 002 family: its two PNGs are full-page
captures, so a new tab in the switcher makes them non-reproducible, and re-capturing them would
rewrite tracked files that a standing gate asserts byte-identical. A separate baseline satisfies
both clauses; the honest residue is disclosed — after this contract the 002 PNGs stay byte-identical
but no longer reproduce from the current app.

**Rejected alternative.** B (fold the board into the 002 family and re-capture) would require the
human to release the 002 baseline lock first, and it would break a standing write-isolation gate.

### DECIDED-3 — T2 is TWO bounded units

**The decision.** 013.1 is the read-only board (columns, swimlanes, the five card facts, the count,
empty and narrow states, zh-CN strings, a11y, the baseline, the truth layer) and opens NO write path.
013.2 is the move plus the WIP limit (the `stageId`-only write through the existing route, the
pointer and keyboard gestures with one shared live-DOM landing resolution, column order through
`moveStage`, the `wipLimit` field and its emphasis).

**Why.** 012.1 was a model-only unit and still took three Checker rounds and two repair rounds. The
board is what 010 called a new interface project, not a wiring job, and its two halves fail
differently: 013.1's failures are rendering and visibility, 013.2's are write semantics on a global
drag seam that four existing surfaces already depend on. Splitting them keeps each repair round's
scope narrow and keeps 013.1's acceptance free of any write.

**Rejected alternative.** B (one unit doing everything) would put a new view, a new write gesture on
a shared seam, a model increment and a visual baseline inside a single verdict.

## Acceptance Of This Contract

**ACCEPTED 2026-12-12** by the human in the questionnaire `ask_afdbf4547030e4191695d635`: the three
Contract Gate decisions above were settled (the Orchestrator's recommendation was taken on each),
and the contract was accepted as proposed with those rulings applied.

The contract's evidence ledger is `specs/013-board-view/tasks.md`. Unit **013.1** is the first unit
this contract opens; **013.2** opens after 013.1 closes. The truth layer's `board-view` capability
is created by 013.1's Builder through EXACTLY ONE archived change proposal, and 013.2 adds to that
same capability through EXACTLY ONE archived change proposal of its own.

## Post-acceptance rulings (2026-12-13)

**Settled by the human on 2026-12-13 in ONE questionnaire round
(`ask_abbdd61f6cee09ea96bc0df6`), after the independent Checker returned FAILED /
REPAIRABLE_FAILURE on unit 013.1's candidate.**

### Ruling 1 — the locked 002 baseline's mutation proof is WAIVED, NOT MET

**WAIVED, NOT MET — for ONE sub-clause only, by the human's ruling of 2026-12-13.**

**The clause.** Acceptance item 9 requires each pin to be proven red by a recorded, reverted
mutation. Acceptance item 7's second sub-clause claims that the locked
`specs/002-interaction-prototype/screenshots/` PNGs were neither re-captured nor modified.

**Why it cannot be met.** The only mutation that turns that sub-clause red is changing those two
PNG files on disk, and this contract's Non-goals plus DECIDED-2 forbid re-capturing or modifying
the locked 002 baseline. The impossibility is structural, not an oversight.

**What still holds and must stay pinned.** The sub-clause's GREEN is carried by three independent
evidences: the standing gate `git diff --exit-code -- specs/002-interaction-prototype/screenshots/`
exits 0; the two PNGs' on-disk mtime still predates this unit; and the 002 capture config and the
board's capture config are two separate files. The pin that carries item 7 IS proven red — the
board's own baseline directory — so acceptance item 9 holds at the granularity the contract's own
words use ("each pin").

**The human's ruling (2026-12-13).** The human chose **WAIVED, not met** for this ONE sub-clause's
mutation proof.

**What this is NOT.** It is not a rewriting of item 7 or item 9, and it is not a claim that the
sub-clause is met: its mutation proof is WAIVED and is recorded as such. No other clause is waived
and no criterion is narrowed.

### Ruling 2 — the acceptance item 5 parenthetical is corrected

**The false premise.** As accepted on 2026-12-12, item 5's parenthetical read "in any of the five
read forms 012.1's scan covers (dot, bracket, destructuring, destructuring parameter, dynamic key)".
012.1's own disclosed gap (4) states that a consult which never NAMES the field — a dynamic-key
lookup — is NOT caught by that scan.

**The correction.** The parenthetical now names the four NAMED read forms 012.1's scan covers, and
states the dynamic-key requirement on its own footing. **No criterion is narrowed**: the
dynamic-key clause is retained, and it is carried by this unit's own evidence — the Checker's
independent five-form scan over the board's files, and the board's seam type `BoardMember`, which
exposes only `{ id, name }`.

**The human's ruling (2026-12-13).** The human ordered the correction. Because this changes the
accepted acceptance text, the acceptance block's content hash changes; the ledger records the old
and the new value, and the 013.0 row that pinned the accepted block is left exactly as written.

### Ruling 3 — `actualMinutes: 0` keeps rendering 「0 分钟」

**The question.** The board renders `actualMinutes: 0` as 「0 分钟」, while the table view's existing
convention treats 0 as empty (a dash). Acceptance item 4 only says an ABSENT value renders as
「无」, and 0 is not absent.

**The human's ruling (2026-12-13).** Keep 「0 分钟」 — the contract's literal reading. The cross-view
inconsistency is recorded as a disclosed gap for this unit and is NOT repaired here.
