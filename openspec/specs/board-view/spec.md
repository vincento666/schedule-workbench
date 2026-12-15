# board-view capability specification

## Purpose

The board view's current delivered behavior — a board whose columns are the workspace's stages and
whose swimlanes are the workspace's members, whose cards are MOVED between those columns through the
EXISTING item route, and whose stages carry the ONE optional WIP limit. This is the **current truth**
store for the capability; slice specs under `specs/` remain the acceptance contracts and delivery
evidence.

Entry point: `web/app/components/board-view.tsx`, the pure column/lane derivation AND the ONE landing
resolution in `web/app/lib/board-view.ts`, reached from `web/app/prototype/workspace.tsx` by the 看板
tab in the EXISTING view switcher. The move is the board's one write; READING the board opens no
write path.
## Requirements
### Requirement: The columns are the workspace's stages, in the workspace's order

The board's columns SHALL be the workspace's EXISTING `stages` array in its existing order, and the
board SHALL introduce no second stage list and no ordering mechanism of its own.

#### Scenario: The columns follow the stage list
- **WHEN** the workspace carries stages
- **THEN** the board shows one column per stage, in the workspace's own order
- **AND** a stage renamed, recoloured or reordered through the EXISTING stage surface changes the
  board's column accordingly

#### Scenario: An item with no stage is still visible
- **WHEN** an item carries no `stageId`
- **THEN** the board shows it in the catch-all column 未归类
- **AND** the board never hides an item

#### Scenario: An item whose stage no longer exists is still visible
- **WHEN** an item carries a `stageId` that names a stage the workspace no longer has
- **THEN** the board shows it in the catch-all column 未归类
- **AND** the card renders that stage as 未知阶段 rather than as a missing value

### Requirement: The swimlanes are the workspace's members, with the degradation

The board's swimlanes SHALL be the workspace's `members`, and a workspace with NO members SHALL
degrade to 任务类型 (`kind`) / 项目 (`projectId`) lanes. An item with no assignee SHALL have an
explicit lane of its own.

#### Scenario: A workspace with members lanes by member
- **WHEN** the workspace carries members
- **THEN** the board shows one lane per member, in the workspace's own order

#### Scenario: An item with no assignee has its own lane
- **WHEN** an item carries no `assigneeId`, or names an assignee that is not a member
- **THEN** the board shows it in the lane 未分配
- **AND** a dangling assignee renders as 未知负责人 rather than as a missing value

#### Scenario: A workspace without members degrades to 任务类型 / 项目 lanes
- **WHEN** the workspace carries no members
- **THEN** the board's lanes are the task types and the projects of its items
- **AND** no lane is a member's name

### Requirement: The card shows the five facts and never lies about a missing one

A card SHALL show 标题 / 阶段 / 负责人 / 截止日 / 估算-实际, each rendered from the canonical record.
An absent value SHALL render as the Chinese 无, and a value that names something the workspace no
longer has SHALL render as 未知阶段 or 未知负责人.

#### Scenario: The five facts render from the record
- **WHEN** an item carries a stage, an assignee, a date, an estimate and actual minutes
- **THEN** the card shows all five
- **AND** a multi-day span shows the span, not only its first day

#### Scenario: An absent value is 无
- **WHEN** an item carries no stage, no assignee, no date or no minutes
- **THEN** the card renders that fact as 无
- **AND** the card is never blank and never an error

#### Scenario: The cards in a column are ordered by a derived rule
- **WHEN** a column holds more than one card
- **THEN** the cards are ordered by `plainDate` ascending with absent dates last, then by title, then
  by id
- **AND** no card order is persisted for the board

### Requirement: The board is usable when empty and when narrow

A workspace with no stages SHALL show a Chinese empty state, and a narrow viewport SHALL keep the
board readable and operable.

#### Scenario: A workspace with no stages shows a Chinese empty state
- **WHEN** the workspace carries no stages and the board is shown
- **THEN** the board shows a Chinese empty state
- **AND** the items are still visible in the catch-all column 未归类

#### Scenario: A narrow viewport keeps the board usable
- **WHEN** the viewport is narrow
- **THEN** the board's columns and cards keep a real size and are reachable by scrolling

### Requirement: The board's visual baseline is its own

The board's visual baseline SHALL live under `specs/013-board-view/screenshots/` and be reached
through its OWN capture path. The locked baseline under `specs/002-interaction-prototype/screenshots/`
SHALL be neither re-captured nor modified.

#### Scenario: The board's captures live in their own directory
- **WHEN** the board's own capture path runs
- **THEN** it writes into `specs/013-board-view/screenshots/`
- **AND** the default gate ignores that capture, so a gate run writes no artifact

#### Scenario: The locked 002 baseline is untouched
- **WHEN** the board's own capture path runs
- **THEN** the PNGs under `specs/002-interaction-prototype/screenshots/` are byte-identical to their
  committed content

### Requirement: The board is a first-class view, and reading it opens no write path

The app SHALL offer a 看板 view beside 矩阵 / 日历 / 表格 in the EXISTING view switcher. READING the
board SHALL open no write path — opening it or switching to it writes no file and bumps no version —
and the board's ONE write SHALL be the card move, which goes through the EXISTING item route and is
specified on its own below. The board adds no second write path, no second persistence key and no
ordering mechanism of its own.

#### Scenario: The board is a tab in the existing switcher
- **WHEN** the app opens
- **THEN** the view switcher offers a 看板 tab beside 矩阵 / 日历 / 表格
- **AND** its selection is stored under the EXISTING `sw.view` key
- **AND** no second persistence key is introduced

#### Scenario: The other views are absent while the board is selected
- **WHEN** the 看板 tab is selected
- **THEN** the matrix, the calendar and the table DOM are all absent

#### Scenario: Reading the board writes nothing
- **WHEN** a user opens the board or switches to it
- **THEN** no file under the workspace root changes
- **AND** the workspace's version does not move

#### Scenario: The board's one write is the move
- **WHEN** a card is moved from one column to another
- **THEN** the only request the board sends is the EXISTING item route's write
- **AND** nothing else about the workspace is written by that gesture

### Requirement: The column header shows the count, and the board enforces nothing

A column header SHALL show that column's item count and, when the stage carries the optional WIP
limit, the limit and whether the column is over it. The board SHALL enforce nothing: no card is
hidden, filtered or blocked by a limit, no behaviour anywhere depends on a member's `role` or
`agent`, and a stage WITHOUT the limit renders exactly as it rendered before the limit existed.

#### Scenario: The header shows the item count
- **WHEN** the board is shown
- **THEN** each column header carries that column's item count
- **AND** a stage without a limit carries nothing else

#### Scenario: A member's role and agent flag are never consulted
- **WHEN** two workspaces differ only in their members' roles
- **THEN** their boards are the same
- **AND** the product reads neither field, in any form

#### Scenario: A limit emphasises, it does not enforce
- **WHEN** a column holds more items than its stage's limit
- **THEN** the column is emphasised
- **AND** every one of its cards is still shown and still operable

### Requirement: A card moves through the existing item route, writing only its stage

Moving a card from one column to another SHALL write ONLY the item's `stageId`, through the
EXISTING item route (`PUT /api/items/[id]`), which carries every field it does not mention forward.
There SHALL be no second item-write path and no bypass of the item write funnel: an
`actor: "ai"` write under `aiWritePolicy: manual_each` SHALL still land as a PENDING proposal, and
the assignee referential rule SHALL still reject a dangling reference.

The move SHALL have a pointer gesture AND a keyboard equivalent, and BOTH SHALL resolve their
landing against the LIVE DOM through ONE shared resolution that drives the preview and the drop
alike — never from a drag library's stale drop state.

#### Scenario: A move writes the stage and nothing else
- **WHEN** a card is moved to another column
- **THEN** the item's `stageId` is the only field that changes on disk
- **AND** its `version` and `updatedAt` move by exactly that one write
- **AND** every other field — `assigneeId`, `timelineRank`, `estimatedMinutes`, `actualMinutes`,
  `endsDate`, `startsAt` / `endsAt`, `plainDate`, `projectId`, `status`, `kind`, `title` — is
  byte-identical

#### Scenario: The write stays inside the existing funnel
- **WHEN** the same shape is written with `actor: "ai"` under `aiWritePolicy: manual_each`
- **THEN** it lands as a PENDING proposal rather than as a written item

#### Scenario: The assignee rule still rejects a dangling reference
- **WHEN** a write names an `assigneeId` that matches no member
- **THEN** the write is rejected and nothing is written

#### Scenario: The landing is resolved against the live DOM, by pointer and by keyboard
- **WHEN** a card is dragged to another column
- **THEN** the preview marks the column the pointer is over at that moment
- **AND** the drop lands in the column the preview marked
- **WHEN** a card is picked up and moved with the keyboard
- **THEN** it steps through the rendered columns and drops on the one it reached
- **AND** cancelling the gesture writes nothing

#### Scenario: Dropping a card on its own column writes nothing
- **WHEN** a card is dropped on the column it already sits in
- **THEN** no write is sent at all

#### Scenario: The catch-all column clears the stage
- **WHEN** a card is moved into 未归类
- **THEN** the item's `stageId` is cleared — still the only field the write names

### Requirement: Column order changes only through the existing stage reorder

The board SHALL add no ordering mechanism: column order SHALL change only through the EXISTING
stage surface's reorder, and that reorder SHALL change the workspace's own stage array through the
existing service call. A reorder is a workspace write and SHALL send NO item write.

#### Scenario: The board offers no reorder control of its own
- **WHEN** the board is shown
- **THEN** it carries no reorder affordance
- **AND** the columns follow the workspace's stage array

#### Scenario: A reorder goes through the existing service call
- **WHEN** a stage is moved with the existing stage surface
- **THEN** the board's column order follows
- **AND** the workspace's own stage array is what changed
- **AND** no item is written

### Requirement: The WIP limit is one optional stage field

A stage SHALL carry ONE optional field, `wipLimit`, a positive integer. `schemaVersion` SHALL stay 1
and there SHALL be no migration. An ABSENT field SHALL mean "no limit", and a stage without it SHALL
render exactly as it rendered before this field existed. The EXISTING 阶段 surface SHALL set and
clear it, and no stage write path SHALL silently drop it: it SHALL survive adding (including the
replace a re-created stage performs), renaming, recolouring, reordering, and the delete / undo path.

A column whose item count EXCEEDS its limit SHALL be emphasised; a column whose count equals its
limit SHALL not be, and a column without a limit SHALL never be.

#### Scenario: An absent field is today's board
- **WHEN** a stage carries no `wipLimit`
- **THEN** the stage parses unchanged and the column header shows the count alone
- **AND** the column is not emphasised

#### Scenario: Setting and clearing the limit
- **WHEN** a user sets a positive integer on a stage
- **THEN** the value is written to the workspace
- **WHEN** a user clears the field
- **THEN** the field is removed from the stage rather than set to null
- **AND** an invalid value is refused and the stored stage is unchanged

#### Scenario: Only a column over its limit is emphasised
- **WHEN** a column's item count exceeds its stage's limit
- **THEN** that column is emphasised
- **WHEN** a column's item count equals or is below its limit
- **THEN** it is not emphasised

#### Scenario: No stage path drops the field
- **WHEN** a stage carrying a limit is added over, renamed, recoloured, reordered, deleted and
  re-created
- **THEN** the limit is still there after every one of those paths
