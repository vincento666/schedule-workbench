## Why

A workbench that plans for one person in one matrix cannot show a team's state at a glance. The
PRD's §5-T2 asks for a 看板 view — columns are the stages, swimlanes are the assignees, and a card
carries the five facts a person needs to judge an item without opening it.

The model it needs already exists: `workspace.stages` (012.1's seeded default stages, with the
EXISTING add / rename / recolour / move / delete surface) and `workspace.members` with the item's
`assigneeId`. So the board needs NO new field, NO new write path and NO new ordering mechanism — it
is a READ of what the workspace already holds.

This change carries the READ-ONLY board into the truth layer. The move, the WIP limit and the
column reorder are 013.2's, and they are NOT in here: this capability's first requirement says so
in the product's own words — the board opens no write path.

## What Changes

- **A NEW capability, `board-view`** — created here, with its requirements:
  - **"The board is a first-class view and it opens no write path"** — the 看板 tab beside
    矩阵 / 日历 / 表格 in the EXISTING switcher, the other three views' DOM absent while it is
    selected, the selection on the EXISTING `sw.view` key, and reading the board writing no file
    and bumping no version.
  - **"The columns are the workspace's stages, in the workspace's order"** — the EXISTING stage
    array in its existing order, no second stage list, no ordering mechanism; an item with no stage
    AND an item whose stage no longer exists are BOTH visible in 未归类.
  - **"The swimlanes are the workspace's members, with the degradation"** — the members as lanes, the
    PRD's degradation to 任务类型 / 项目 when there are none, and an explicit 未分配 lane for the
    items with no assignee.
  - **"The card shows the five facts and never lies about a missing one"** — 标题 / 阶段 / 负责人 /
    截止日 / 估算-实际, an absent value as 无, an unresolvable stage or assignee as 未知阶段 /
    未知负责人, and a derived card order with nothing persisted for it.
  - **"The column header shows the count, and nothing is enforced"** — the WIP hint, no limit, no
    emphasis, no filtering, and a member's `role` / `agent` consulted by nothing.
  - **"The board is usable when empty and when narrow"** — the Chinese empty state, and a narrow
    viewport that keeps the columns and cards real and reachable.
  - **"The board's visual baseline is its own"** — the captures under
    `specs/013-board-view/screenshots/` through this unit's own capture path, with the locked 002
    PNGs neither re-captured nor modified.
- **No existing capability file is touched.** `matrix-view`, `rollover`, `timeline-view` and
  `workspace-settings` are not modified, and no existing scenario is weakened or deleted.
- **No product behaviour is added to an existing capability.** The board is a NEW surface; the
  existing views keep their rendering, their fields and their meaning.

## Capabilities

### New Capabilities

- `board-view`: the read-only board — the workspace's stages as columns, the workspace's members as
  swimlanes, the five facts on every card, the count in every column header, the Chinese empty
  state, and the board's own visual baseline. It opens no write path.

### Modified Capabilities

None.

## Impact

- Truth layer: `openspec/specs/board-view/spec.md` — CREATED through this change's archive (the
  house's archive route: the change is archived and the truth file is written from the delta).
- Product code: `web/app/lib/board-view.ts` (the PURE column/lane derivation — "the board never
  hides an item" is a property of that function), `web/app/components/board-view.tsx` (rendering
  only), `web/app/lib/strings.ts` (the zh-CN copy), `web/app/prototype/workspace.tsx` (the fourth
  `ViewMode`, the tab, the render branch) and `web/app/globals.css` (the board's layout).
- Tests: `web/e2e/board-view.spec.ts` (the unit's pins),
  `web/e2e/board-screenshots.spec.ts` (the board's own capture path),
  `web/playwright.board-capture.config.ts` (the capture entry point),
  `web/e2e/a11y.spec.ts` (the board joins the EXISTING axe scan),
  `web/e2e/localization.spec.ts` (the board joins the EXISTING English-residue sweep) and
  `web/e2e/fixtures.ts` (the import-seam helper).
- Not changed: the item model, the stage model, the workspace model, `schemaVersion`, every
  existing view's rendering, every existing field's meaning, the locked 002 baseline PNGs, and
  `docs/prd/`.
