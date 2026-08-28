import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

interface ActiveTimer {
  itemId: string;
  mode: string;
  startedAt: string;
  elapsedBeforePauseSeconds: number;
  paused: boolean;
}

test("005.2 timer api: start/pause/resume/stop happy path", async ({ page }) => {
  await seedFixtures(page);

  const start = await page.request.post("/api/timer/start", {
    data: { itemId: "n1", mode: "countup" },
  });
  expect(start.status()).toBe(200);
  const started = (await start.json()) as { activeTimer: ActiveTimer };
  expect(started.activeTimer.itemId).toBe("n1");
  expect(started.activeTimer.mode).toBe("countup");
  expect(started.activeTimer.paused).toBe(false);

  const pause = await page.request.post("/api/timer/pause");
  expect(pause.status()).toBe(200);
  const paused = (await pause.json()) as { activeTimer: ActiveTimer };
  expect(paused.activeTimer.paused).toBe(true);

  // Pausing an already-paused session is a conflict.
  const repause = await page.request.post("/api/timer/pause");
  expect(repause.status()).toBe(409);

  const resume = await page.request.post("/api/timer/resume");
  expect(resume.status()).toBe(200);
  const resumed = (await resume.json()) as { activeTimer: ActiveTimer };
  expect(resumed.activeTimer.paused).toBe(false);

  // Resuming a running session is a conflict.
  const reresume = await page.request.post("/api/timer/resume");
  expect(reresume.status()).toBe(409);

  const stop = await page.request.post("/api/timer/stop");
  expect(stop.status()).toBe(200);
  const stopped = (await stop.json()) as {
    activeTimer: ActiveTimer | null;
    item: { id: string; actualMinutes?: number };
  };
  expect(stopped.activeTimer).toBeNull();
  expect(stopped.item.id).toBe("n1");

  // /api/state reflects the cleared session.
  const state = await page.request.get("/api/state");
  const stateBody = (await state.json()) as { activeTimer: ActiveTimer | null };
  expect(stateBody.activeTimer).toBeNull();
});

test("005.2 timer api: /api/state carries an active session", async ({ page }) => {
  await seedFixtures(page);

  await page.request.post("/api/timer/start", {
    data: { itemId: "n4", mode: "pomodoro" },
  });

  const state = await page.request.get("/api/state");
  expect(state.ok()).toBeTruthy();
  const body = (await state.json()) as { activeTimer: ActiveTimer | null };
  expect(body.activeTimer?.itemId).toBe("n4");
  expect(body.activeTimer?.mode).toBe("pomodoro");
});

test("005.2 timer api: start on an unknown item returns 404", async ({ page }) => {
  await seedFixtures(page);

  const res = await page.request.post("/api/timer/start", {
    data: { itemId: "nope", mode: "countup" },
  });
  expect(res.status()).toBe(404);
});

test("005.2 timer api: start rejects an invalid mode or body with 400", async ({ page }) => {
  await seedFixtures(page);

  const badMode = await page.request.post("/api/timer/start", {
    data: { itemId: "n1", mode: "stopwatch" },
  });
  expect(badMode.status()).toBe(400);

  const missingItem = await page.request.post("/api/timer/start", {
    data: { mode: "countup" },
  });
  expect(missingItem.status()).toBe(400);
});

test("005.2 timer api: stop/pause/resume without a session return 409", async ({ page }) => {
  await seedFixtures(page);

  const stop = await page.request.post("/api/timer/stop");
  expect(stop.status()).toBe(409);
  const stopBody = (await stop.json()) as { error: string };
  expect(stopBody.error.length).toBeGreaterThan(0);
  expect(stopBody.error).not.toMatch(/\/Users\//);

  const pause = await page.request.post("/api/timer/pause");
  expect(pause.status()).toBe(409);

  const resume = await page.request.post("/api/timer/resume");
  expect(resume.status()).toBe(409);
});

test("005.2 workspace api: PATCH dailyCapacityMinutes persists and state reflects it", async ({
  page,
}) => {
  await seedFixtures(page);

  // Legacy workspace: unset before the patch.
  const before = await page.request.get("/api/state");
  const beforeBody = (await before.json()) as {
    workspace: { dailyCapacityMinutes?: number };
  };
  expect(beforeBody.workspace.dailyCapacityMinutes).toBeUndefined();

  const patch = await page.request.patch("/api/workspace", {
    data: { dailyCapacityMinutes: 360 },
  });
  expect(patch.status()).toBe(200);

  const after = await page.request.get("/api/state");
  const afterBody = (await after.json()) as {
    workspace: { dailyCapacityMinutes?: number };
  };
  expect(afterBody.workspace.dailyCapacityMinutes).toBe(360);

  // Invalid values are rejected.
  for (const bad of [0, -5, 1.5, "abc"]) {
    const res = await page.request.patch("/api/workspace", {
      data: { dailyCapacityMinutes: bad },
    });
    expect(res.status()).toBe(400);
  }
});
