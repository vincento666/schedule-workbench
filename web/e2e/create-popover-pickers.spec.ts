import { expect, test, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// 005.UAT R3: the create popover (新建节点) moves time-range editing from
// plain-text inputs to the shared full-day TimeRangeTrack (方案 D, the same
// control the inspector uses). The date stays implied by the clicked
// cell/column, so no date picker is added. These specs pin the new contract:
// sliders replace the text inputs, a track-staged range travels into the
// create payload as a paired startsAt/endsAt, and leaving the track untouched
// keeps the date-level (unset-times) create semantics.

async function stateItems(
  page: Page,
): Promise<{ title: string; plainDate?: string; startsAt?: string; endsAt?: string }[]> {
  const res = await page.request.get("/api/state");
  const state = (await res.json()) as { items: never[] };
  return state.items;
}

const isCreatePost = (r: import("@playwright/test").Response) =>
  r.url().includes("/api/items") && r.request().method() === "POST";

test("005.R3 create popover: time_block kind shows the range track; staged range lands in the create payload", async ({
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

  // No more plain-text time inputs; the empty track is the set-start affordance.
  await expect(popover.getByRole("textbox", { name: "开始时间" })).toHaveCount(0);
  await expect(popover.getByRole("textbox", { name: "结束时间" })).toHaveCount(0);
  const setStart = popover.getByRole("button", { name: "设置开始时间" });
  await expect(setStart).toBeVisible();

  // Click at the track midpoint: 50% of 00:00–24:00 = 12:00 (15-minute snap).
  // The click STAGES the start locally — nothing is created yet.
  const box = await setStart.boundingBox();
  expect(box).not.toBeNull();
  if (!box) return;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(popover.locator(".time-track")).toContainText("12:00");

  // 设置结束时间 initializes end = start + 60 minutes: the pair is staged.
  await popover.getByRole("button", { name: "设置结束时间" }).click();
  const startHandle = popover.getByRole("slider", { name: "开始时间" });
  const endHandle = popover.getByRole("slider", { name: "结束时间" });
  await expect(startHandle).toHaveAttribute("aria-valuetext", "12:00");
  await expect(endHandle).toHaveAttribute("aria-valuetext", "13:00");

  // Drag the end handle right by exactly two track-hours (13:00 → 15:00).
  const handleBox = await endHandle.boundingBox();
  const trackBox = await popover.locator(".time-track").boundingBox();
  expect(handleBox).not.toBeNull();
  expect(trackBox).not.toBeNull();
  if (!handleBox || !trackBox) return;
  const startX = handleBox.x + handleBox.width / 2;
  const startY = handleBox.y + handleBox.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + (trackBox.width * 2) / 24, startY, { steps: 6 });
  await page.mouse.up();
  await expect(endHandle).toHaveAttribute("aria-valuetext", "15:00");

  // Keyboard nudge the start (+15 min live); the value stages on blur.
  await startHandle.click();
  await startHandle.press("ArrowRight");
  await expect(startHandle).toHaveAttribute("aria-valuetext", "12:15");
  await popover.getByLabel("标题").click();
  await expect(startHandle).toHaveAttribute("aria-valuetext", "12:15");

  // 创建 sends the staged range as a paired startsAt/endsAt.
  await popover.getByLabel("标题").fill("轨道块");
  const persisted = page.waitForResponse(isCreatePost);
  await page.keyboard.press("Enter");
  await persisted;

  const chip = cell.getByTestId("schedule-node").filter({ hasText: "轨道块" });
  await expect(chip).toBeVisible();
  const items = await stateItems(page);
  const created = items.find((item) => item.title === "轨道块");
  expect(created?.plainDate).toBe("2026-07-24");
  expect(created?.startsAt).toBe("12:15");
  expect(created?.endsAt).toBe("15:00");
});

test("005.R3 create popover: leaving the track untouched keeps date-level create semantics", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-25"]');
  await cell.click();

  const popover = page.getByRole("dialog", { name: "新建节点" });
  await popover.getByRole("radio", { name: "时间块" }).check();
  await expect(popover.getByRole("button", { name: "设置开始时间" })).toBeVisible();

  await popover.getByLabel("标题").fill("无时间块");
  const persisted = page.waitForResponse(isCreatePost);
  await page.keyboard.press("Enter");
  await persisted;

  const chip = cell.getByTestId("schedule-node").filter({ hasText: "无时间块" });
  await expect(chip).toBeVisible();
  const items = await stateItems(page);
  const created = items.find((item) => item.title === "无时间块");
  expect(created?.plainDate).toBe("2026-07-25");
  expect(created?.startsAt).toBeUndefined();
  expect(created?.endsAt).toBeUndefined();
});
