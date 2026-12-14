# board-view capability specification

## Purpose

The board view's current delivered behavior — the read-only board whose columns are the
workspace's stages and whose swimlanes are the workspace's members. This is the **current truth**
store for the capability; slice specs under `specs/` remain the acceptance contracts and delivery
evidence.

Entry point: `web/app/components/board-view.tsx`, the pure column/lane derivation in
`web/app/lib/board-view.ts`, reached from `web/app/prototype/workspace.tsx` by the 看板 tab in the
EXISTING view switcher. It opens no write path: the move and the WIP limit are 013.2's.
## Requirements
### Requirement: The board is a first-class view and it opens no write path

The app SHALL offer a 看板 view beside 矩阵 / 日历 / 表格 in the EXISTING view switcher, and the
board SHALL open NO write path: a card cannot be moved, a column cannot be reordered from the board,
and reading the board SHALL NOT write a file or bump a version.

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

### Requirement: The column header shows the count, and nothing is enforced

A column header SHALL show that column's item count, and the board SHALL enforce nothing: there is
no limit, no over-limit emphasis, no filtering, and no behaviour anywhere that depends on a
member's `role` or `agent`.

#### Scenario: The header shows the item count
- **WHEN** the board is shown
- **THEN** each column header carries that column's item count
- **AND** the header carries nothing else

#### Scenario: No limit and no emphasis
- **WHEN** a column holds many items
- **THEN** nothing about that column is emphasised
- **AND** no limit is shown, because no limit exists in this unit

#### Scenario: A member's role and agent flag are never consulted
- **WHEN** two workspaces differ only in their members' roles
- **THEN** their boards are the same
- **AND** the product reads neither field, in any form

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
