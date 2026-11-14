import { expect, test, type Page } from "@playwright/test";
import { dragTo, seedFixtures } from "./fixtures";

/** Browser-local calendar day (never toISOString — that is UTC). */
function localISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function todayLocal(): string {
  return localISODate(new Date());
}

function offsetLocal(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return localISODate(d);
}

async function apiCreateNode(
  page: Page,
  input: {
    title: string;
    kind: string;
    plainDate: string;
    startsAt?: string;
    endsAt?: string;
    stageId?: string;
  },
): Promise<void> {
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", ...input },
  });
  if (!res.ok()) {
    throw new Error(`create node failed: ${await res.text()}`);
  }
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

test("004.4 month: nodes render in their day cells and today is highlighted", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  const tomorrow = offsetLocal(1);
  await apiCreateNode(page, { title: "月度节点A", kind: "task", plainDate: today });
  await apiCreateNode(page, { title: "月度节点B", kind: "milestone", plainDate: tomorrow });
  await page.goto("/prototype");

  const region = await openMonthCalendar(page);

  for (const name of ["周一", "周二", "周三", "周四", "周五", "周六", "周日"]) {
    await expect(region.getByRole("columnheader", { name, exact: true })).toBeVisible();
  }

  const todayCell = region.locator(`[role="gridcell"][data-date="${today}"]`);
  await expect(todayCell).toHaveClass(/month-cell-today/);
  await expect(
    todayCell.getByTestId("schedule-node").filter({ hasText: "月度节点A" }),
  ).toBeVisible();

  const tomorrowCell = region.locator(`[role="gridcell"][data-date="${tomorrow}"]`);
  await expect(
    tomorrowCell.getByTestId("schedule-node").filter({ hasText: "月度节点B" }),
  ).toBeVisible();
});

test("004.4 month: timed time_blocks carry a start-time prefix and sort before date-level nodes", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  // Deliberately created in non-sorted order.
  await apiCreateNode(page, { title: "无日期级任务", kind: "task", plainDate: today });
  await apiCreateNode(page, {
    title: "下午块",
    kind: "time_block",
    plainDate: today,
    startsAt: "14:00",
    endsAt: "15:00",
  });
  await apiCreateNode(page, {
    title: "上午块",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:30",
  });
  await page.goto("/prototype");

  const region = await openMonthCalendar(page);
  const cell = region.locator(`[role="gridcell"][data-date="${today}"]`);
  const chips = cell.getByTestId("schedule-node");

  // Timed blocks first, sorted by startsAt; date-level nodes after. The
  // fixture node "Launch" also lands on 2026-08-03, so assert relative order
  // rather than an exact count.
  await expect(chips.filter({ hasText: "上午块" })).toContainText("09:00");
  await expect(chips.filter({ hasText: "上午块" })).toHaveAttribute("aria-label", /09:00/);
  await expect(chips.filter({ hasText: "下午块" })).toContainText("14:00");
  await expect(chips.filter({ hasText: "无日期级任务" })).not.toContainText("09:00");

  const texts = await chips.allTextContents();
  const iMorning = texts.findIndex((t) => t.includes("上午块"));
  const iAfternoon = texts.findIndex((t) => t.includes("下午块"));
  const iPlain = texts.findIndex((t) => t.includes("无日期级任务"));
  expect(iMorning).toBeGreaterThanOrEqual(0);
  expect(iMorning).toBeLessThan(iAfternoon);
  expect(iAfternoon).toBeLessThan(iPlain);
});

test("004.4 month: a day with more than 3 nodes collapses into a +N more popover", async ({
  page,
}) => {
  await seedFixtures(page);
  const day = offsetLocal(2);
  for (let i = 1; i <= 5; i++) {
    await apiCreateNode(page, { title: `溢出节点${i}`, kind: "task", plainDate: day });
  }
  await page.goto("/prototype");

  const region = await openMonthCalendar(page);
  const cell = region.locator(`[role="gridcell"][data-date="${day}"]`);

  // At most 3 chips visible; the rest collapse into a +N more affordance.
  await expect(cell.getByTestId("schedule-node")).toHaveCount(3);
  const moreButton = cell.getByRole("button", { name: /\+2 更多/ });
  await expect(moreButton).toBeVisible();

  // The popover lists every node of that day with full chip styling.
  await moreButton.click();
  const popover = page.getByRole("dialog");
  for (let i = 1; i <= 5; i++) {
    await expect(
      popover.getByTestId("schedule-node").filter({ hasText: `溢出节点${i}` }),
    ).toBeVisible();
  }
  await expect(popover.getByTestId("schedule-node")).toHaveCount(5);

  // Escape closes the popover; the cell still shows the collapsed form.
  await page.keyboard.press("Escape");
  await expect(cell.getByTestId("schedule-node")).toHaveCount(3);
});

test("004.UAT month: the +N popover groups same-slot items on one row with start and end times", async ({
  page,
}) => {
  await seedFixtures(page);
  const day = offsetLocal(2);
  await apiCreateNode(page, {
    title: "同槽A",
    kind: "time_block",
    plainDate: day,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "同槽B",
    kind: "time_block",
    plainDate: day,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "午间块",
    kind: "time_block",
    plainDate: day,
    startsAt: "12:00",
    endsAt: "13:00",
  });
  await apiCreateNode(page, { title: "整天事", kind: "task", plainDate: day });
  await page.goto("/prototype");

  const region = await openMonthCalendar(page);
  const cell = region.locator(`[role="gridcell"][data-date="${day}"]`);
  await cell.getByRole("button", { name: /\+\d+ 更多/ }).click();
  const popover = page.getByRole("dialog");

  const chipA = popover.getByTestId("schedule-node").filter({ hasText: "同槽A" });
  const chipB = popover.getByTestId("schedule-node").filter({ hasText: "同槽B" });
  await expect(chipA).toBeVisible();
  await expect(chipB).toBeVisible();

  // Identical 09:00–10:00 slot → both chips share one row (same y) and sit
  // side by side (disjoint x ranges).
  const boxA = (await chipA.boundingBox())!;
  const boxB = (await chipB.boundingBox())!;
  expect(Math.abs(boxA.y - boxB.y)).toBeLessThanOrEqual(2);
  const xOverlap =
    Math.min(boxA.x + boxA.width, boxB.x + boxB.width) - Math.max(boxA.x, boxB.x);
  expect(xOverlap).toBeLessThanOrEqual(2);

  // Each timed popover chip shows both the start and the end time; the
  // date-level chip shows neither.
  for (const chip of [chipA, chipB]) {
    await expect(chip).toContainText("09:00");
    await expect(chip).toContainText("10:00");
  }
  await expect(
    popover.getByTestId("schedule-node").filter({ hasText: "整天事" }),
  ).not.toContainText("09:00");

  // A different slot stacks on its own row.
  const boxNoon = (await popover
    .getByTestId("schedule-node")
    .filter({ hasText: "午间块" })
    .boundingBox())!;
  expect(Math.abs(boxNoon.y - boxA.y)).toBeGreaterThan(10);
});

test("004.4 month: prev/next navigation and the today button", async ({ page }) => {
  await seedFixtures(page);
  const now = new Date();
  const nextMonthDate = localISODate(new Date(now.getFullYear(), now.getMonth() + 1, 15));
  const currentTitle = `${now.getFullYear()}年${now.getMonth() + 1}月`;
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const nextTitle = `${next.getFullYear()}年${next.getMonth() + 1}月`;
  await apiCreateNode(page, { title: "下月节点", kind: "task", plainDate: nextMonthDate });
  await page.goto("/prototype");

  const region = await openMonthCalendar(page);
  await expect(region.getByText(currentTitle)).toBeVisible();

  await region.getByRole("button", { name: "下个月" }).click();
  await expect(region.getByText(nextTitle)).toBeVisible();
  await expect(
    region
      .locator(`[role="gridcell"][data-date="${nextMonthDate}"]`)
      .getByTestId("schedule-node")
      .filter({ hasText: "下月节点" }),
  ).toBeVisible();

  await region.getByRole("button", { name: "今天" }).click();
  await expect(region.getByText(currentTitle)).toBeVisible();
  await expect(
    region.locator(`[role="gridcell"][data-date="${todayLocal()}"]`),
  ).toHaveClass(/month-cell-today/);

  await region.getByRole("button", { name: "上个月" }).click();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  await expect(
    region.getByText(`${prev.getFullYear()}年${prev.getMonth() + 1}月`),
  ).toBeVisible();
});

test("004.4 month: clicking a day cell opens the create popover with prefilled date and a project select", async ({
  page,
}) => {
  await seedFixtures(page);
  const day = offsetLocal(3);
  await page.goto("/prototype");

  const region = await openMonthCalendar(page);
  const cell = region.locator(`[role="gridcell"][data-date="${day}"]`);
  await cell.click();

  const popover = page.getByRole("dialog", { name: "新建节点" });
  await expect(popover).toBeVisible();

  // Project is a select (month has no project dimension), defaulting to the first.
  const projectSelect = popover.getByLabel("项目");
  await expect(projectSelect).toHaveValue("alpha");
  // The date is prefilled from the clicked cell.
  const d = new Date(`${day}T00:00:00`);
  await expect(popover).toContainText(`${d.getMonth() + 1}月${d.getDate()}日`);

  // Pick a non-default project and create.
  await projectSelect.selectOption({ label: "Beta" });
  await popover.getByLabel("标题").fill("月历新建");
  await page.keyboard.press("Enter");
  await expect(
    cell.getByTestId("schedule-node").filter({ hasText: "月历新建" }),
  ).toBeVisible();

  // Canonical: the node is stored in the Beta project with the clicked date.
  // (Asserted via the export API — the matrix's fixed 4-week range does not
  // necessarily contain "today + 3 days" as the calendar moves.)
  const exported = (await (await page.request.get("/api/export")).json()) as {
    items: { title: string; projectId: string | null; plainDate?: string }[];
  };
  const created = exported.items.find((item) => item.title === "月历新建");
  expect(created?.projectId).toBe("beta");
  expect(created?.plainDate).toBe(day);
});

test("004.4 month: dragging a chip to another day reschedules it (persisted, undoable)", async ({
  page,
}) => {
  await seedFixtures(page);
  const from = offsetLocal(1);
  const to = offsetLocal(2);
  await apiCreateNode(page, { title: "拖拽节点", kind: "task", plainDate: from });
  await page.goto("/prototype");

  const region = await openMonthCalendar(page);
  const cellOf = (date: string) =>
    region.locator(`[role="gridcell"][data-date="${date}"]`);
  const chipIn = (date: string) =>
    cellOf(date).getByTestId("schedule-node").filter({ hasText: "拖拽节点" });

  await dragTo(page, (await chipIn(from).boundingBox())!, (await cellOf(to).boundingBox())!);
  await expect(chipIn(to)).toBeVisible();
  await expect(chipIn(from)).toHaveCount(0);

  // Undo moves it back to the original day. Use Ctrl+Z rather than a toolbar
  // click: dnd-kit suppresses document clicks briefly after a drag ends (the
  // 003 undo spec uses the same keyboard pattern for undo-after-drag).
  // The adapter move PUT is fire-and-forget (003 optimistic pattern), so gate
  // each subsequent step on the PUT response to keep canonical writes ordered.
  const isMovePut = (r: import("@playwright/test").Response) =>
    r.url().includes("/api/items/") && r.request().method() === "PUT";
  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await expect(chipIn(from)).toBeVisible();
  await expect(chipIn(to)).toHaveCount(0);
  await undoPersisted;

  // Drag again; the move is canonical and survives a reload.
  const dragPersisted = page.waitForResponse(isMovePut);
  await dragTo(page, (await chipIn(from).boundingBox())!, (await cellOf(to).boundingBox())!);
  await expect(chipIn(to)).toBeVisible();
  await dragPersisted;
  await page.reload();
  const region2 = await openMonthCalendar(page);
  await expect(
    region2
      .locator(`[role="gridcell"][data-date="${to}"]`)
      .getByTestId("schedule-node")
      .filter({ hasText: "拖拽节点" }),
  ).toBeVisible();
});


test("004.UAT month: hovering a day cell's empty area reveals the + create affordance", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const region = await openMonthCalendar(page);
  // An empty cell (no chips): the affordance mirrors .matrix-cell:hover .cell-plus.
  const cell = region
    .locator('[role="gridcell"]')
    .filter({ hasNot: page.getByTestId("schedule-node") })
    .first();
  const plus = cell.locator(".cell-plus");

  // Hidden until hover (Playwright visibility ignores opacity — assert the
  // computed value; toHaveCSS retries past the 120ms fade transition).
  await expect(plus).toHaveCSS("opacity", "0");

  await cell.hover();
  await expect(plus).toHaveText("+");
  await expect(plus).toHaveCSS("opacity", "1");
});


test("004.UAT month: the drag overlay matches the month chip's size", async ({ page }) => {
  await seedFixtures(page);
  const source = todayLocal();
  await apiCreateNode(page, { title: "尺寸芯片", kind: "task", plainDate: source });
  await page.goto("/prototype");

  const region = await openMonthCalendar(page);
  const chip = region
    .locator(`[role="gridcell"][data-date="${source}"]`)
    .getByTestId("schedule-node")
    .filter({ hasText: "尺寸芯片" });
  await expect(chip).toBeVisible();

  // The drop target is READ OUT OF THE RENDERED GRID, never computed from the
  // calendar (008.4's rule: a pin must survive the calendar moving). The
  // grid's current-month cells are the ones WITHOUT .month-cell-out — the
  // leading/trailing out-of-month cells carry it — and the grid always
  // renders the whole current month, so the candidates below are never empty.
  // Today's cell is excluded (the source chip lives there); the latest of
  // what remains is the target.
  const monthDates = await region
    .locator('[role="gridcell"]:not(.month-cell-out)')
    .evaluateAll((cells) => cells.map((cell) => (cell as HTMLElement).dataset.date ?? ""));
  const candidates = monthDates.filter((date) => date !== "" && date !== source).sort();
  const target = candidates[candidates.length - 1];
  expect(target, "the month grid must render a drop target besides today's cell").toBeTruthy();

  // Bring the grid's top to the viewport's top so the source chip and the
  // target cell are both reachable with the mouse, whatever row they sit in.
  await region.evaluate((el) => el.scrollIntoView({ block: "start" }));

  const beforeBox = (await chip.boundingBox())!;
  const targetBox = (await region
    .locator(`[role="gridcell"][data-date="${target}"]`)
    .boundingBox())!;

  await page.mouse.move(beforeBox.x + beforeBox.width / 2, beforeBox.y + beforeBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, {
    steps: 6,
  });

  // The overlay clone keeps the month chip's exact size (004.UAT R3 item 8).
  const overlay = page.locator(".node-dragging");
  await expect(overlay).toBeVisible();
  const overlayBox = (await overlay.boundingBox())!;
  expect(Math.abs(overlayBox.width - beforeBox.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(overlayBox.height - beforeBox.height)).toBeLessThanOrEqual(1);

  await page.mouse.up();
});

test("006.4b month: same-slot timed items share one in-cell row; different slots and date-level items stack", async ({
  page,
}) => {
  await seedFixtures(page);
  const day = offsetLocal(2);
  await apiCreateNode(page, {
    title: "同槽甲",
    kind: "time_block",
    plainDate: day,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "同槽乙",
    kind: "time_block",
    plainDate: day,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "异槽丙",
    kind: "time_block",
    plainDate: day,
    startsAt: "11:00",
    endsAt: "12:00",
  });
  await apiCreateNode(page, { title: "日期级丁", kind: "task", plainDate: day });
  await page.goto("/prototype");

  const region = await openMonthCalendar(page);
  const cell = region.locator(`[role="gridcell"][data-date="${day}"]`);
  const chipA = cell.getByTestId("schedule-node").filter({ hasText: "同槽甲" });
  const chipB = cell.getByTestId("schedule-node").filter({ hasText: "同槽乙" });
  const chipC = cell.getByTestId("schedule-node").filter({ hasText: "异槽丙" });
  await expect(chipA).toBeVisible();
  await expect(chipB).toBeVisible();
  await expect(chipC).toBeVisible();

  // Identical 09:00–10:00 slot → one row (same top), side by side (disjoint x).
  const boxA = (await chipA.boundingBox())!;
  const boxB = (await chipB.boundingBox())!;
  expect(Math.abs(boxA.y - boxB.y)).toBeLessThanOrEqual(2);
  const xOverlap =
    Math.min(boxA.x + boxA.width, boxB.x + boxB.width) - Math.max(boxA.x, boxB.x);
  expect(xOverlap).toBeLessThanOrEqual(2);

  // A different slot still stacks on its own row below.
  const boxC = (await chipC.boundingBox())!;
  expect(boxC.y).toBeGreaterThan(boxA.y + boxA.height - 2);

  // The +N popover is unchanged: it still groups the same-slot pair on one row.
  await cell.getByRole("button", { name: /\+\d+ 更多/ }).click();
  const popover = page.getByRole("dialog");
  const popA = popover.getByTestId("schedule-node").filter({ hasText: "同槽甲" });
  const popB = popover.getByTestId("schedule-node").filter({ hasText: "同槽乙" });
  await expect(popA).toBeVisible();
  const popBoxA = (await popA.boundingBox())!;
  const popBoxB = (await popB.boundingBox())!;
  expect(Math.abs(popBoxA.y - popBoxB.y)).toBeLessThanOrEqual(2);
  // The date-level item stays a trailing entry in the popover list.
  await expect(
    popover.getByTestId("schedule-node").filter({ hasText: "日期级丁" }),
  ).toBeVisible();
});
