import { expect, test, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// 005.UAT R2: the Inspector's time/date editing moves from plain-text inputs
// to the 方案 D controls — a month-grid date popover (DateField) and a
// full-day time-range track (TimeRangeTrack). These specs pin the new
// interaction contract: drag/keyboard gestures commit once per gesture
// through the undoable seam, the popover follows the APG dialog pattern, and
// empty time states are reachable from the track.

async function exportItems(page: Page): Promise<
  {
    title: string;
    plainDate?: string;
    startsAt?: string;
    endsAt?: string;
  }[]
> {
  const res = await page.request.get("/api/export");
  const data = (await res.json()) as { items: never[] };
  return data.items;
}

async function selectNode(page: Page, title: string) {
  await page.getByTestId("schedule-node").filter({ hasText: title }).first().click();
  return page.getByRole("complementary", { name: "检查器" });
}

test("005.R2 track: dragging the end handle commits once and persists across reload", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "拖拽块",
      kind: "time_block",
      plainDate: "2026-07-22",
      startsAt: "21:00",
      endsAt: "22:00",
    },
  });
  await page.goto("/prototype");
  const inspector = await selectNode(page, "拖拽块");

  const endHandle = inspector.getByRole("slider", { name: "结束时间" });
  await expect(endHandle).toHaveAttribute("aria-valuetext", "22:00");

  // Drag the end handle right by exactly one track-hour (snaps at 15 minutes).
  const handleBox = await endHandle.boundingBox();
  const trackBox = await inspector.locator(".time-track").boundingBox();
  expect(handleBox).not.toBeNull();
  expect(trackBox).not.toBeNull();
  if (!handleBox || !trackBox) return;
  const startX = handleBox.x + handleBox.width / 2;
  const startY = handleBox.y + handleBox.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + trackBox.width / 24, startY, { steps: 5 });
  await page.mouse.up();

  // One commit per gesture: the notice appears after the canonical write.
  await expect(endHandle).toHaveAttribute("aria-valuetext", "23:00");
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  let items = await exportItems(page);
  expect(items.find((i) => i.title === "拖拽块")?.endsAt).toBe("23:00");

  await page.reload();
  const inspectorAfter = await selectNode(page, "拖拽块");
  await expect(
    inspectorAfter.getByRole("slider", { name: "结束时间" }),
  ).toHaveAttribute("aria-valuetext", "23:00");
  items = await exportItems(page);
  expect(items.find((i) => i.title === "拖拽块")?.endsAt).toBe("23:00");
});

test("005.R2 track: keyboard nudges update live and commit once on blur", async ({ page }) => {
  await seedFixtures(page);
  await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "键盘块",
      kind: "time_block",
      plainDate: "2026-07-22",
      startsAt: "09:00",
      endsAt: "10:00",
    },
  });
  await page.goto("/prototype");
  const inspector = await selectNode(page, "键盘块");

  const startHandle = inspector.getByRole("slider", { name: "开始时间" });
  await expect(startHandle).toHaveAttribute("aria-valuetext", "09:00");

  // ArrowRight = ±15 min, live but uncommitted until blur.
  await startHandle.click();
  await startHandle.press("ArrowRight");
  await startHandle.press("ArrowRight");
  await expect(startHandle).toHaveAttribute("aria-valuetext", "09:30");
  let items = await exportItems(page);
  expect(items.find((i) => i.title === "键盘块")?.startsAt).toBe("09:00");

  // Blur commits the nudged value once.
  await inspector.getByLabel("标题").click();
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  items = await exportItems(page);
  expect(items.find((i) => i.title === "键盘块")?.startsAt).toBe("09:30");

  // Shift+ArrowLeft = −60 min. Focus without the pointer: after the first
  // commit the handles sit 15 minutes apart and the end handle overlaps the
  // start handle's click target.
  await startHandle.focus();
  await startHandle.press("Shift+ArrowLeft");
  await expect(startHandle).toHaveAttribute("aria-valuetext", "08:30");
  await inspector.getByLabel("标题").click();
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  items = await exportItems(page);
  expect(items.find((i) => i.title === "键盘块")?.startsAt).toBe("08:30");
});

test("005.R2 track: the start handle clamps 15 minutes short of the end; end reaches 24:00", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "跨夜块",
      kind: "time_block",
      plainDate: "2026-07-22",
      startsAt: "22:00",
      endsAt: "23:00",
    },
  });
  await page.goto("/prototype");
  const inspector = await selectNode(page, "跨夜块");

  // The end handle reaches the 24:00 day boundary and persists.
  const endHandle = inspector.getByRole("slider", { name: "结束时间" });
  await endHandle.click();
  await endHandle.press("Shift+ArrowRight");
  await expect(endHandle).toHaveAttribute("aria-valuetext", "24:00");
  await inspector.getByLabel("标题").click();
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  let items = await exportItems(page);
  expect(items.find((i) => i.title === "跨夜块")?.endsAt).toBe("24:00");

  // The old "startsAt 24:00 rejected" case is structurally impossible now:
  // the start handle clamps at end − 15 minutes (23:45 with a 24:00 end).
  const startHandle = inspector.getByRole("slider", { name: "开始时间" });
  await startHandle.click();
  for (let i = 0; i < 8; i += 1) await startHandle.press("Shift+ArrowRight");
  await expect(startHandle).toHaveAttribute("aria-valuetext", "23:45");
  await inspector.getByLabel("标题").click();
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  items = await exportItems(page);
  expect(items.find((i) => i.title === "跨夜块")?.startsAt).toBe("23:45");
});

test("005.R2 track: empty time states — click track to stage start, button commits the pair", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "无时间块",
      kind: "time_block",
      plainDate: "2026-07-22",
    },
  });
  await page.goto("/prototype");
  const inspector = await selectNode(page, "无时间块");

  // No times: the track itself is the 设置开始时间 affordance.
  const setStart = inspector.getByRole("button", { name: "设置开始时间" });
  await expect(setStart).toBeVisible();
  const box = await setStart.boundingBox();
  expect(box).not.toBeNull();
  if (!box) return;
  // Click at the track midpoint: 50% of 00:00–24:00 = 12:00 (15-minute snap).
  // The schema stores ranges in pairs only, so the click STAGES the start
  // locally (single-handle preview) without a canonical write.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(inspector.locator(".time-track")).toContainText("12:00");
  let items = await exportItems(page);
  expect(items.find((i) => i.title === "无时间块")?.startsAt).toBeUndefined();

  // 设置结束时间 initializes end = start + 60 minutes: the pair commits.
  await inspector.getByRole("button", { name: "设置结束时间" }).click();
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  items = await exportItems(page);
  const block = items.find((i) => i.title === "无时间块");
  expect(block?.startsAt).toBe("12:00");
  expect(block?.endsAt).toBe("13:00");
  await expect(inspector.getByRole("slider", { name: "开始时间" })).toHaveAttribute(
    "aria-valuetext",
    "12:00",
  );
  await expect(inspector.getByRole("slider", { name: "结束时间" })).toHaveAttribute(
    "aria-valuetext",
    "13:00",
  );
});

test("005.R2 date popover: APG keyboard navigation, selection, and focus return", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  const inspector = await selectNode(page, "Design review");

  const trigger = inspector.getByRole("button", { name: "日期", exact: true });
  await expect(trigger).toHaveText(/7月22日/);
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "选择日期" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("[aria-live='polite']")).toHaveText("2026年7月");

  // Roving tabindex: the selected day is focused and is the only tab stop.
  const selected = dialog.getByRole("gridcell", { name: "7月22日" });
  await expect(selected).toHaveAttribute("aria-selected", "true");
  await expect(selected).toBeFocused();
  expect(await dialog.locator("[role='gridcell'][tabindex='0']").count()).toBe(1);

  // Arrow keys move day/week with the roving tab stop; PageDown crosses month.
  await selected.press("ArrowRight");
  const nextDay = dialog.getByRole("gridcell", { name: "7月23日" });
  await expect(nextDay).toBeFocused();
  await expect(selected).toHaveAttribute("tabindex", "-1");
  await nextDay.press("ArrowDown");
  await expect(dialog.getByRole("gridcell", { name: "7月30日" })).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect(dialog.locator("[aria-live='polite']")).toHaveText("2026年8月");
  await expect(dialog.getByRole("gridcell", { name: "8月30日" })).toBeFocused();
  await page.keyboard.press("Shift+PageUp");
  await expect(dialog.locator("[aria-live='polite']")).toHaveText("2025年8月");
  await page.keyboard.press("Shift+PageDown");
  await page.keyboard.press("PageUp");
  await expect(dialog.locator("[aria-live='polite']")).toHaveText("2026年7月");

  // Escape closes without committing and returns focus to the trigger.
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  let items = await exportItems(page);
  expect(items.find((i) => i.title === "Design review")?.plainDate).toBe("2026-07-22");

  // Enter selects the focused day, closes, and returns focus to the trigger.
  await trigger.click();
  await dialog.getByRole("gridcell", { name: "7月25日" }).focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  items = await exportItems(page);
  expect(items.find((i) => i.title === "Design review")?.plainDate).toBe("2026-07-25");
  await expect(trigger).toHaveText(/7月25日/);
});

test("005.R2 date popover: 清除日期 clears the date and the time range", async ({ page }) => {
  await seedFixtures(page);
  await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "清除块",
      kind: "time_block",
      plainDate: "2026-07-22",
      startsAt: "21:00",
      endsAt: "22:00",
    },
  });
  await page.goto("/prototype");
  const inspector = await selectNode(page, "清除块");

  await inspector.getByRole("button", { name: "日期", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "选择日期" });
  await dialog.getByRole("button", { name: "清除日期" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();

  const items = await exportItems(page);
  const cleared = items.find((i) => i.title === "清除块");
  expect(cleared?.plainDate).toBeUndefined();
  expect(cleared?.startsAt).toBeUndefined();
  expect(cleared?.endsAt).toBeUndefined();
  const rail = page.getByRole("complementary", { name: /收件箱/ });
  await expect(rail.getByTestId("schedule-node").filter({ hasText: "清除块" })).toBeVisible();
});

test("005.R2 track: undo (Ctrl+Z) reverts a track-committed change", async ({ page }) => {
  await seedFixtures(page);
  await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "撤销块",
      kind: "time_block",
      plainDate: "2026-07-22",
      startsAt: "09:00",
      endsAt: "10:00",
    },
  });
  await page.goto("/prototype");
  const inspector = await selectNode(page, "撤销块");

  const startHandle = inspector.getByRole("slider", { name: "开始时间" });
  await startHandle.click();
  await startHandle.press("ArrowRight");
  // Tab blurs the handle (committing the nudge) and lands on the end handle —
  // a button, which the global Ctrl+Z handler does not ignore (it skips
  // INPUT/TEXTAREA only).
  await startHandle.press("Tab");
  await expect(page.getByRole("status").filter({ hasText: "已更新" })).toBeVisible();
  let items = await exportItems(page);
  expect(items.find((i) => i.title === "撤销块")?.startsAt).toBe("09:15");

  await page.keyboard.press("Control+z");
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  items = await exportItems(page);
  expect(items.find((i) => i.title === "撤销块")?.startsAt).toBe("09:00");
  await expect(startHandle).toHaveAttribute("aria-valuetext", "09:00");
});
