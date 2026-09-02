import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// Same fail-fast root resolution as today-timezone.spec.ts (004.UAT R3 item 9):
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

async function selectNode(page: Page, title: string) {
  await page.getByTestId("schedule-node").filter({ hasText: title }).click();
}

// --- 005 UAT R1 helpers -------------------------------------------------

/** Width of the timer-bar progress strip as a percentage number (inline style). */
async function progressWidthPct(page: Page): Promise<number> {
  const progress = page.getByTestId("timer-bar").locator(".timer-bar-progress");
  const width = await progress.evaluate((el) => (el as HTMLElement).style.width);
  return Number.parseFloat(width);
}

/** Local wall-clock HH:mm for `minutes` since midnight (TZ pinned to Asia/Shanghai). */
function hhmm(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Parse the timer figure (MM:SS or H:MM:SS) into seconds. */
function parseClockSeconds(text: string): number {
  const parts = text.split(":").map(Number);
  return parts.length === 3
    ? parts[0]! * 3600 + parts[1]! * 60 + parts[2]!
    : parts[0]! * 60 + parts[1]!;
}

/** The pinned e2e "today" (playwright.config.ts webServer env). */
const PINNED_TODAY = "2026-07-22";

async function startFocus(page: Page, mode: "countdown" | "countup" | "pomodoro") {
  const inspector = page.getByRole("complementary", { name: "检查器" });
  await inspector.getByLabel("专注模式").selectOption(mode);
  await inspector.getByRole("button", { name: "开始", exact: true }).click();
  await expect(page.getByTestId("timer-bar")).toBeVisible();
}

test("005.3 inspector: start focus on a dated item in each of the three modes", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = page.getByRole("complementary", { name: "检查器" });
  const bar = page.getByTestId("timer-bar");
  const figure = page.getByTestId("timer-bar-figure");

  // Countdown on a date-level item: planned duration is 25 minutes.
  await selectNode(page, "Design review");
  await expect(inspector.getByText("开始专注")).toBeVisible();
  await startFocus(page, "countdown");
  await expect(bar).toContainText("Design review");
  await expect(bar).toContainText("倒计时");
  await expect(figure).toHaveText(/^2[45]:[0-5]\d$/);
  // A session is active on this item: the start control is replaced by a hint.
  await expect(inspector.getByRole("button", { name: "开始", exact: true })).toHaveCount(0);
  await expect(inspector).toContainText("进行中");
  await bar.getByRole("button", { name: "停止" }).click();
  await expect(bar).toHaveCount(0);

  // Count-up.
  await selectNode(page, "Design review");
  await startFocus(page, "countup");
  await expect(bar).toContainText("正计时");
  await expect(figure).toHaveText(/^00:0\d$/);
  await bar.getByRole("button", { name: "停止" }).click();
  await expect(bar).toHaveCount(0);

  // Pomodoro on a date-level item: first 25-minute focus phase.
  await selectNode(page, "Design review");
  await startFocus(page, "pomodoro");
  await expect(bar).toContainText("番茄钟");
  await expect(bar).toContainText("第 1 个番茄");
  await expect(figure).toHaveText(/^2[45]:[0-5]\d$/);
  await bar.getByRole("button", { name: "停止" }).click();
  await expect(bar).toHaveCount(0);
});

test("005.3 timer bar stays visible across view switches", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await selectNode(page, "Design review");
  await startFocus(page, "countup");

  const bar = page.getByTestId("timer-bar");
  await page.getByRole("tab", { name: "日历" }).click();
  await expect(bar).toBeVisible();
  await page.getByRole("tab", { name: "周" }).click();
  await expect(bar).toBeVisible();
  await page.getByRole("tab", { name: "矩阵" }).click();
  await expect(bar).toBeVisible();
});

test("005.3 pause freezes the figure, resume continues", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await selectNode(page, "Design review");
  await startFocus(page, "countup");

  const bar = page.getByTestId("timer-bar");
  const figure = page.getByTestId("timer-bar-figure");
  // Let the session run past the first second so freezing is observable.
  await expect(figure).not.toHaveText("00:00", { timeout: 5000 });

  await bar.getByRole("button", { name: "暂停" }).click();
  await expect(bar).toContainText("已暂停");
  const frozen = await figure.textContent();
  await page.waitForTimeout(1600);
  await expect(figure).toHaveText(frozen!);

  await bar.getByRole("button", { name: "继续" }).click();
  await expect(figure).not.toHaveText(frozen!, { timeout: 5000 });
});

test("005.3 stop credits actualMinutes and clears the session", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await selectNode(page, "Design review");
  await startFocus(page, "countup");
  // Server credits whole minutes from wall clock; backdate for a non-zero credit.
  await backdateStartedAt(75);

  await page.getByTestId("timer-bar").getByRole("button", { name: "停止" }).click();
  await expect(page.getByTestId("timer-bar")).toHaveCount(0);

  const state = await page.request.get("/api/state");
  const body = (await state.json()) as {
    activeTimer: ActiveTimer | null;
    items: { id: string; actualMinutes?: number }[];
  };
  expect(body.activeTimer).toBeNull();
  expect(body.items.find((i) => i.id === "n1")?.actualMinutes).toBe(1);
});

test("005.3 single timer: starting on item B while A runs credits A and moves the bar", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await selectNode(page, "Design review");
  await startFocus(page, "countup");
  await backdateStartedAt(75);

  // Start on another dated item from the inspector; the API transfer credits A.
  await selectNode(page, "Build matrix");
  await startFocus(page, "countup");
  const bar = page.getByTestId("timer-bar");
  await expect(bar).toContainText("Build matrix");
  await expect(bar).not.toContainText("Design review");

  const state = await page.request.get("/api/state");
  const body = (await state.json()) as {
    activeTimer: ActiveTimer | null;
    items: { id: string; actualMinutes?: number }[];
  };
  expect(body.activeTimer?.itemId).toBe("n2");
  expect(body.items.find((i) => i.id === "n1")?.actualMinutes).toBe(1);
});

test("005.3 reload resumes a running session with correct wall-clock figures", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await selectNode(page, "Design review");
  await startFocus(page, "countup");
  await backdateStartedAt(125);

  await page.reload();
  const bar = page.getByTestId("timer-bar");
  await expect(bar).toBeVisible();
  await expect(bar).toContainText("Design review");
  // 125 s elapsed ≈ 02:05, plus a couple of live seconds.
  await expect(page.getByTestId("timer-bar-figure")).toHaveText(/^02:0[5-9]$/);
});

test("005.3 reload resumes a paused session frozen at the paused figure", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await selectNode(page, "Design review");
  await startFocus(page, "countup");
  await page.getByTestId("timer-bar").getByRole("button", { name: "暂停" }).click();
  // The 已暂停 hint renders from the post-pause loadState — waiting for it
  // guarantees the pause write has landed in workspace.json before we edit it.
  await expect(page.getByTestId("timer-bar")).toContainText("已暂停");

  // Freeze the paused figure at a known value (125 s) in canonical storage.
  const path = workspaceJsonPath();
  const workspace = JSON.parse(await readFile(path, "utf8")) as { activeTimer?: ActiveTimer };
  workspace.activeTimer!.elapsedBeforePauseSeconds = 125;
  workspace.activeTimer!.startedAt = new Date().toISOString();
  await writeFile(path, `${JSON.stringify(workspace, null, 2)}\n`);

  await page.reload();
  const figure = page.getByTestId("timer-bar-figure");
  await expect(figure).toHaveText("02:05");
  await page.waitForTimeout(1600);
  await expect(figure).toHaveText("02:05");
  await expect(page.getByTestId("timer-bar")).toContainText("已暂停");
});

test("005.3 soft overtime: countdown past zero beeps once and shows 超时 counting up", async ({
  page,
}) => {
  // AudioContext spy: stub the exact surface timer-bar.tsx playBeep uses and
  // count oscillator start() calls. The init script runs on every navigation,
  // so the counter resets per load — a restored overtime session must stay
  // silent (timer-bar.tsx ref-guard) and leave it at 0.
  await page.addInitScript(() => {
    const w = window as unknown as {
      __beepStarts?: number;
      AudioContext?: unknown;
      webkitAudioContext?: unknown;
    };
    w.__beepStarts = 0;
    class FakeOscillator {
      type = "";
      frequency = { value: 0 };
      onended: (() => void) | null = null;
      connect() {}
      start() {
        w.__beepStarts! += 1;
      }
      stop() {}
    }
    class FakeAudioContext {
      currentTime = 0;
      destination = {};
      createOscillator() {
        return new FakeOscillator();
      }
      createGain() {
        return {
          gain: {
            setValueAtTime() {},
            exponentialRampToValueAtTime() {},
          },
          connect() {},
        };
      }
      close() {
        return Promise.resolve();
      }
    }
    w.AudioContext = FakeAudioContext;
    delete w.webkitAudioContext;
  });
  // Fake clock installed at the real system time, then ticked past zero —
  // no 25-minute real wait (005.3 unit brief).
  await page.clock.install();
  await seedFixtures(page);
  await page.goto("/prototype");

  await selectNode(page, "Design review");
  await startFocus(page, "countdown");

  const bar = page.getByTestId("timer-bar");
  await expect(page.getByTestId("timer-bar-figure")).toHaveText(/^2[45]:[0-5]\d$/);

  await page.clock.runFor(25 * 60 * 1000 + 5000);
  await expect(bar).toHaveClass(/timer-bar-overtime/);
  await expect(page.getByTestId("timer-bar-figure")).toContainText("超时");
  // Exactly one beep on the false → true zero-crossing.
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __beepStarts: number }).__beepStarts))
    .toBe(1);

  // Overtime keeps counting up (range assertion: ~1s of real margin around
  // the fake-clock landing point).
  await page.clock.runFor(3000);
  await expect(page.getByTestId("timer-bar-figure")).toHaveText(/超时 00:0[7-9]/);

  // A restored already-overtime session must NOT beep: backdate the session
  // past its planned 25 minutes in canonical storage, reload, and the
  // ref-guard keeps the per-load counter at 0.
  await backdateStartedAt(26 * 60);
  await page.reload();
  await expect(bar).toHaveClass(/timer-bar-overtime/);
  await expect(page.getByTestId("timer-bar-figure")).toContainText("超时");
  expect(
    await page.evaluate(() => (window as unknown as { __beepStarts: number }).__beepStarts),
  ).toBe(0);

  // Stopping an overtime session is a normal stop (beep path did not crash).
  await bar.getByRole("button", { name: "停止" }).click();
  await expect(bar).toHaveCount(0);
});

test("005.3 pomodoro derives 25/5 cycles within the block and goes overtime at its end", async ({
  page,
}) => {
  // The final runFor fires ~4200 1s interval ticks (each a React render) —
  // well past the default 30s budget. 240s gives ~4× the typical local
  // runtime so CI slowness cannot flake the wall-clock budget (006.4a).
  test.setTimeout(240_000);
  await page.clock.install();
  await seedFixtures(page);
  // Give the time_block fixture a 100-minute block (09:00–10:40).
  const patch = await page.request.put("/api/items/n4", {
    data: { startsAt: "09:00", endsAt: "10:40" },
  });
  expect(patch.ok()).toBeTruthy();
  await page.goto("/prototype");

  await selectNode(page, "Focus block");
  await startFocus(page, "pomodoro");

  const bar = page.getByTestId("timer-bar");
  const figure = page.getByTestId("timer-bar-figure");
  await expect(bar).toContainText("第 1 个番茄");
  await expect(bar).not.toContainText("休息");
  await expect(figure).toHaveText(/^2[45]:[0-5]\d$/);

  // 25:01 elapsed → first 5-minute break phase (cycle 1, 第 1 个番茄 done → 第 2 个番茄? No:
  // cycle index = floor(elapsed / 30min) + 1; at 25:01 we are in the break of cycle 1).
  await page.clock.runFor(25 * 60 * 1000 + 1000);
  await expect(bar).toContainText("第 1 个番茄");
  await expect(bar).toContainText("休息");
  await expect(bar).toHaveClass(/timer-bar-break/);
  await expect(figure).toHaveText(/^04:5\d$/);

  // 30:01 elapsed → second focus phase (第 2 个番茄).
  await page.clock.runFor(5 * 60 * 1000);
  await expect(bar).toContainText("第 2 个番茄");
  await expect(bar).not.toContainText("休息");

  // The block's end (100 min) is the session's soft end: overtime past it.
  await page.clock.runFor((100 * 60 - 30 * 60 - 1) * 1000 + 2000);
  await expect(bar).toHaveClass(/timer-bar-overtime/);
  await expect(figure).toContainText("超时");
});

test("005.UAT R1-1 countdown: progress bar grows with elapsed and clamps full in overtime", async ({
  page,
}) => {
  await page.clock.install();
  await seedFixtures(page);
  await page.goto("/prototype");

  // Date-level item: planned duration 25 minutes.
  await selectNode(page, "Design review");
  await startFocus(page, "countdown");

  const progress = page.getByTestId("timer-bar").locator(".timer-bar-progress");
  await expect(progress).toHaveCount(1);

  await page.clock.runFor(60_000);
  const w1 = await progressWidthPct(page); // ~60/1500 = 4%
  expect(w1).toBeGreaterThan(0);

  await page.clock.runFor(60_000);
  const w2 = await progressWidthPct(page);
  expect(w2).toBeGreaterThan(w1);

  // Past the 25-minute plan: overtime keeps the bar clamped at 100%.
  await page.clock.runFor(25 * 60 * 1000);
  await expect(page.getByTestId("timer-bar")).toHaveClass(/timer-bar-overtime/);
  expect(await progressWidthPct(page)).toBe(100);
});

test("005.UAT R1-1 pomodoro: progress bar resets at the focus/rest phase boundary", async ({
  page,
}) => {
  // Same fake-clock tick storm as the 005.3 pomodoro test (006.4a: 2× the
  // former budget so CI slowness cannot flake it).
  test.setTimeout(240_000);
  await page.clock.install();
  await seedFixtures(page);
  // 100-minute block (09:00–10:40), same as the 005.3 pomodoro test.
  const patch = await page.request.put("/api/items/n4", {
    data: { startsAt: "09:00", endsAt: "10:40" },
  });
  expect(patch.ok()).toBeTruthy();
  await page.goto("/prototype");

  await selectNode(page, "Focus block");
  await startFocus(page, "pomodoro");

  const progress = page.getByTestId("timer-bar").locator(".timer-bar-progress");
  await expect(progress).toHaveCount(1);

  // 20 min into the 25-min focus phase → ~80% full.
  await page.clock.runFor(20 * 60 * 1000);
  const wFocus = await progressWidthPct(page);
  expect(wFocus).toBeGreaterThan(70);

  // Cross the 25-min boundary into the 5-min rest: the bar starts over.
  await page.clock.runFor(6 * 60 * 1000);
  await expect(page.getByTestId("timer-bar")).toHaveClass(/timer-bar-break/);
  const wBreak = await progressWidthPct(page); // ~1/5 of the rest phase
  expect(wBreak).toBeLessThan(wFocus);
  expect(wBreak).toBeLessThan(30);
});

test("005.UAT R1-1 countup: no progress bar element (no total exists)", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await selectNode(page, "Design review");
  await startFocus(page, "countup");

  await expect(page.getByTestId("timer-bar").locator(".timer-bar-progress")).toHaveCount(0);
});

test("005.UAT R1-2 countdown starting mid-block counts only the remaining part", async ({
  page,
}) => {
  // Real wall clock (the server stamps startedAt with the real clock — a fake
  // clock would skew elapsed). Block: now−30min → now+30min local.
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  // The block's end clamps at 23:59; near-midnight runs leave no room to
  // start (same conditional-skip precedent as the ended-block test below).
  test.skip(nowMin >= 23 * 60 + 45, "too close to local midnight for a mid-block countdown");
  const start = Math.max(0, nowMin - 30);
  const end = Math.min(23 * 60 + 59, nowMin + 30);
  await seedFixtures(page);
  const res = await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "半过时间块",
      kind: "time_block",
      plainDate: PINNED_TODAY,
      startsAt: hhmm(start),
      endsAt: hhmm(end),
    },
  });
  expect(res.ok()).toBeTruthy();
  await page.goto("/prototype");

  await selectNode(page, "半过时间块");
  await startFocus(page, "countdown");

  const text = await page.getByTestId("timer-bar-figure").textContent();
  const shown = parseClockSeconds(text!);
  const expectedRemaining = (end - nowMin) * 60;
  // ≈ endsAt − now (a minute boundary may pass between helper math and render).
  expect(Math.abs(shown - expectedRemaining)).toBeLessThanOrEqual(90);
  // Crucially NOT the full block length.
  expect(shown).toBeLessThan((end - start) * 60 - 60);
});

test("005.UAT R1-2 an ended block cannot start countdown/pomodoro; countup still works", async ({
  page,
}) => {
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  // Need a block that already ended today; near-midnight runs can't have one.
  test.skip(nowMin < 45, "too close to local midnight for an ended block");
  const end = nowMin - 30;
  const start = Math.max(0, end - 60);
  await seedFixtures(page);
  const res = await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "已结束时间块",
      kind: "time_block",
      plainDate: PINNED_TODAY,
      startsAt: hhmm(start),
      endsAt: hhmm(end),
    },
  });
  expect(res.ok()).toBeTruthy();
  await page.goto("/prototype");

  await selectNode(page, "已结束时间块");
  const inspector = page.getByRole("complementary", { name: "检查器" });
  const startButton = inspector.getByRole("button", { name: "开始", exact: true });

  // Default mode is countdown: 开始 disabled with a visible hint.
  await expect(startButton).toBeDisabled();
  await expect(inspector.getByText("已过结束时间，无法计时")).toBeVisible();

  await inspector.getByLabel("专注模式").selectOption("pomodoro");
  await expect(startButton).toBeDisabled();
  await expect(inspector.getByText("已过结束时间，无法计时")).toBeVisible();

  // Countup has no planned end: stays startable.
  await inspector.getByLabel("专注模式").selectOption("countup");
  await expect(startButton).toBeEnabled();
  await expect(inspector.getByText("已过结束时间，无法计时")).toHaveCount(0);
  await startButton.click();
  await expect(page.getByTestId("timer-bar")).toBeVisible();
});
