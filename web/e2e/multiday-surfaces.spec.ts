import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { seedFixtures, skipIfNearLocalMidnight } from "./fixtures";

// 007.3 surfaces for multi-day items: inspector 结束日期, month/week covered-day
// repetition, table date-range display. The e2e server pins today to
// 2026-07-22 (matrix range), but the month/week views anchor on the real
// browser clock — so calendar-surface tests seed items on real-clock dates and
// select chips in the calendar views, while inspector/table tests can use the
// fixture range directly.

// Same fail-fast root resolution as estimates.spec.ts.
function workspaceRoot(): string {
  const root = process.env.SCHEDULE_WORKBENCH_ROOT;
  if (!root) {
    throw new Error(
      "e2e must run with SCHEDULE_WORKBENCH_ROOT set — never fall back to default-workspace",
    );
  }
  return root;
}

/** Patch fields directly into the canonical item record (test seeding). */
async function patchItemFile(
  itemId: string,
  patch: Record<string, unknown>,
): Promise<void> {
  const path = resolve(workspaceRoot(), "items", `${itemId}.json`);
  const item = JSON.parse(await readFile(path, "utf8")) as Record<string, unknown>;
  Object.assign(item, patch);
  await writeFile(path, `${JSON.stringify(item, null, 2)}\n`);
}

/** Browser-local calendar day (never toISOString — that is UTC). */
function localISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function todayLocal(): string {
  return localISODate(new Date());
}

/** Shift an ISO day by whole days (UTC day math on plain dates). */
function shiftIso(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Whole-day difference from `from` to `to` (UTC day math on plain dates). */
function diffIso(from: string, to: string): number {
  return Math.round(
    (new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime()) / 86_400_000,
  );
}

/** zh-CN long day label, mirroring formatDayZh (2026-07-22 → 7月22日). */
function formatDayZh(iso: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** Monday–Sunday of the current real week (local), mirroring the week view. */
function weekDates(): string[] {
  const d = new Date();
  const day = d.getDay();
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day + (day === 0 ? -6 : 1));
  return Array.from({ length: 7 }, (_, i) => {
    const cell = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return localISODate(cell);
  });
}

interface StateItem {
  id: string;
  title: string;
  kind: string;
  plainDate?: string;
  endsDate?: string;
}

async function stateItem(page: Page, itemId: string): Promise<StateItem | undefined> {
  const res = await page.request.get("/api/state");
  const body = (await res.json()) as { items: StateItem[] };
  return body.items.find((i) => i.id === itemId);
}

async function apiCreateNode(
  page: Page,
  input: {
    title: string;
    kind: string;
    plainDate?: string;
    endsDate?: string;
    startsAt?: string;
    endsAt?: string;
  },
): Promise<string> {
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", ...input },
  });
  if (!res.ok()) {
    throw new Error(`create node failed: ${await res.text()}`);
  }
  const body = (await res.json()) as { item: { id: string } };
  return body.item.id;
}

/**
 * The inspector commit seam is optimistic: register BEFORE the action and
 * await before any canonical /api/state read (estimates.spec.ts lesson).
 */
function waitForItemPut(page: Page, itemId: string) {
  return page.waitForResponse(
    (res) =>
      res.request().method() === "PUT" &&
      res.url().includes(`/api/items/${itemId}`) &&
      res.ok(),
  );
}

function inspectorOf(page: Page) {
  return page.getByRole("complementary", { name: "检查器" });
}

async function openMonthCalendar(page: Page) {
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  const region = page.getByRole("region", { name: "月日历" });
  await expect(region).toBeVisible();
  return region;
}

async function openWeekAgenda(page: Page) {
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  const region = page.getByRole("region", { name: "周议程" });
  await expect(region).toBeVisible();
  return region;
}

/** Select a node by clicking its chip in the given month day cell. */
async function selectInMonthCell(page: Page, date: string, title: string) {
  const region = await openMonthCalendar(page);
  const chip = region
    .locator(`[role="gridcell"][data-date="${date}"]`)
    .getByTestId("schedule-node")
    .filter({ hasText: title });
  await chip.click();
  return inspectorOf(page);
}

test("007.3 inspector: 结束日期 set/clear/invalid-revert; hidden for time_block", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  const id = await apiCreateNode(page, { title: "跨天任务", kind: "task", plainDate: today });
  await page.goto("/prototype");
  const inspector = await selectInMonthCell(page, today, "跨天任务");

  const trigger = inspector.getByRole("button", { name: "结束日期" });
  await expect(trigger).toBeVisible();
  await expect(trigger).toContainText("选择日期");

  // Invalid first: any day in the previous month is before the item's date.
  // Navigate instead of picking yesterday so the test is immune to
  // month-boundary layouts (the 1st renders no previous-month cell when the
  // grid starts on a Monday).
  const prev = new Date();
  prev.setDate(1);
  prev.setMonth(prev.getMonth() - 1);
  const prevIso = localISODate(new Date(prev.getFullYear(), prev.getMonth(), 10));
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "选择结束日期" });
  await dialog.getByRole("button", { name: "上个月" }).click();
  await dialog.getByRole("gridcell", { name: formatDayZh(prevIso) }).click();
  // Revert + role=alert per the settings-popover validation pattern; no PUT.
  await expect(inspector.getByRole("alert")).toHaveText("结束日期不能早于开始日期");
  await expect(trigger).toContainText("选择日期");
  expect((await stateItem(page, id))?.endsDate).toBeUndefined();

  // Set: any day in the next month is after the item's date.
  const next = new Date();
  next.setDate(1);
  next.setMonth(next.getMonth() + 1);
  const nextIso = localISODate(new Date(next.getFullYear(), next.getMonth(), 10));
  const setPut = waitForItemPut(page, id);
  await trigger.click();
  await dialog.getByRole("button", { name: "下个月" }).click();
  await dialog.getByRole("gridcell", { name: formatDayZh(nextIso) }).click();
  await setPut;
  await expect(inspector.getByRole("alert")).toHaveCount(0);
  await expect(trigger).toContainText(formatDayZh(nextIso));
  expect((await stateItem(page, id))?.endsDate).toBe(nextIso);

  // Clear: 清除日期 returns the item to single-day (PUT endsDate: null).
  const clearPut = waitForItemPut(page, id);
  await trigger.click();
  await dialog.getByRole("button", { name: "清除日期" }).click();
  await clearPut;
  await expect(trigger).toContainText("选择日期");
  const cleared = await stateItem(page, id);
  expect(cleared?.plainDate).toBe(today);
  expect(cleared?.endsDate).toBeUndefined();

  // 007-review R2c: setting 日期 beyond 结束日期 shifts BOTH dates preserving
  // the span length (the inspector date-edit past-the-end rule).
  const respan = await page.request.put(`/api/items/${id}`, {
    data: { endsDate: shiftIso(today, 2) },
  });
  expect(respan.ok()).toBeTruthy();
  await page.reload();
  const inspector3 = await selectInMonthCell(page, today, "跨天任务");
  const shiftPut = waitForItemPut(page, id);
  await inspector3.getByRole("button", { name: "日期", exact: true }).click();
  const dateDialog = page.getByRole("dialog", { name: "选择日期" });
  // Any day in the next month is past a today+2 span end.
  await dateDialog.getByRole("button", { name: "下个月" }).click();
  await dateDialog.getByRole("gridcell", { name: formatDayZh(nextIso) }).click();
  await shiftPut;
  const shifted = await stateItem(page, id);
  expect(shifted?.plainDate).toBe(nextIso);
  expect(shifted?.endsDate).toBe(shiftIso(shiftIso(today, 2), diffIso(today, nextIso)));

  // Hidden for time_block: same-day block, no 结束日期 control.
  const blockId = await apiCreateNode(page, {
    title: "隐藏块",
    kind: "time_block",
    plainDate: today,
    startsAt: "21:00",
    endsAt: "22:00",
  });
  expect(blockId).toBeTruthy();
  await page.reload();
  const inspector2 = await selectInMonthCell(page, today, "隐藏块");
  await expect(inspector2.getByRole("button", { name: "日期", exact: true })).toBeVisible();
  await expect(inspector2.getByRole("button", { name: "结束日期" })).toHaveCount(0);
});

test("007.3 inspector interplay: unscheduling a span clears endsDate in the same patch", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  const id = await apiCreateNode(page, {
    title: "跨度取消",
    kind: "task",
    plainDate: today,
    endsDate: shiftIso(today, 2),
  });
  await page.goto("/prototype");
  const inspector = await selectInMonthCell(page, today, "跨度取消");

  // Clearing the 日期 must bundle endsDate: null, or the API 400s.
  const put = waitForItemPut(page, id);
  await inspector.getByRole("button", { name: "日期", exact: true }).click();
  await page
    .getByRole("dialog", { name: "选择日期" })
    .getByRole("button", { name: "清除日期" })
    .click();
  await put;
  const item = await stateItem(page, id);
  expect(item?.plainDate).toBeUndefined();
  expect(item?.endsDate).toBeUndefined();
});

test("007.3 inspector interplay: switching a span to time_block clears endsDate", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  const id = await apiCreateNode(page, {
    title: "跨度转型",
    kind: "task",
    plainDate: today,
    endsDate: shiftIso(today, 2),
  });
  await page.goto("/prototype");
  const inspector = await selectInMonthCell(page, today, "跨度转型");

  const put = waitForItemPut(page, id);
  await inspector.getByLabel("类型").selectOption({ label: "时间块" });
  await put;
  const item = await stateItem(page, id);
  expect(item?.kind).toBe("time_block");
  expect(item?.endsDate).toBeUndefined();
  // The control hides once the kind is time_block.
  await expect(inspector.getByRole("button", { name: "结束日期" })).toHaveCount(0);
});

test("007.3 month: a spanning item's chip renders in every covered day's cell", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  // Fixed days inside the real current month: always rendered by the month
  // grid, immune to month-boundary layouts.
  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  await apiCreateNode(page, {
    title: "月度跨度",
    kind: "task",
    plainDate: `${ym}-10`,
    endsDate: `${ym}-12`,
  });
  await page.goto("/prototype");
  const region = await openMonthCalendar(page);

  for (const day of ["10", "11", "12"]) {
    const cell = region.locator(`[role="gridcell"][data-date="${ym}-${day}"]`);
    await expect(
      cell.getByTestId("schedule-node").filter({ hasText: "月度跨度" }),
    ).toHaveCount(1);
  }
  // Adjacent uncovered day has no chip.
  const outside = region.locator(`[role="gridcell"][data-date="${ym}-13"]`);
  await expect(outside.getByTestId("schedule-node").filter({ hasText: "月度跨度" })).toHaveCount(
    0,
  );
});

test("007.3 month: dragging a span's start-day chip shifts plainDate AND endsDate by the same delta", async ({
  page,
}) => {
  // Real-clock month grid: the midnight guard applies.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  // Fixed days inside the real current month (immune to month-boundary layouts).
  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const id = await apiCreateNode(page, {
    title: "月拖拽跨度",
    kind: "task",
    plainDate: `${ym}-10`,
    endsDate: `${ym}-12`,
  });
  await page.goto("/prototype");
  const region = await openMonthCalendar(page);

  const cellOf = (date: string) => region.locator(`[role="gridcell"][data-date="${date}"]`);
  const chip = cellOf(`${ym}-10`)
    .getByTestId("schedule-node")
    .filter({ hasText: "月拖拽跨度" });
  await expect(chip).toBeVisible();

  // 007-review R2b: the month drop goes through applyMove WITHOUT an explicit
  // endsDate — the default whole-span shift branch must move both dates.
  const chipBox = (await chip.boundingBox())!;
  const targetBox = (await cellOf(`${ym}-15`).boundingBox())!;
  await page.mouse.move(chipBox.x + chipBox.width / 2, chipBox.y + chipBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, {
    steps: 8,
  });
  const moved = waitForItemPut(page, id);
  await page.mouse.up();
  await moved;

  const item = await stateItem(page, id);
  expect(item?.plainDate).toBe(`${ym}-15`);
  expect(item?.endsDate).toBe(`${ym}-17`);
});

test("007.4 month: a span's +N popover chip on a continuation day gets the unique disabled registration", async ({
  page,
}) => {
  // Real-clock dates + client-rendered month grid: the midnight guard applies.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  // Fixed days inside the real current month (immune to month-boundary
  // layouts), plus three fillers so the continuation day overflows into +N.
  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  await apiCreateNode(page, {
    title: "弹窗跨度",
    kind: "task",
    plainDate: `${ym}-10`,
    endsDate: `${ym}-12`,
  });
  for (const i of [1, 2, 3]) {
    await apiCreateNode(page, { title: `占位${i}`, kind: "task", plainDate: `${ym}-11` });
  }
  await page.goto("/prototype");
  const region = await openMonthCalendar(page);

  const cell = region.locator(`[role="gridcell"][data-date="${ym}-11"]`);
  await cell.getByRole("button", { name: /\+\d+ 更多/ }).click();
  const popover = page.getByRole("dialog");
  const popoverChip = popover
    .getByTestId("schedule-node")
    .filter({ hasText: "弹窗跨度" });
  await expect(popoverChip).toBeVisible();
  // 007.4 (Checker follow-up): the popover chip on a continuation day must
  // register `{id}@{date}` disabled — never bare node.id, which would
  // duplicate the start-day cell chip's draggable id while the popover is
  // open. dnd-kit renders the registration as aria-disabled on the chip.
  await expect(popoverChip).toHaveAttribute("aria-disabled", "true");
  // The start-day cell chip stays the one draggable registration.
  const startChip = region
    .locator(`[role="gridcell"][data-date="${ym}-10"]`)
    .getByTestId("schedule-node")
    .filter({ hasText: "弹窗跨度" });
  await expect(startChip).toHaveAttribute("aria-disabled", "false");
});

test("007.3 week: spanning items render in the all-day strip on each covered day; the time grid stays time_block-only", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "周跨度",
    kind: "task",
    plainDate: week[1]!,
    endsDate: week[3]!,
  });
  // Timed span (both times required): still an all-day strip item.
  await apiCreateNode(page, {
    title: "定时跨度",
    kind: "task",
    plainDate: week[1]!,
    endsDate: week[2]!,
    startsAt: "09:00",
    endsAt: "17:00",
  });
  await page.goto("/prototype");
  const region = await openWeekAgenda(page);

  const cellOf = (d: string) => region.locator(`.week-allday-cell[data-date="${d}"]`);
  for (const d of [week[1]!, week[2]!, week[3]!]) {
    await expect(
      cellOf(d).getByTestId("schedule-node").filter({ hasText: "周跨度" }),
    ).toHaveCount(1);
  }
  await expect(
    cellOf(week[0]!).getByTestId("schedule-node").filter({ hasText: "周跨度" }),
  ).toHaveCount(0);
  await expect(
    cellOf(week[4]!).getByTestId("schedule-node").filter({ hasText: "周跨度" }),
  ).toHaveCount(0);

  // Timed span: all-day strip on both covered days, never a grid block.
  await expect(
    cellOf(week[1]!).getByTestId("schedule-node").filter({ hasText: "定时跨度" }),
  ).toHaveCount(1);
  await expect(
    cellOf(week[2]!).getByTestId("schedule-node").filter({ hasText: "定时跨度" }),
  ).toHaveCount(1);
  await expect(region.getByTestId("week-block").filter({ hasText: "定时跨度" })).toHaveCount(0);
});

test("007.3 week: dragging a span's start-day all-day chip shifts the whole span preserving length", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  const id = await apiCreateNode(page, {
    title: "跨度拖拽",
    kind: "task",
    plainDate: week[1]!,
    endsDate: week[3]!,
  });
  await page.goto("/prototype");
  const region = await openWeekAgenda(page);

  const cellOf = (d: string) => region.locator(`.week-allday-cell[data-date="${d}"]`);
  const chip = cellOf(week[1]!).getByTestId("schedule-node").filter({ hasText: "跨度拖拽" });
  await expect(chip).toBeVisible();

  const chipBox = (await chip.boundingBox())!;
  const targetBox = (await cellOf(week[5]!).boundingBox())!;
  await page.mouse.move(chipBox.x + chipBox.width / 2, chipBox.y + chipBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, {
    steps: 8,
  });
  const moved = waitForItemPut(page, id);
  await page.mouse.up();
  await moved;

  // Tue→Thu dropped on Saturday ⇒ Sat→Mon (length preserved, 007.2 drag rule).
  const item = await stateItem(page, id);
  expect(item?.plainDate).toBe(week[5]);
  expect(item?.endsDate).toBe(shiftIso(week[3]!, 4));

  // The repeated chips follow the span; the old start day is uncovered.
  await expect(
    cellOf(week[5]!).getByTestId("schedule-node").filter({ hasText: "跨度拖拽" }),
  ).toHaveCount(1);
  await expect(
    cellOf(week[6]!).getByTestId("schedule-node").filter({ hasText: "跨度拖拽" }),
  ).toHaveCount(1);
  await expect(
    cellOf(week[1]!).getByTestId("schedule-node").filter({ hasText: "跨度拖拽" }),
  ).toHaveCount(0);

  // Ctrl+Z restores BOTH dates canonically (007-review R2d: the node-schedule
  // undo carries the pre-drag span end).
  const undoPersisted = waitForItemPut(page, id);
  await page.keyboard.press("Control+z");
  await undoPersisted;
  const restored = await stateItem(page, id);
  expect(restored?.plainDate).toBe(week[1]);
  expect(restored?.endsDate).toBe(week[3]);
});

test("007.3 table: 日期 column shows M/D–M/D for spans; sort key stays the start date", async ({
  page,
}) => {
  await seedFixtures(page);
  // Build matrix: task 2026-07-27 → span to 2026-07-29.
  await patchItemFile("n2", { endsDate: "2026-07-29" });
  await page.goto("/prototype");
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "表格" })
    .click();
  const region = page.getByRole("region", { name: "表格视图" });
  await expect(region).toBeVisible();

  const rowOf = (title: string) =>
    region.getByTestId("table-row").filter({ hasText: title });
  await expect(rowOf("Build matrix").locator(".table-cell-date")).toHaveText("7/27–7/29");
  // Single-day rendering unchanged.
  await expect(rowOf("Design review").locator(".table-cell-date")).toHaveText("7月22日");

  // Sort by 日期: the span still orders by its start date (2026-07-27).
  await region.getByRole("columnheader", { name: "日期" }).getByRole("button").click();
  await expect
    .poll(async () =>
      (await region.locator('[data-testid="table-row"] .table-cell-title').allTextContents()).join(
        "|",
      ),
    )
    .toBe("Design review|User interviews|Build matrix|Focus block|Launch");
});

test("007.3 undo: deleting a spanning item and undoing restores plainDate AND endsDate canonically", async ({
  page,
}) => {
  // Fixture-anchored (matrix range pins today to 2026-07-22): no midnight
  // guard needed.
  await seedFixtures(page);
  const id = await apiCreateNode(page, {
    title: "撤销跨度",
    kind: "task",
    plainDate: "2026-07-24",
    endsDate: "2026-07-26",
  });
  await page.goto("/prototype");

  const alphaRow = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  const chip = cell.getByTestId("schedule-node").filter({ hasText: "撤销跨度" });
  await chip.hover();
  await chip.getByRole("button", { name: "删除 撤销跨度" }).click();
  // Gate the DELETE so the restore POST can never race it (a POST landing
  // first would be deleted by the late DELETE).
  const deleted = page.waitForResponse(
    (res) =>
      res.request().method() === "DELETE" &&
      res.url().includes(`/api/items/${id}`) &&
      res.ok(),
  );
  await chip.getByRole("button", { name: /确认删除/ }).click();
  await deleted;
  await expect(cell.getByTestId("schedule-node")).toHaveCount(0);

  // Ctrl+Z restores the record through the adapter create seam; gate on the
  // POST before reading canonical state.
  const restored = page.waitForResponse(
    (res) =>
      res.request().method() === "POST" && res.url().includes("/api/items") && res.ok(),
  );
  await page.keyboard.press("Control+z");
  await restored;
  await expect(chip).toBeVisible();

  // The canonical record keeps BOTH ends of the span (007-review R1: the
  // restore used to drop endsDate — local state kept it, reload lost it).
  const item = await stateItem(page, id);
  expect(item?.plainDate).toBe("2026-07-24");
  expect(item?.endsDate).toBe("2026-07-26");
});
