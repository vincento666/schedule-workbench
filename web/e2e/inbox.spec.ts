import { expect, test, type Page } from "@playwright/test";
import { dragTo, seedFixtures } from "./fixtures";

function localISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function todayLocal(): string {
  return localISODate(new Date());
}

async function apiCreateNode(
  page: Page,
  input: {
    title: string;
    kind: string;
    plainDate?: string;
    projectId?: string;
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

const isMovePut = (r: import("@playwright/test").Response) =>
  r.url().includes("/api/items/") && r.request().method() === "PUT";

test("004.6 inbox: undated nodes are listed in the rail grouped by project with a live count", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "无日期任务A", kind: "task" });
  await apiCreateNode(page, { title: "无日期任务B", kind: "milestone", projectId: "beta" });
  await apiCreateNode(page, {
    title: "有日期任务",
    kind: "task",
    plainDate: todayLocal(),
  });
  await page.goto("/prototype");

  const rail = page.getByRole("complementary", { name: /收件箱/ });
  await expect(rail).toBeVisible();
  await expect(rail.getByText("收件箱 (2)")).toBeVisible();

  // Grouped by project: group headers with project titles.
  await expect(rail.getByText("Alpha")).toBeVisible();
  await expect(rail.getByText("Beta")).toBeVisible();
  const alphaGroup = rail.getByTestId("inbox-group-alpha");
  await expect(
    alphaGroup.getByTestId("schedule-node").filter({ hasText: "无日期任务A" }),
  ).toBeVisible();
  const betaGroup = rail.getByTestId("inbox-group-beta");
  await expect(
    betaGroup.getByTestId("schedule-node").filter({ hasText: "无日期任务B" }),
  ).toBeVisible();

  // Dated nodes never appear in the inbox.
  await expect(rail.getByTestId("schedule-node").filter({ hasText: "有日期任务" })).toHaveCount(0);
});

const isCreatePost = (r: import("@playwright/test").Response) =>
  r.url().includes("/api/items") && r.request().method() === "POST";

test("004.6 inbox: quick add creates an undated node into the rail", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const rail = page.getByRole("complementary", { name: /收件箱/ });
  await expect(rail.getByText("收件箱 (0)")).toBeVisible();

  await rail.getByRole("button", { name: "+ 新建" }).click();
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await expect(popover).toBeVisible();
  // Undated context: project select required, no date shown.
  await expect(popover.getByLabel("项目")).toBeVisible();
  await popover.getByLabel("项目").selectOption({ label: "Beta" });
  await popover.getByLabel("标题").fill("收件箱新节点");
  await popover.getByRole("radio", { name: "里程碑" }).check();

  const persisted = page.waitForResponse(isCreatePost);
  await page.keyboard.press("Enter");
  await persisted;

  await expect(rail.getByText("收件箱 (1)")).toBeVisible();
  await expect(
    rail
      .getByTestId("inbox-group-beta")
      .getByTestId("schedule-node")
      .filter({ hasText: "收件箱新节点" }),
  ).toBeVisible();

  // Canonical: stored without plainDate.
  const exported = (await (await page.request.get("/api/export")).json()) as {
    items: { title: string; projectId: string | null; plainDate?: string }[];
  };
  const created = exported.items.find((item) => item.title === "收件箱新节点");
  expect(created?.projectId).toBe("beta");
  expect(created?.plainDate).toBeUndefined();
});

test("004.6 inbox: the matrix create popover offers 先放入收件箱 and creates undated", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await cell.click();
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await popover.getByLabel("先放入收件箱").check();
  await popover.getByLabel("标题").fill("先进收件箱");

  const persisted = page.waitForResponse(isCreatePost);
  await page.keyboard.press("Enter");
  await persisted;

  // Not scheduled into the cell; lands in the inbox instead.
  await expect(
    cell.getByTestId("schedule-node").filter({ hasText: "先进收件箱" }),
  ).toHaveCount(0);
  const rail = page.getByRole("complementary", { name: /收件箱/ });
  await expect(rail.getByText("收件箱 (1)")).toBeVisible();
  await expect(
    rail
      .getByTestId("inbox-group-alpha")
      .getByTestId("schedule-node")
      .filter({ hasText: "先进收件箱" }),
  ).toBeVisible();

  const exported = (await (await page.request.get("/api/export")).json()) as {
    items: { title: string; plainDate?: string }[];
  };
  expect(exported.items.find((item) => item.title === "先进收件箱")?.plainDate).toBeUndefined();
});

test("004.6 inbox: dragging an inbox chip onto a matrix cell schedules it (persisted, undoable)", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "待排期节点", kind: "task" });
  await page.goto("/prototype");

  const rail = page.getByRole("complementary", { name: /收件箱/ });
  const chip = rail.getByTestId("schedule-node").filter({ hasText: "待排期节点" });
  // Schedule into the Beta row: changing project is allowed.
  // NB: with the inbox rail docked the matrix viewport is narrower; 07-22
  // stays in the visible columns (07-24+ are clipped by horizontal overflow).
  const target = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Beta" }) })
    .locator('[role="gridcell"][data-date="2026-07-22"]');

  const persisted = page.waitForResponse(isMovePut);
  await dragTo(page, (await chip.boundingBox())!, (await target.boundingBox())!);
  await persisted;

  await expect(
    target.getByTestId("schedule-node").filter({ hasText: "待排期节点" }),
  ).toBeVisible();
  await expect(rail.getByText("收件箱 (0)")).toBeVisible();

  let exported = (await (await page.request.get("/api/export")).json()) as {
    items: { title: string; projectId: string | null; plainDate?: string }[];
  };
  let item = exported.items.find((i) => i.title === "待排期节点");
  expect(item?.projectId).toBe("beta");
  expect(item?.plainDate).toBe("2026-07-22");

  // Undo: back in the inbox, date cleared.
  await expect(page.getByRole("button", { name: "撤销" })).toBeEnabled();
  await page.keyboard.press("Control+z");
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  await expect(
    rail.getByTestId("schedule-node").filter({ hasText: "待排期节点" }),
  ).toBeVisible();
  await expect(rail.getByText("收件箱 (1)")).toBeVisible();

  exported = (await (await page.request.get("/api/export")).json()) as {
    items: { title: string; projectId: string | null; plainDate?: string }[];
  };
  item = exported.items.find((i) => i.title === "待排期节点");
  expect(item?.plainDate).toBeUndefined();
});

test("004.6 inbox: dragging an inbox chip onto a month day cell sets the date only", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "月入排期", kind: "task", projectId: "beta" });
  await page.goto("/prototype");

  // Switch to the month view.
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  const region = page.getByRole("region", { name: "月日历" });
  await expect(region).toBeVisible();

  const rail = page.getByRole("complementary", { name: /收件箱/ });
  const chip = rail.getByTestId("schedule-node").filter({ hasText: "月入排期" });
  const today = todayLocal();
  const dayCell = region.locator(`[role="gridcell"][data-date="${today}"]`);

  const persisted = page.waitForResponse(isMovePut);
  await dragTo(page, (await chip.boundingBox())!, (await dayCell.boundingBox())!);
  await persisted;

  await expect(
    dayCell.getByTestId("schedule-node").filter({ hasText: "月入排期" }),
  ).toBeVisible();
  await expect(rail.getByText("收件箱 (0)")).toBeVisible();

  // Project unchanged, date set — canonical.
  const exported = (await (await page.request.get("/api/export")).json()) as {
    items: { title: string; projectId: string | null; plainDate?: string }[];
  };
  const item = exported.items.find((i) => i.title === "月入排期");
  expect(item?.projectId).toBe("beta");
  expect(item?.plainDate).toBe(today);
});

test("004.6 inbox: inbox chips onto the week agenda — time_block gets startsAt+60min, task lands in the all-day strip", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "时间块排期", kind: "time_block" });
  await apiCreateNode(page, { title: "任务排期", kind: "task" });
  await page.goto("/prototype");

  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  const region = page.getByRole("region", { name: "周议程" });
  await expect(region).toBeVisible();

  const rail = page.getByRole("complementary", { name: /收件箱/ });
  const today = todayLocal();
  const col = region.locator(`.week-day-col[data-date="${today}"]`);
  const colBox = (await col.boundingBox())!;

  // time_block chip onto the time grid at 10:00 → startsAt 10:00, 60-minute default.
  const tbChip = rail.getByTestId("schedule-node").filter({ hasText: "时间块排期" });
  const tbBox = (await tbChip.boundingBox())!;
  const persisted1 = page.waitForResponse(isMovePut);
  await page.mouse.move(tbBox.x + tbBox.width / 2, tbBox.y + tbBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(colBox.x + colBox.width / 2, colBox.y + (10 * 60 - 360), { steps: 12 });
  await page.mouse.up();
  await persisted1;

  const block = col.getByTestId("week-block").filter({ hasText: "时间块排期" });
  await expect(block).toContainText("10:00–11:00");

  // task chip onto the time grid → all-day strip of that day, kind unchanged.
  const taskChip = rail.getByTestId("schedule-node").filter({ hasText: "任务排期" });
  const taskBox = (await taskChip.boundingBox())!;
  const persisted2 = page.waitForResponse(isMovePut);
  await page.mouse.move(taskBox.x + taskBox.width / 2, taskBox.y + taskBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(colBox.x + colBox.width / 2, colBox.y + (15 * 60 - 360), { steps: 12 });
  await page.mouse.up();
  await persisted2;

  const stripCell = region
    .getByTestId("week-allday")
    .locator(`.week-allday-cell[data-date="${today}"]`);
  await expect(
    stripCell.getByTestId("schedule-node").filter({ hasText: "任务排期" }),
  ).toBeVisible();

  // Canonical: correct shapes on both nodes.
  const exported = (await (await page.request.get("/api/export")).json()) as {
    items: {
      title: string;
      kind: string;
      plainDate?: string;
      startsAt?: string;
      endsAt?: string;
    }[];
  };
  const tb = exported.items.find((i) => i.title === "时间块排期");
  expect(tb?.plainDate).toBe(today);
  expect(tb?.startsAt).toBe("10:00");
  expect(tb?.endsAt).toBe("11:00");
  const task = exported.items.find((i) => i.title === "任务排期");
  expect(task?.plainDate).toBe(today);
  expect(task?.startsAt).toBeUndefined();
  expect(task?.kind).toBe("task");
});

test("004.6 inbox: dragging a matrix chip into the rail unschedules it (persisted, undoable)", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaCell = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) })
    .locator('[role="gridcell"][data-date="2026-07-22"]');
  const chip = alphaCell.getByTestId("schedule-node").filter({ hasText: "Design review" });
  await expect(chip).toBeVisible();
  const rail = page.getByRole("complementary", { name: /收件箱/ });

  const persisted = page.waitForResponse(isMovePut);
  await dragTo(page, (await chip.boundingBox())!, (await rail.boundingBox())!);
  await persisted;

  // Gone from the matrix, listed in the inbox, count live.
  await expect(
    alphaCell.getByTestId("schedule-node").filter({ hasText: "Design review" }),
  ).toHaveCount(0);
  await expect(
    rail.getByTestId("schedule-node").filter({ hasText: "Design review" }),
  ).toBeVisible();
  await expect(rail.getByText("收件箱 (1)")).toBeVisible();

  let exported = (await (await page.request.get("/api/export")).json()) as {
    items: { title: string; plainDate?: string }[];
  };
  expect(
    exported.items.find((i) => i.title === "Design review")?.plainDate,
  ).toBeUndefined();

  // Undo restores the original date.
  await expect(page.getByRole("button", { name: "撤销" })).toBeEnabled();
  await page.keyboard.press("Control+z");
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  await expect(
    alphaCell.getByTestId("schedule-node").filter({ hasText: "Design review" }),
  ).toBeVisible();
  await expect(rail.getByText("收件箱 (0)")).toBeVisible();

  exported = (await (await page.request.get("/api/export")).json()) as {
    items: { title: string; plainDate?: string }[];
  };
  expect(exported.items.find((i) => i.title === "Design review")?.plainDate).toBe(
    "2026-07-22",
  );
});

test("004.6 inbox: the rail collapses to a slim strip and remembers it across reload", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "折叠测试节点", kind: "task" });
  await page.goto("/prototype");

  const rail = page.getByRole("complementary", { name: /收件箱/ });
  await expect(rail.getByText("收件箱 (1)")).toBeVisible();
  const wideBefore = (await rail.boundingBox())!.width;

  await rail.getByRole("button", { name: "折叠收件箱" }).click();
  await expect(page.getByRole("button", { name: "展开收件箱" })).toBeVisible();
  await expect(page.getByText("折叠测试节点")).toHaveCount(0);
  const collapsed = page.getByTestId("inbox");
  const slimWidth = (await collapsed.boundingBox())!.width;
  expect(slimWidth).toBeLessThan(wideBefore - 150);

  // Collapse state persists (pure UI state in localStorage).
  await page.reload();
  await expect(page.getByRole("button", { name: "展开收件箱" })).toBeVisible();

  await page.getByRole("button", { name: "展开收件箱" }).click();
  await expect(page.getByText("收件箱 (1)")).toBeVisible();
});

test("004.10 inbox: 先放入收件箱 ignores filled time fields (canonical has no time keys)", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await cell.click();
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await popover.getByRole("radio", { name: "时间块" }).check();
  // 005.UAT R3: the popover stages the range on the shared TimeRangeTrack.
  // Click at 87.5% of the 00:00–24:00 track = 21:00 staged, then
  // 设置结束时间 initializes the pair at start + 60 minutes (21:00–22:00).
  const setStart = popover.getByRole("button", { name: "设置开始时间" });
  const trackBox = await setStart.boundingBox();
  expect(trackBox).not.toBeNull();
  if (!trackBox) return;
  await page.mouse.click(
    trackBox.x + trackBox.width * 0.875,
    trackBox.y + trackBox.height / 2,
  );
  await popover.getByRole("button", { name: "设置结束时间" }).click();
  await expect(
    popover.getByRole("slider", { name: "开始时间" }),
  ).toHaveAttribute("aria-valuetext", "21:00");
  await expect(
    popover.getByRole("slider", { name: "结束时间" }),
  ).toHaveAttribute("aria-valuetext", "22:00");
  await popover.getByLabel("先放入收件箱").check();
  await popover.getByLabel("标题").fill("收件箱时间块");

  const persisted = page.waitForResponse(isCreatePost);
  await page.keyboard.press("Enter");
  await persisted;

  // 无日期即无时间: an inbox node never carries a time range, even when the
  // form had one filled in.
  const exported = (await (await page.request.get("/api/export")).json()) as {
    items: {
      title: string;
      projectId: string | null;
      plainDate?: string;
      startsAt?: string;
      endsAt?: string;
    }[];
  };
  const created = exported.items.find((item) => item.title === "收件箱时间块");
  expect(created?.projectId).toBe("alpha");
  expect(created?.plainDate).toBeUndefined();
  expect(created?.startsAt).toBeUndefined();
  expect(created?.endsAt).toBeUndefined();
});


test("004.UAT inbox: the drag overlay matches the inbox chip's size", async ({ page }) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "收集箱拖拽", kind: "task" });
  await page.goto("/prototype");

  const rail = page.getByRole("complementary", { name: /收件箱/ });
  const chip = rail.getByTestId("schedule-node").filter({ hasText: "收集箱拖拽" });
  await expect(chip).toBeVisible();
  const beforeBox = (await chip.boundingBox())!;

  // Drag out of the rail toward the matrix and hold mid-drag: the overlay
  // clone must keep the source chip's exact size (004.UAT R3 item 8).
  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const targetCell = alphaRow.locator('[role="gridcell"][data-date="2026-07-23"]');
  const cellBox = (await targetCell.boundingBox())!;
  await page.mouse.move(beforeBox.x + beforeBox.width / 2, beforeBox.y + beforeBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(cellBox.x + cellBox.width / 2, cellBox.y + cellBox.height / 2, {
    steps: 6,
  });

  const overlay = page.locator(".node-dragging");
  await expect(overlay).toBeVisible();
  const overlayBox = (await overlay.boundingBox())!;
  expect(Math.abs(overlayBox.width - beforeBox.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(overlayBox.height - beforeBox.height)).toBeLessThanOrEqual(1);

  await page.mouse.up();
});
