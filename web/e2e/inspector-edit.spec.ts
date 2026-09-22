import { expect, test, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

async function exportItems(page: Page): Promise<
  {
    title: string;
    kind: string;
    status: string;
    projectId: string | null;
    plainDate?: string;
    stageId?: string;
    startsAt?: string;
    endsAt?: string;
  }[]
> {
  const res = await page.request.get("/api/export");
  const data = (await res.json()) as { items: never[] };
  return data.items;
}

test("004.7 inspector: editing the title persists and is undoable", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByTestId("schedule-node").filter({ hasText: "Design review" }).click();
  const inspector = page.getByRole("complementary", { name: "检查器" });

  const titleInput = inspector.getByLabel("标题");
  await expect(titleInput).toHaveValue("Design review");
  await titleInput.fill("设计评审 v2");
  await titleInput.press("Enter");

  const chip = page.getByTestId("schedule-node").filter({ hasText: "设计评审 v2" });
  await expect(chip).toBeVisible();

  // The notice appears only after the canonical write has landed.
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  const items = await exportItems(page);
  expect(items.find((i) => i.title === "设计评审 v2")).toBeDefined();

  // Undo restores the old title.
  await expect(page.getByRole("button", { name: "撤销" })).toBeEnabled();
  await page.keyboard.press("Control+z");
  await expect(
    page.getByTestId("schedule-node").filter({ hasText: "Design review" }),
  ).toBeVisible();
  const afterUndo = await exportItems(page);
  expect(afterUndo.find((i) => i.title === "Design review")).toBeDefined();
});

test("004.7 inspector: kind/status selects persist; leaving time_block clears the time range", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "晚间块",
      kind: "time_block",
      plainDate: "2026-07-22",
      startsAt: "21:00",
      endsAt: "22:00",
    },
  });
  await page.goto("/prototype");

  const inspector = page.getByRole("complementary", { name: "检查器" });
  await page.getByTestId("schedule-node").filter({ hasText: "Design review" }).click();

  // Status select with Chinese labels, English enum values.
  const statusSelect = inspector.getByLabel("状态");
  await expect(statusSelect).toHaveValue("planned");
  await statusSelect.selectOption({ label: "进行中" });
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  let items = await exportItems(page);
  expect(items.find((i) => i.title === "Design review")?.status).toBe("in_progress");
  // Chip glyph follows the status (◐ for in_progress).
  await expect(
    page.getByTestId("schedule-node").filter({ hasText: "Design review" }),
  ).toContainText("◐");

  // Kind select shows Chinese names.
  await expect(inspector.getByLabel("类型")).toHaveValue("milestone");

  // Timed block: time-range track visible; switching kind to 任务 clears the range.
  await page.getByTestId("schedule-node").filter({ hasText: "晚间块" }).click();
  await expect(inspector.getByLabel("类型")).toHaveValue("time_block");
  await expect(inspector.getByRole("slider", { name: "开始时间" })).toHaveAttribute(
    "aria-valuetext",
    "21:00",
  );
  await expect(inspector.getByRole("slider", { name: "结束时间" })).toHaveAttribute(
    "aria-valuetext",
    "22:00",
  );
  await inspector.getByLabel("类型").selectOption({ label: "任务" });
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();

  items = await exportItems(page);
  const block = items.find((i) => i.title === "晚间块");
  expect(block?.kind).toBe("task");
  expect(block?.startsAt).toBeUndefined();
  await expect(inspector.getByRole("slider", { name: "开始时间" })).toHaveCount(0);

  // Undo restores kind AND the time range.
  await page.keyboard.press("Control+z");
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  items = await exportItems(page);
  const restored = items.find((i) => i.title === "晚间块");
  expect(restored?.kind).toBe("time_block");
  expect(restored?.startsAt).toBe("21:00");
  expect(restored?.endsAt).toBe("22:00");
});

test("004.7 inspector: stage select re-colors and re-labels the chip", async ({ page }) => {
  await seedFixtures(page);
  await page.request.post("/api/stages", { data: { title: "草稿", colorToken: "red" } });
  await page.request.post("/api/stages", { data: { title: "发布", colorToken: "teal" } });
  await page.goto("/prototype");

  await page.getByTestId("schedule-node").filter({ hasText: "Design review" }).click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  const chip = page.getByTestId("schedule-node").filter({ hasText: "Design review" });

  const stageSelect = inspector.getByLabel("阶段");
  await expect(stageSelect).toHaveValue("");

  await stageSelect.selectOption({ label: "草稿" });
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  await expect(chip).toHaveClass(/node-staged/);
  await expect(chip).toHaveAttribute("style", /--stage-chip-red/);
  await expect(chip).toHaveAttribute("aria-label", /草稿/);

  await stageSelect.selectOption({ label: "发布" });
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  await expect(chip).toHaveAttribute("style", /--stage-chip-teal/);

  // Clearing the stage restores kind styling.
  await stageSelect.selectOption({ label: "无" });
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  await expect(chip).not.toHaveClass(/node-staged/);
  await expect(chip).toHaveAttribute("aria-label", "Design review, 里程碑, 计划中");

  const items = await exportItems(page);
  expect(items.find((i) => i.title === "Design review")?.stageId).toBeUndefined();
});

test("004.7 inspector: date edit moves the node; clearing the date sends it to the inbox", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  await page.getByTestId("schedule-node").filter({ hasText: "Design review" }).click();
  const inspector = page.getByRole("complementary", { name: "检查器" });

  const dateTrigger = inspector.getByRole("button", { name: "日期", exact: true });
  await expect(dateTrigger).toHaveText(/7月22日/);

  // Change the date via the month-grid popover: the chip moves to the new cell.
  await dateTrigger.click();
  const dialog = page.getByRole("dialog", { name: "选择日期" });
  await dialog.getByRole("gridcell", { name: "7月25日" }).click();
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  await expect(
    alphaRow
      .locator('[role="gridcell"][data-date="2026-07-25"]')
      .getByTestId("schedule-node")
      .filter({ hasText: "Design review" }),
  ).toBeVisible();
  await expect(
    alphaRow
      .locator('[role="gridcell"][data-date="2026-07-22"]')
      .getByTestId("schedule-node"),
  ).toHaveCount(0);

  // Clear the date via the popover's 清除日期: the node moves to the inbox.
  await dateTrigger.click();
  await page
    .getByRole("dialog", { name: "选择日期" })
    .getByRole("button", { name: "清除日期" })
    .click();
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  const rail = page.getByRole("complementary", { name: /收件箱/ });
  await expect(rail.getByText("收件箱 (1)")).toBeVisible();
  await expect(
    rail.getByTestId("schedule-node").filter({ hasText: "Design review" }),
  ).toBeVisible();
  let items = await exportItems(page);
  expect(items.find((i) => i.title === "Design review")?.plainDate).toBeUndefined();

  // Undo restores the cleared date (2026-07-25). Focus sits on the date
  // trigger (a button), which the global Ctrl+Z handler does not ignore.
  await page.keyboard.press("Control+z");
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  items = await exportItems(page);
  expect(items.find((i) => i.title === "Design review")?.plainDate).toBe("2026-07-25");
});

test("004.7 inspector: empty title is rejected inline and never persisted", async ({ page }) => {
  // 005.UAT R2: the invalid-time-range half of this test was deleted — the
  // time-range track makes an invalid range structurally impossible (handles
  // clamp 15 minutes apart). Valid-range persistence intent moved to
  // inspector-pickers.spec.ts (drag/keyboard commit tests).
  await seedFixtures(page);
  await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "校验块",
      kind: "time_block",
      plainDate: "2026-07-22",
      startsAt: "21:00",
      endsAt: "22:00",
    },
  });
  await page.goto("/prototype");

  await page.getByTestId("schedule-node").filter({ hasText: "校验块" }).click();
  const inspector = page.getByRole("complementary", { name: "检查器" });

  // Empty title: inline error, no write, input reverts.
  const titleInput = inspector.getByLabel("标题");
  await titleInput.fill("   ");
  await titleInput.press("Enter");
  await expect(inspector.getByRole("alert")).toBeVisible();
  const items = await exportItems(page);
  expect(items.find((i) => i.title === "校验块")).toBeDefined();
  await expect(titleInput).toHaveValue("校验块");
});

test("004.7 inspector: clicking chips in month, week, and inbox selects the node for editing", async ({
  page,
}) => {
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
  await seedFixtures(page);
  await page.request.post("/api/items", {
    data: { projectId: "alpha", title: "月历节点", kind: "task", plainDate: today },
  });
  await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "周块",
      kind: "time_block",
      plainDate: today,
      startsAt: "09:00",
      endsAt: "10:00",
    },
  });
  await page.request.post("/api/items", {
    data: { projectId: "alpha", title: "收件箱节点", kind: "task" },
  });
  await page.goto("/prototype");

  const inspector = page.getByRole("complementary", { name: "检查器" });

  // Month view chip click selects.
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  const monthRegion = page.getByRole("region", { name: "月日历" });
  await monthRegion
    .locator(`[role="gridcell"][data-date="${today}"]`)
    .getByTestId("schedule-node")
    .filter({ hasText: "月历节点" })
    .click();
  await expect(inspector.getByLabel("标题")).toHaveValue("月历节点");

  // Week block click selects (time fields shown).
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  const weekRegion = page.getByRole("region", { name: "周议程" });
  await weekRegion
    .getByTestId("week-block")
    .filter({ hasText: "周块" })
    .click();
  await expect(inspector.getByLabel("标题")).toHaveValue("周块");
  await expect(inspector.getByRole("slider", { name: "开始时间" })).toHaveAttribute(
    "aria-valuetext",
    "09:00",
  );

  // Inbox chip click selects; editing from that selection persists.
  const rail = page.getByRole("complementary", { name: /收件箱/ });
  await rail.getByTestId("schedule-node").filter({ hasText: "收件箱节点" }).click();
  const titleInput = inspector.getByLabel("标题");
  await expect(titleInput).toHaveValue("收件箱节点");
  await titleInput.fill("收件箱改名");
  await titleInput.press("Enter");
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  await expect(
    rail.getByTestId("schedule-node").filter({ hasText: "收件箱改名" }),
  ).toBeVisible();
});

test("004.10 inspector: clearing a timed block's date also clears its time range; undo restores both", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "晚间块",
      kind: "time_block",
      plainDate: "2026-07-22",
      startsAt: "21:00",
      endsAt: "22:00",
    },
  });
  await page.goto("/prototype");

  await page.getByTestId("schedule-node").filter({ hasText: "晚间块" }).click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  await expect(inspector.getByRole("button", { name: "日期", exact: true })).toHaveText(/7月22日/);

  // 无日期即无时间: clearing the date clears startsAt/endsAt in the same patch.
  await inspector.getByRole("button", { name: "日期", exact: true }).click();
  await page
    .getByRole("dialog", { name: "选择日期" })
    .getByRole("button", { name: "清除日期" })
    .click();
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  let items = await exportItems(page);
  const cleared = items.find((i) => i.title === "晚间块");
  expect(cleared?.plainDate).toBeUndefined();
  expect(cleared?.startsAt).toBeUndefined();
  expect(cleared?.endsAt).toBeUndefined();

  // Undo restores the date AND the time range symmetrically. Focus sits on
  // the date trigger (a button), which the global Ctrl+Z handler allows.
  await page.keyboard.press("Control+z");
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  items = await exportItems(page);
  const restored = items.find((i) => i.title === "晚间块");
  expect(restored?.plainDate).toBe("2026-07-22");
  expect(restored?.startsAt).toBe("21:00");
  expect(restored?.endsAt).toBe("22:00");
});

test("004.10 api: POST /api/items validates the optional status enum", async ({ page }) => {
  await seedFixtures(page);
  const bad = await page.request.post("/api/items", {
    data: { projectId: "alpha", title: "坏状态", kind: "task", status: "bogus" },
  });
  expect(bad.status()).toBe(400);

  const good = await page.request.post("/api/items", {
    data: { projectId: "alpha", title: "好状态", kind: "task", status: "done" },
  });
  expect(good.status()).toBe(201);
  const body = (await good.json()) as { item: { status: string } };
  expect(body.item.status).toBe("done");
});

test("004.11 undo: undoing a node delete restores stage, time range, and status", async ({
  page,
}) => {
  await seedFixtures(page);
  const stageRes = await page.request.post("/api/stages", {
    data: { title: "发布", colorToken: "teal" },
  });
  const stageId = ((await stageRes.json()) as { stage: { id: string } }).stage.id;
  await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "晚间块",
      kind: "time_block",
      plainDate: "2026-07-22",
      startsAt: "21:00",
      endsAt: "24:00",
    },
  });
  await page.goto("/prototype");

  // Set stage and status via the Inspector, then delete the node.
  const chip = page.getByTestId("schedule-node").filter({ hasText: "晚间块" });
  await chip.click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  await inspector.getByLabel("阶段").selectOption({ label: "发布" });
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  await inspector.getByLabel("状态").selectOption({ label: "进行中" });
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();

  await chip.getByRole("button", { name: "删除 晚间块" }).click();
  await chip.getByRole("button", { name: /确认删除/ }).click();
  await expect(
    page.getByTestId("schedule-node").filter({ hasText: "晚间块" }),
  ).toHaveCount(0);

  // Undo restores stageId, the time range, and the status canonically.
  await page.getByRole("button", { name: "撤销" }).click();
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  const items = await exportItems(page);
  const restored = items.find((i) => i.title === "晚间块");
  expect(restored).toBeDefined();
  expect(restored?.stageId).toBe(stageId);
  expect(restored?.startsAt).toBe("21:00");
  expect(restored?.endsAt).toBe("24:00");
  expect(restored?.status).toBe("in_progress");
});

test("004.10 inspector: undoing a node delete restores its status", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  // Set 进行中 via the Inspector status select, then delete the node.
  const chip = page.getByTestId("schedule-node").filter({ hasText: "Design review" });
  await chip.click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  await inspector.getByLabel("状态").selectOption({ label: "进行中" });
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  await expect(chip).toContainText("◐");

  await chip.getByRole("button", { name: "删除 Design review" }).click();
  await chip.getByRole("button", { name: /确认删除/ }).click();
  await expect(
    page.getByTestId("schedule-node").filter({ hasText: "Design review" }),
  ).toHaveCount(0);

  // Undo restores the node with its in_progress status, canonically.
  await page.getByRole("button", { name: "撤销" }).click();
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  const restored = page.getByTestId("schedule-node").filter({ hasText: "Design review" });
  await expect(restored).toBeVisible();
  await expect(restored).toContainText("◐");
  const items = await exportItems(page);
  expect(items.find((i) => i.title === "Design review")?.status).toBe("in_progress");
});

test("006.4b mutation failure: a failed edit rolls back and shows a zh-CN failure notice that auto-dismisses", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  await page.getByTestId("schedule-node").filter({ hasText: "Design review" }).click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  const titleInput = inspector.getByLabel("标题");
  await expect(titleInput).toHaveValue("Design review");

  // Hold-and-fail every PUT /api/items/* (the rollover.spec gate pattern):
  // holding makes the optimistic state observable, releasing makes the
  // post-failure revert deterministic.
  let putArrived: (() => void) | null = null;
  const arrivedAtGate = new Promise<void>((resolve) => (putArrived = resolve));
  let releasePut: (() => void) | null = null;
  await page.route("**/api/items/*", async (route) => {
    if (route.request().method() !== "PUT") {
      return route.continue();
    }
    putArrived?.();
    await new Promise<void>((resolve) => (releasePut = resolve));
    return route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ error: "boom" }),
    });
  });

  const failedPut = page.waitForResponse(
    (res) =>
      res.request().method() === "PUT" &&
      res.url().includes("/api/items/") &&
      res.status() === 500,
  );
  await titleInput.fill("设计评审 v2");
  await titleInput.press("Enter");
  await arrivedAtGate;

  // Optimistic local change while the write is held.
  await expect(
    page.getByTestId("schedule-node").filter({ hasText: "设计评审 v2" }),
  ).toBeVisible();

  // Release the failure: the edit rolls back and the failure notice appears.
  releasePut!();
  await failedPut;
  const notice = page.getByRole("status").filter({ hasText: "保存失败" });
  await expect(notice).toBeVisible();
  await expect(notice).toHaveText("保存失败，已还原更改");
  await expect(
    page.getByTestId("schedule-node").filter({ hasText: "Design review" }),
  ).toBeVisible();
  // Rollback restores canonical state and the chips. The title input is
  // uncontrolled (defaultValue keyed by node id), so it intentionally keeps
  // the rejected text for a retry; Escape restores the canonical value.
  const items = await exportItems(page);
  expect(items.find((i) => i.title === "Design review")).toBeDefined();
  expect(items.find((i) => i.title === "设计评审 v2")).toBeUndefined();

  // Transient, non-modal: the notice auto-dismisses (showNotice's 2500ms timer).
  await expect(notice).toHaveCount(0, { timeout: 5000 });
  await page.unroute("**/api/items/*");
});
