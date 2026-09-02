import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { seedFixtures, skipIfNearLocalMidnight } from "./fixtures";

// Same fail-fast root resolution as focus-timer.spec.ts (004.UAT R3 item 9):
// the harness always runs with its own throwaway data root.
function workspaceJsonPath(): string {
  const root = process.env.SCHEDULE_WORKBENCH_ROOT;
  if (!root) {
    throw new Error(
      "e2e must run with SCHEDULE_WORKBENCH_ROOT set — never fall back to default-workspace",
    );
  }
  return resolve(root, "workspace.json");
}

interface ActiveTimer {
  itemId: string;
  mode: string;
  startedAt: string;
  elapsedBeforePauseSeconds: number;
  paused: boolean;
}

/** Backdate the active session's startedAt so whole-minute credit is testable. */
async function backdateStartedAt(secondsAgo: number): Promise<void> {
  const path = workspaceJsonPath();
  const workspace = JSON.parse(await readFile(path, "utf8")) as {
    activeTimer?: ActiveTimer;
  };
  if (!workspace.activeTimer) throw new Error("no activeTimer to backdate");
  workspace.activeTimer.startedAt = new Date(Date.now() - secondsAgo * 1000).toISOString();
  await writeFile(path, `${JSON.stringify(workspace, null, 2)}\n`);
}

/** Browser-local calendar day (never toISOString — that is UTC). */
function localISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

/** Monday..Sunday of the current week (local). */
function weekDates(): string[] {
  const d = new Date();
  const day = d.getDay();
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day + (day === 0 ? -6 : 1));
  return Array.from({ length: 7 }, (_, i) => {
    const cell = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return localISODate(cell);
  });
}

async function selectNode(page: Page, title: string) {
  await page.getByTestId("schedule-node").filter({ hasText: title }).click();
}

async function startFocus(page: Page, mode: "countdown" | "countup" | "pomodoro") {
  const inspector = page.getByRole("complementary", { name: "检查器" });
  await inspector.getByLabel("专注模式").selectOption(mode);
  await inspector.getByRole("button", { name: "开始", exact: true }).click();
  await expect(page.getByTestId("timer-bar")).toBeVisible();
}

test("005.4 inspector progress: stopping a session shows 实际 1 分钟 / 计划 25 分钟", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = page.getByRole("complementary", { name: "检查器" });
  await selectNode(page, "Design review");
  await startFocus(page, "countup");
  // Server credits whole minutes from wall clock; backdate for a 1-minute credit.
  await backdateStartedAt(75);
  await page.getByTestId("timer-bar").getByRole("button", { name: "停止" }).click();
  await expect(page.getByTestId("timer-bar")).toHaveCount(0);

  const progress = inspector.getByTestId("inspector-progress");
  await expect(progress).toHaveText("实际 1 分钟 / 计划 25 分钟");
});

test("005.4 inspector progress: a timed block shows its planned duration", async ({ page }) => {
  await seedFixtures(page);
  // Give the time_block fixture a 90-minute block (09:00–10:30).
  const patch = await page.request.put("/api/items/n4", {
    data: { startsAt: "09:00", endsAt: "10:30" },
  });
  expect(patch.ok()).toBeTruthy();
  await page.goto("/prototype");

  const inspector = page.getByRole("complementary", { name: "检查器" });
  await selectNode(page, "Focus block");
  await expect(inspector.getByTestId("inspector-progress")).toHaveText(
    "实际 0 分钟 / 计划 90 分钟",
  );
});

test("005.4 week agenda: only the active block shows the live line", async ({ page }) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  for (const [title, date, startsAt, endsAt] of [
    ["活跃块", week[1]!, "09:00", "10:00"],
    ["静止块", week[2]!, "09:00", "10:00"],
  ] as const) {
    const res = await page.request.post("/api/items", {
      data: { projectId: "alpha", title, kind: "time_block", plainDate: date, startsAt, endsAt },
    });
    expect(res.ok()).toBeTruthy();
  }
  await page.goto("/prototype");

  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  const region = page.getByRole("region", { name: "周议程" });
  await expect(region).toBeVisible();

  const activeBlock = region.getByTestId("week-block").filter({ hasText: "活跃块" });
  const idleBlock = region.getByTestId("week-block").filter({ hasText: "静止块" });
  await activeBlock.click();
  await startFocus(page, "countdown");

  // 60-minute countdown, seconds in: 剩 59:5x. The 58:xx leg is CI-slowness
  // headroom (006.4a) — still a full-block countdown figure, not 25:00.
  await expect(activeBlock.getByTestId("week-block-live")).toHaveText(/^剩 5[89]:[0-5]\d$/);
  // Exactly one live line in the agenda; the other block stays unchanged.
  await expect(region.getByTestId("week-block-live")).toHaveCount(1);
  await expect(idleBlock.getByTestId("week-block-live")).toHaveCount(0);
});

test("005.4 inspector progress: no planned time and no actualMinutes hides the line", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = page.getByRole("complementary", { name: "检查器" });
  await selectNode(page, "Design review");
  await expect(inspector.getByTestId("inspector-progress")).toHaveCount(0);
});
