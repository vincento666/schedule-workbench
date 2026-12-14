## 1. The view

- [x] 1.1 `ViewMode` gains `board`, and `readStoredView()` accepts it through the EXISTING `sw.view`
      key — no second persistence mechanism
- [x] 1.2 A 看板 tab in the EXISTING view switcher, with the same `role="tab"` and `aria-selected`
      shape as the other three
- [x] 1.3 The board renders INSTEAD of the matrix, the calendar and the table — their DOM is absent
      while the board is selected

## 2. The derivation

- [x] 2.1 `deriveBoard(workspace, items)` — a PURE function in `web/app/lib/board-view.ts`: the
      columns are the EXISTING stages in their own order, the lanes are the EXISTING members, and
      "the board never hides an item" is a property of the FUNCTION
- [x] 2.2 The catch-all column 未归类 holds both the items with no stage and the items whose stage
      no longer exists
- [x] 2.3 The 未分配 lane holds the items with no assignee and the items whose assignee is not a
      member
- [x] 2.4 A workspace with no members degrades to 任务类型 / 项目 lanes
- [x] 2.5 The cards inside a column are ordered by `plainDate` ascending with absent dates last,
      then title, then id — no persisted order

## 3. The surface

- [x] 3.1 The card shows 标题 / 阶段 / 负责人 / 截止日 / 估算-实际; an absent value is 无 and an
      unresolvable stage or assignee is 未知阶段 / 未知负责人
- [x] 3.2 The column header shows that column's item count, and nothing else
- [x] 3.3 A workspace with no stages shows a Chinese empty state, and the board stays usable in a
      narrow viewport
- [x] 3.4 Every new user-visible string lives in `web/app/lib/strings.ts`, in zh-CN

## 4. The pins

- [x] 4.1 `web/e2e/board-view.spec.ts` — the unit's pins, one per acceptance item
- [x] 4.2 The board joins the EXISTING axe scan and the EXISTING English-residue sweep
- [x] 4.3 The data seam is the PUBLIC one (`/api/export` → edit → `/api/import`)
- [x] 4.4 Every pin is proven red by a recorded, reverted mutation that fails AT THE ASSERTION

## 5. The baseline

- [x] 5.1 `web/e2e/board-screenshots.spec.ts` and `web/playwright.board-capture.config.ts` — the
      board's OWN capture path, writing into `specs/013-board-view/screenshots/`
- [x] 5.2 The default gate ignores that capture — the gate writes no artifact into the repository
- [x] 5.3 The locked 002 PNGs are neither re-captured nor modified

## 6. The archive

- [x] 6.1 Validate the change (`openspec validate board-view-read-only`)
- [x] 6.2 Archive the change, so `openspec/specs/board-view/` is created from the delta
- [x] 6.3 `openspec validate --specs` passes with the new capability truth
- [x] 6.4 No existing capability file is touched, and no existing scenario is weakened or deleted
