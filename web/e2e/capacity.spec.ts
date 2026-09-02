import { expect, test, type Page } from "@playwright/test";
import { seedFixtures, skipIfNearLocalMidnight } from "./fixtures";

// Week agenda and month calendar anchor on the browser's real "today" (client
// clock, TZ pinned to Asia/Shanghai by the harness), so the block dates are
// computed the same way — they always land inside the visible week/month.
// Computed per test (006.4a): a module-level constant would go stale if the
// run crosses local midnight between file load and a late test.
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
    plainDate: string;
    startsAt?: string;
    endsAt?: string;
  },
): Promise<void> {
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", ...input },
  });
  if (!res.ok()) {
    throw new Error(`create node failed: ${await res.text()}`);
  }
}

async function setCapacity(page: Page, minutes: number): Promise<void> {
  const res = await page.request.patch("/api/workspace", {
    data: { dailyCapacityMinutes: minutes },
  });
  if (!res.ok()) {
    throw new Error(`set capacity failed: ${await res.text()}`);
  }
}

async function stateCapacity(page: Page): Promise<number | undefined> {
  const res = await page.request.get("/api/state");
  expect(res.ok()).toBe(true);
  const state = (await res.json()) as {
    workspace: { dailyCapacityMinutes?: number };
  };
  return state.workspace.dailyCapacityMinutes;
}

async function openSettings(page: Page) {
  await page.getByRole("button", { name: "设置", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "设置" });
  await expect(dialog).toBeVisible();
  return dialog;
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

async function openMonthCalendar(page: Page) {
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  const region = page.getByRole("region", { name: "月日历" });
  await expect(region).toBeVisible();
  return region;
}

test("005.6 capacity: settings popover edits 每日容量 and persists across reload", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const dialog = await openSettings(page);
  const input = dialog.getByLabel("每日容量（分钟）");
  // Unset in canonical storage → the client applies the 480 fallback.
  await expect(input).toHaveValue("480");

  await input.fill("30");
  await input.press("Enter");
  await expect.poll(() => stateCapacity(page)).toBe(30);

  // Persists across reload — canonical, and the popover shows the stored value.
  await page.reload();
  await expect.poll(() => stateCapacity(page)).toBe(30);
  const reopened = await openSettings(page);
  await expect(reopened.getByLabel("每日容量（分钟）")).toHaveValue("30");
});

test("005.6 capacity: week header warns on the over-capacity day only", async ({ page }) => {
  skipIfNearLocalMidnight();
  const TODAY = todayLocal();
  await seedFixtures(page);
  await setCapacity(page, 30);
  await apiCreateNode(page, {
    title: "容量块",
    kind: "time_block",
    plainDate: TODAY,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");
  const region = await openWeekAgenda(page);

  const warned = region.locator(".week-day-header.week-day-over-capacity");
  await expect(warned).toHaveCount(1);
  await expect(warned).toHaveAttribute("title", "已排 60 分钟 / 容量 30 分钟");
});

test("005.6 capacity: month day number warns on the over-capacity day only", async ({ page }) => {
  skipIfNearLocalMidnight();
  const TODAY = todayLocal();
  await seedFixtures(page);
  await setCapacity(page, 30);
  await apiCreateNode(page, {
    title: "容量块",
    kind: "time_block",
    plainDate: TODAY,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");
  const region = await openMonthCalendar(page);

  const dayNumber = region.locator(`.month-cell[data-date="${TODAY}"] .month-day-number`);
  await expect(dayNumber).toHaveClass(/month-day-over-capacity/);
  await expect(dayNumber).toHaveAttribute("title", "已排 60 分钟 / 容量 30 分钟");
  // No other cell warns.
  await expect(region.locator(".month-day-number.month-day-over-capacity")).toHaveCount(1);
});

test("005.6 capacity: invalid input is rejected inline and never persists", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  const dialog = await openSettings(page);
  const input = dialog.getByLabel("每日容量（分钟）");

  for (const bad of ["0", "-5", "abc"]) {
    await input.fill(bad);
    await input.press("Enter");
    await expect(dialog.getByRole("alert")).toHaveText("每日容量必须是正整数");
    // Reverted to the last committed value (480 fallback; nothing persisted).
    await expect(input).toHaveValue("480");
    expect(await stateCapacity(page)).toBeUndefined();
  }

  // A subsequent valid commit clears the error and persists.
  await input.fill("120");
  await input.press("Enter");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect.poll(() => stateCapacity(page)).toBe(120);
});

test("005.6 capacity: exactly-at-threshold does not warn (strictly greater)", async ({ page }) => {
  skipIfNearLocalMidnight();
  const TODAY = todayLocal();
  await seedFixtures(page);
  await setCapacity(page, 60);
  await apiCreateNode(page, {
    title: "阈值块",
    kind: "time_block",
    plainDate: TODAY,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");
  const region = await openWeekAgenda(page);

  await expect(region.locator(".week-day-header.week-day-over-capacity")).toHaveCount(0);
});
