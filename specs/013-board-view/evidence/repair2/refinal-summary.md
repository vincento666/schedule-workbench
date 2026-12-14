# 013.1 repair round 2 — mutation re-anchoring (14 mutations re-run against the FINAL pin file)

**Pin file under test:** `web/e2e/board-view.spec.ts`
**Pin file md5 at EVERY run below:** `653877bffe597441bf3f530b3bf86d28` (unchanged for the whole round — the
round-0 pin file was `2dda291f9e6cad2221f220e7258bacb1`; repair round 1 inserted the 11th pin, the ≤720px
breakpoint pin).

**Command for every regular mutation (M1–M11b):**
`pnpm --filter web exec playwright test e2e/board-view.spec.ts e2e/a11y.spec.ts e2e/localization.spec.ts`
**Command for M12 (adds the two existing specs):**
`pnpm --filter web exec playwright test e2e/board-view.spec.ts e2e/a11y.spec.ts e2e/localization.spec.ts e2e/grid-focus.spec.ts e2e/create-project.spec.ts`

**Unmutated baselines run FIRST on this same tree (so a red is attributable):**
`baseline-3files.txt` → collected 30 / passed 30 / skipped 0 / failed 0;
`baseline-5files.txt` → collected 36 / passed 36 / skipped 0 / failed 0.

**Discipline:** every run was SERIAL; port 3211 was confirmed FREE before and after every run (each log
records `=== PRE: 3211 === FREE` / `=== POST: 3211 === FREE`); 3210 was only observed and never
started/stopped/restarted; every mutated file was restored BYTE-IDENTICALLY right after its run and its
md5 re-proved against the pre-round snapshot.

---

| # | Mutation | Mutated file | Pin md5 at run time | Collected / passed / skipped / failed | Red at (assertion, received value) | Restored md5 (before → after) | Log |
|---|---|---|---|---|---|---|---|
| M1 | `readStoredView` no longer accepts `"board"` | `web/app/prototype/workspace.tsx` | `653877bf…` | 30 / 27 / 0 / **3** | `web/e2e/board-view.spec.ts:132` `await expect(page.getByRole("region", { name: "看板视图" })).toBeVisible();` → element(s) not found (the board is gone after the reload). Pins red: acceptance 1, 4, 5 | `9dc2ca77b6e8c4e9871fa97672dc070e` → `9dc2ca77b6e8c4e9871fa97672dc070e` | `refinal-M1-view-persistence.txt` |
| M2 | the board's columns are the stages in **REVERSE** order (round-0 recipe) | `web/app/lib/board-view.ts` | `653877bf…` | 30 / 28 / 0 / **2** | `web/e2e/board-view.spec.ts:153` `await expect(heads.nth(0)).toContainText("准备");` → received `"收尾 0 项"`. Pins red: acceptance 2, 5 | `a95628a4db0f2a9af3f2759efed69e1c` → `a95628a4db0f2a9af3f2759efed69e1c` | `refinal-M2-column-order.txt` |
| M3 | an item whose `stageId` names a stage that no longer exists is **dropped** | `web/app/lib/board-view.ts` | `653877bf…` | 30 / 28 / 0 / **2** | `web/e2e/board-view.spec.ts:209` `expect(new Set(cardIds)).toEqual(new Set(["n1", "n2", "n3", "n4", "n5"]));` → received set missing `"n2"`. Pins red: acceptance 3, 4 | `a95628a4db0f2a9af3f2759efed69e1c` → `a95628a4db0f2a9af3f2759efed69e1c` | `refinal-M3-hidden-item.txt` |
| M4 | an unresolvable stage renders as 「无」 instead of 「未知阶段」 | `web/app/components/board-view.tsx` | `653877bf…` | 30 / 29 / 0 / **1** | `web/e2e/board-view.spec.ts:284` `await expect(dangling.getByTestId("board-fact-stage")).toHaveText("未知阶段");` → received `"无"`. Pin red: acceptance 4 | `1fd0f1ef9c744b8ed0b60a27675020ca` → `1fd0f1ef9c744b8ed0b60a27675020ca` | `refinal-M4-unknown-stage.txt` |
| M5 | the column header grows a WIP **limit** marker | `web/app/lib/strings.ts` | `653877bf…` | 30 / 29 / 0 / **1** | `web/e2e/board-view.spec.ts:327` `await expect(region.getByTestId("board-column-head").nth(0)).toHaveText("准备 2 项");` → received `"准备 2 项 / 上限 5"`. Pin red: acceptance 5 | `54ce17c067e4e168127e25ccf3d93cb0` → `54ce17c067e4e168127e25ccf3d93cb0` | `refinal-M5-wip-limit-marker.txt` |
| M6 | switching to the board **writes the workspace** | `web/app/prototype/workspace.tsx` | `653877bf…` | 30 / 29 / 0 / **1** | `web/e2e/board-view.spec.ts:428` `expect(manifest(workspaceRoot())).toEqual(before);` → received `"workspace.json e5866a61d3fa61af58d59718ace33de0"` in place of `"workspace.json 76bde85822d71edf6cb39fe6c31eb815"`. Pin red: acceptance 6 | `9dc2ca77b6e8c4e9871fa97672dc070e` → `9dc2ca77b6e8c4e9871fa97672dc070e` | `refinal-M6-board-writes.txt` |
| M7a | the board's scrollport becomes `overflow:hidden` | `web/app/globals.css` | `653877bf…` | 30 / **30** / 0 / **0** | **DID-NOT-RED** — the mutation does not turn any pin red (an `overflow:hidden` box is still programmatically scrollable, and `scrollWidth > clientWidth` still holds). The log file name states this honestly and was NOT overwritten by a re-run | `6cc74f71d2d72ae4fa89ab967be54b57` → `6cc74f71d2d72ae4fa89ab967be54b57` | `refinal-M7a-overflow-hidden-DID-NOT-RED.txt` |
| M7b | the board's column template collapses to **0 width** | `web/app/components/board-view.tsx` | `653877bf…` | 30 / 28 / 0 / **2** | `web/e2e/board-view.spec.ts:447` `expect(head!.width).toBeGreaterThan(40);` → received `25` (the head's own padding). Pins red: the 800px narrow pin AND the ≤720px breakpoint pin (`:490` `expect(Math.round(head!.width)).toBe(160);`) | `1fd0f1ef9c744b8ed0b60a27675020ca` → `1fd0f1ef9c744b8ed0b60a27675020ca` | `refinal-M7b-columns-collapse-to-zero.txt` |
| M8 | the board's scrollport loses its `tabIndex` | `web/app/components/board-view.tsx` | `653877bf…` | 30 / 29 / 0 / **1** | `web/e2e/a11y.spec.ts:165` `expect(await scan(page, "board")).toEqual([]);` → received `["scrollable-region-focusable (serious): 1 nodes - Scrollable region must have keyboard access :: .board-body …"]`. Pin red: the board's a11y scan | `1fd0f1ef9c744b8ed0b60a27675020ca` → `1fd0f1ef9c744b8ed0b60a27675020ca` | `refinal-M8-scrollport-not-focusable.txt` |
| M9 | one chrome string falls back to **English** | `web/app/lib/strings.ts` | `653877bf…` | 30 / 27 / 0 / **3** | `web/e2e/board-view.spec.ts:156` `await expect(heads.nth(3)).toContainText("未归类");` → received `"Unclassified 5 项"`; also `:330` (`"未归类 2 项"` → `"Unclassified 2 项"`) and `web/e2e/localization.spec.ts:60` `expect(texts.join("\n")).not.toMatch(ENGLISH_RUN);` → received `"… Unclassified …"`. Pins red: acceptance 2, 5 + the localization sweep | `54ce17c067e4e168127e25ccf3d93cb0` → `54ce17c067e4e168127e25ccf3d93cb0` | `refinal-M9-english-chrome.txt` |
| M10 | the board's **own** baseline directory disappears | `specs/013-board-view/screenshots/` (the whole directory was moved to `/tmp` for the run) | `653877bf…` | 30 / 29 / 0 / **1** | `web/e2e/board-view.spec.ts:521` `expect(existsSync(boardDir)).toBe(true);` → received `false`. Pin red: acceptance 7 | `board-light.png f7a0574a0b505e33d93a51ff2d1f3d34`, `board-dark.png 8ea8ca22cc32e1f8259e6b375483f85c` → same, restored byte-identically from `/tmp/0131-evidence/pristine/screenshots/` | `refinal-M10-baseline-missing.txt` |
| M11 | the whole **degradation branch** is removed (a workspace without members gets no lane) | `web/app/lib/board-view.ts` | `653877bf…` | 30 / 26 / 0 / **4** | The render throws, so the board's DOM is absent: `web/e2e/board-view.spec.ts:93` `await expect(region).toBeVisible();` (inside `openBoard`) → element(s) not found — **the board-region assertion**; the same crash also reds `:118` (the board tab's `aria-selected`) and `:419` (the empty-state pin's region assertion). Pins red: acceptance 1, 2, 3 (degradation), 6 | `a95628a4db0f2a9af3f2759efed69e1c` → `a95628a4db0f2a9af3f2759efed69e1c` | `refinal-M11-no-degradation.txt` |
| M11b | the degradation lane **loses its project part** | `web/app/lib/board-view.ts` | `653877bf…` | 30 / 29 / 0 / **1** | `web/e2e/board-view.spec.ts:243` `expect(laneTitles.some((title) => title.includes("任务") && title.includes("Alpha"))).toBe(true);` → received `false`. Pin red: acceptance 3 (degradation sub-clause) | `a95628a4db0f2a9af3f2759efed69e1c` → `a95628a4db0f2a9af3f2759efed69e1c` | `refinal-M11b-degradation-loses-project.txt` |
| M12 | the matrix's **roving tab stop** is removed (the two EXISTING pins must go red) | `web/app/components/schedule-matrix.tsx` | `653877bf…` | 36 / 30 / 0 / **6** | `web/e2e/grid-focus.spec.ts:9` `await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);` → received `0`; `web/e2e/create-project.spec.ts:49` `await expect(deltaRow.locator('[role="gridcell"]').first()).toBeFocused();` → received `inactive`. **Both target existing pins red.** The wider 5-file set also reds 4 collateral `a11y.spec.ts` pins (the matrix scrollport loses keyboard access → `scrollable-region-focusable (serious)`) — an honest extra, not a defect of the mutation | `8e7a601f2ae3e043e02ae7fe9f352d69` → `8e7a601f2ae3e043e02ae7fe9f352d69` | `refinal-M12-existing-pins-still-red.txt` |

---

## Totals

- Mutations re-anchored against the FINAL pin file: **14 / 14**
- Red at an assertion: **13**
- DID-NOT-RED: **1** (M7a — expected, honestly named `refinal-M7a-overflow-hidden-DID-NOT-RED.txt`)
- Every mutation was restored byte-identically immediately after its run, and every restored md5 was re-proved.

## Gates run in this round

| Gate | Collected / passed / skipped / failed | Evidence |
|---|---|---|
| unmutated baseline, 3-file set | 30 / 30 / 0 / 0 | `baseline-3files.txt` |
| unmutated baseline, 5-file set | 36 / 36 / 0 / 0 | `baseline-5files.txt` |
| standalone **full** Playwright gate | **347 / 347 / 0 / 0** | `gate-final-full-playwright.txt` |

The tree after the round: `git status --porcelain=v1` is line-for-line identical to
`/tmp/0131-repair2/pre-round-state.txt`; `git diff --cached` is empty; every file in the pre-round snapshot
has the SAME md5, **except** `specs/013-board-view/tasks.md` (`f53764c62666829d9f6e8840cb932858` →
`1a641d77a67f28dc7dc21d74c2e601cc`), which changed only because this round's required ledger row was
appended — the first 16 lines still hash to the pre-round md5, so the 4 pre-existing rows are byte-identical.
`web/next-env.d.ts`'s distDir is restored; the untracked-but-not-ignored stray count is 0 once this unit's
4 new files are excluded; the locked 002 PNGs keep their md5 **and** their mtime (`2026-10-15 17:29:02`); and
3211 is free. Full detail in `final-state.txt`.

## Two deviations from the round-0 recipes, and why

1. **M2** — the round-0 recipe (columns in reverse order of `stages`) is applied to the CURRENT
   `web/app/lib/board-view.ts`, which repair round 1 changed (the degradation group's dedup key went from a
   NUL byte to `::`, and the derived order now reads `timelineRank`). The mutation touches only the column
   array (`...stages.slice().reverse().map(...)`), so it breaks the same semantic (the columns are no longer
   the workspace's own order). The SEPARATE round-1 mutation
   `mutation-M2-derived-order-reads-timelineRank.txt` (the derived order reading the persisted `timelineRank`)
   is **not** re-run here: that record is already anchored on the current pin file md5 `653877bf…`.
2. **M11** — the round-0 recipe ("the degradation branch removed", which crashed the app because the lane
   construction and the lane lookup disagreed) is applied to the CURRENT source as: the degradation branch
   computes its groups but creates **no lane** for any of them. The lane lookup in the item loop therefore
   misses and the board render throws — the same observable outcome round 0 recorded (red at the board-region
   assertion, `:93` / `:419`).

## What this round does NOT change

- The pin file is untouched (md5 `653877bffe597441bf3f530b3bf86d28` before, during and after every run).
- No ruling is re-litigated: `actualMinutes: 0` still renders 「0 分钟」 (Ruling 3); acceptance 7's 002
  sub-clause stays **WAIVED not met** (Ruling 1); acceptance 5's parenthetical stays as Ruling 2 corrected it;
  the two existing pins' traversal budget stays 12→16 (Checker round 1's ruling that this is legal chrome
  growth).
- No commit, no push, no deploy. The tree is left exactly as the pre-round snapshot found it (plus the one
  appended ledger row in `specs/013-board-view/tasks.md`).
