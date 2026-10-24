import { expect, test, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// The harness pins SCHEDULE_WORKBENCH_TODAY=2026-07-22 (playwright.config.ts
// webServer env); the fixtures never use dates before it, so these yesterday
// dates collide with nothing.
const TODAY = "2026-07-22";
const YESTERDAY = "2026-07-21";
const TWO_DAYS_AGO = "2026-07-20";
const TOMORROW = "2026-07-23";

/**
 * VH.1 (repair round 2): the OBSERVATION WINDOW — the horizon over which
 * "the outside click wrote nothing" is probed.
 *
 * The window bounds the PROBE, not the proposition. Inside it two
 * INDEPENDENT signals decide the claim: the mutating-request log (a closed
 * record of the write channel — a request is logged when it is ISSUED, not
 * when the state it changes settles) and the full field-set comparison (which
 * carries the `version`/`updatedAt` pair that EVERY write bumps). A write
 * that lands late INSIDE the window is caught by both; the window is not
 * what makes the negative proposition true.
 *
 * 2000 ms is five times the 400 ms persistence delay the adversarial
 * counterexample used, so that counterexample is covered with margin. A write
 * scheduled BEYOND the window is outside this pin's horizon and is not
 * claimed: the honest statement is "no write happened inside a 2000 ms
 * window", never "no write ever happens".
 */
const OBSERVATION_WINDOW_MS = 2000;

async function apiCreateNode(
  page: Page,
  input: {
    title: string;
    kind: string;
    plainDate?: string;
    endsDate?: string;
    status?: string;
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

/**
 * VH.1 (repair round 2): the canonical item as `/api/state` returns it — the
 * WHOLE model, not the date/time/status slice the old comparison carried.
 * `packages/core/src/domain/item.ts` is the schema; every field it carries
 * is listed here, so the fingerprint below can cover all of it.
 */
interface StateItem {
  id: string;
  title: string;
  status: string;
  kind?: string;
  projectId?: string | null;
  stageId?: string;
  plainDate?: string;
  endsDate?: string;
  startsAt?: string;
  endsAt?: string;
  actualMinutes?: number;
  estimatedMinutes?: number;
  schemaVersion?: number;
  version?: number;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * VH.1: EVERY item in the workspace, read in one call — the bulk read a
 * structural "nothing changed" assertion needs. `stateItem` finds ONE item by
 * title; the rollover pin's promise ("changes no item") is about the whole
 * set, so the pin compares every item, not only the one the dialog can list.
 */
async function stateItems(page: Page): Promise<StateItem[]> {
  const res = await page.request.get("/api/state");
  expect(res.ok()).toBe(true);
  const state = (await res.json()) as { items: StateItem[] };
  return state.items;
}

async function stateItem(page: Page, title: string): Promise<StateItem | undefined> {
  const items = await stateItems(page);
  return items.find((item) => item.title === title);
}

/**
 * VH.1 (repair round 2): an item's FULL write-sensitive field set.
 *
 * The old comparison carried id/title/status/plainDate/endsDate/startsAt/
 * endsAt, so a write that touched only `estimatedMinutes` was INVISIBLE — yet
 * EVERY write bumps `version` and `updatedAt`
 * (`packages/core/src/application/schedule-service.ts:56-58`). Those two
 * fields are what turn "no item was written" from a hope into an ASSERTED
 * proposition; the rest of the model is carried so the claim covers every
 * field of an item instead of a chosen slice of them.
 */
interface ItemFields {
  id: string;
  title: string;
  status: string;
  kind?: string;
  projectId?: string | null;
  stageId?: string;
  plainDate?: string;
  endsDate?: string;
  startsAt?: string;
  endsAt?: string;
  actualMinutes?: number;
  estimatedMinutes?: number;
  schemaVersion?: number;
  version?: number;
  createdAt?: string;
  updatedAt?: string;
}

function itemFingerprint(item: StateItem): ItemFields {
  return {
    id: item.id,
    title: item.title,
    status: item.status,
    kind: item.kind,
    projectId: item.projectId,
    stageId: item.stageId,
    plainDate: item.plainDate,
    endsDate: item.endsDate,
    startsAt: item.startsAt,
    endsAt: item.endsAt,
    actualMinutes: item.actualMinutes,
    estimatedMinutes: item.estimatedMinutes,
    schemaVersion: item.schemaVersion,
    version: item.version,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

/**
 * VH.1: the workspace's items, fingerprinted and ordered by id.
 *
 * The coverage guard is the point: the fingerprint must carry EVERY field the
 * canonical item carries. If the item model grows a field, this pin fails
 * until the fingerprint covers it — otherwise a write to that field would be
 * invisible again and "no item was written" would stop being asserted.
 *
 * The guard asks for an OWN property of the fingerprint, NOT `key in
 * fingerprint`: `in` walks the PROTOTYPE chain, so every `Object.prototype`
 * name (`toString`, `constructor`, `valueOf`, `hasOwnProperty`,
 * `toLocaleString`, `__proto__`) reads as "covered" even when the fingerprint
 * carries no such field — a canonical item carrying a field named after one
 * of them would slip past this guard and the pin would stay GREEN.
 */
async function workspaceSnapshot(page: Page): Promise<ItemFields[]> {
  const items = (await stateItems(page)).map((item) => {
    const fingerprint = itemFingerprint(item);
    const uncovered = Object.keys(item).filter((key) => !Object.hasOwn(fingerprint, key));
    expect(uncovered).toEqual([]);
    return fingerprint;
  });
  return items.sort((a, b) => a.id.localeCompare(b.id));
}

/**
 * VH.1 (repair round 2): every MUTATING request the page issues, recorded as
 * it is issued.
 *
 * The log is a closed record of the write channel inside the observation
 * window: a request is appended when it is ISSUED, not when the state it
 * changes settles — so a write that lands late inside the window cannot hide
 * behind a read that happened before it. It also sees what the state
 * comparison cannot: a REFUSED write leaves no state trace at all.
 */
function recordMutatingRequests(page: Page): string[] {
  const writes: string[] = [];
  page.on("request", (request) => {
    const method = request.method().toUpperCase();
    if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;
    writes.push(`${method} ${new URL(request.url()).pathname}`);
  });
  return writes;
}

/**
 * VH.1 (repair round 2): assert that NO item in the workspace changed, across
 * the whole observation window.
 *
 * The comparison is REPEATED across the window instead of being read once: a
 * write that settles late inside the window is caught by the first read that
 * follows it, not only by the request log. The fingerprint carries `version`
 * and `updatedAt`, so a write that changed nothing else is still a
 * difference. The window bounds the probe; the fingerprint and the request
 * log are what make the negative proposition true inside it.
 */
async function expectWorkspaceUnchanged(
  page: Page,
  snapshot: ItemFields[],
  windowMs: number,
): Promise<void> {
  const deadline = Date.now() + windowMs;
  do {
    expect(await workspaceSnapshot(page)).toEqual(snapshot);
    await page.waitForTimeout(150);
  } while (Date.now() < deadline);
}

function dialog(page: Page) {
  return page.getByRole("dialog", { name: "过期事项处理" });
}

function row(page: Page, title: string) {
  return dialog(page).locator(".rollover-row").filter({ hasText: title });
}

test("005.5 rollover: yesterday's unfinished item is listed in the on-open dialog", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "昨日任务", kind: "task", plainDate: YESTERDAY });
  await page.goto("/prototype");

  const dlg = dialog(page);
  await expect(dlg).toBeVisible();
  const r = row(page, "昨日任务");
  await expect(r).toBeVisible();
  await expect(r).toContainText("7月21日");
  await expect(r).toContainText("Alpha");
  await expect(r.getByRole("button", { name: "改期今天" })).toBeVisible();
  await expect(r.getByRole("button", { name: "改期明天" })).toBeVisible();
  await expect(r.getByRole("button", { name: "标记完成" })).toBeVisible();
  await expect(r.getByRole("button", { name: "收回收件箱" })).toBeVisible();
  // Today-dated fixture items are not overdue and never appear.
  await expect(dlg.getByText("Design review")).toHaveCount(0);
});

test("005.5 rollover: 改期今天 lands the item today (times kept), persists, undoable", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, {
    title: "改期块",
    kind: "time_block",
    plainDate: YESTERDAY,
    startsAt: "09:00",
    endsAt: "10:30",
  });
  await page.goto("/prototype");

  await row(page, "改期块").getByRole("button", { name: "改期今天" }).click();
  // The only row disposed → the dialog closes.
  await expect(dialog(page)).toHaveCount(0);
  await expect
    .poll(async () => (await stateItem(page, "改期块"))?.plainDate)
    .toBe(TODAY);
  // Timed blocks keep their wall-clock times.
  const moved = await stateItem(page, "改期块");
  expect(moved?.startsAt).toBe("09:00");
  expect(moved?.endsAt).toBe("10:30");

  // Undoable through the existing stack: Ctrl+Z moves it back to yesterday.
  await page.keyboard.press("Control+z");
  await expect
    .poll(async () => (await stateItem(page, "改期块"))?.plainDate)
    .toBe(YESTERDAY);

  // Reload re-detects (still overdue); re-apply, then it survives a reload.
  await page.reload();
  await row(page, "改期块").getByRole("button", { name: "改期今天" }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect
    .poll(async () => (await stateItem(page, "改期块"))?.plainDate)
    .toBe(TODAY);
  await page.reload();
  await expect(dialog(page)).toHaveCount(0);
  expect((await stateItem(page, "改期块"))?.plainDate).toBe(TODAY);
});

test("005.5 rollover: 改期明天 lands the item on the next day, persists, undoable", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "明天任务", kind: "task", plainDate: YESTERDAY });
  await page.goto("/prototype");

  await row(page, "明天任务").getByRole("button", { name: "改期明天" }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect
    .poll(async () => (await stateItem(page, "明天任务"))?.plainDate)
    .toBe(TOMORROW);

  // Undoable through the existing stack: Ctrl+Z moves it back to yesterday.
  await page.keyboard.press("Control+z");
  await expect
    .poll(async () => (await stateItem(page, "明天任务"))?.plainDate)
    .toBe(YESTERDAY);

  // Reload re-detects (still overdue); re-apply, then it survives a reload.
  await page.reload();
  await row(page, "明天任务").getByRole("button", { name: "改期明天" }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect
    .poll(async () => (await stateItem(page, "明天任务"))?.plainDate)
    .toBe(TOMORROW);
  await page.reload();
  await expect(dialog(page)).toHaveCount(0);
  expect((await stateItem(page, "明天任务"))?.plainDate).toBe(TOMORROW);
});

test("005.5 rollover: 标记完成 marks done, persists, undoable", async ({ page }) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "完成里程碑", kind: "milestone", plainDate: YESTERDAY });
  await page.goto("/prototype");

  await row(page, "完成里程碑").getByRole("button", { name: "标记完成" }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect
    .poll(async () => (await stateItem(page, "完成里程碑"))?.status)
    .toBe("done");

  // Undoable: Ctrl+Z restores the previous status.
  await page.keyboard.press("Control+z");
  await expect
    .poll(async () => (await stateItem(page, "完成里程碑"))?.status)
    .toBe("planned");

  // Reload re-detects; re-apply, then done survives a reload (done items
  // never qualify, so the dialog stays closed).
  await page.reload();
  await row(page, "完成里程碑").getByRole("button", { name: "标记完成" }).click();
  await expect
    .poll(async () => (await stateItem(page, "完成里程碑"))?.status)
    .toBe("done");
  await page.reload();
  await expect(dialog(page)).toHaveCount(0);
  expect((await stateItem(page, "完成里程碑"))?.status).toBe("done");
});

test("005.5 rollover: 收回收件箱 clears date and times, persists, undoable", async ({ page }) => {
  await seedFixtures(page);
  await apiCreateNode(page, {
    title: "收回块",
    kind: "time_block",
    plainDate: YESTERDAY,
    startsAt: "14:00",
    endsAt: "15:00",
  });
  await page.goto("/prototype");

  await row(page, "收回块").getByRole("button", { name: "收回收件箱" }).click();
  await expect(dialog(page)).toHaveCount(0);
  // no-date ⇒ no-times invariant: both cleared canonically.
  await expect
    .poll(async () => (await stateItem(page, "收回块"))?.plainDate)
    .toBeUndefined();
  const cleared = await stateItem(page, "收回块");
  expect(cleared?.startsAt).toBeUndefined();
  expect(cleared?.endsAt).toBeUndefined();
  // It lands in the inbox rail.
  const rail = page.getByRole("complementary", { name: /收件箱/ });
  await expect(rail.getByText("收件箱 (1)")).toBeVisible();
  await expect(rail.getByTestId("schedule-node").filter({ hasText: "收回块" })).toBeVisible();

  // Undoable: Ctrl+Z restores the date and the time range.
  await page.keyboard.press("Control+z");
  await expect
    .poll(async () => (await stateItem(page, "收回块"))?.plainDate)
    .toBe(YESTERDAY);
  const restored = await stateItem(page, "收回块");
  expect(restored?.startsAt).toBe("14:00");
  expect(restored?.endsAt).toBe("15:00");

  // Reload re-detects; re-apply, then the inbox state survives a reload.
  await page.reload();
  await row(page, "收回块").getByRole("button", { name: "收回收件箱" }).click();
  await expect
    .poll(async () => (await stateItem(page, "收回块"))?.plainDate)
    .toBeUndefined();
  await page.reload();
  await expect(dialog(page)).toHaveCount(0);
  await expect(
    page
      .getByRole("complementary", { name: /收件箱/ })
      .getByTestId("schedule-node")
      .filter({ hasText: "收回块" }),
  ).toBeVisible();
});

test("005.5 rollover: 暂不处理 (button and Escape) dismisses until the next open", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "暂缓任务", kind: "task", plainDate: YESTERDAY });
  await page.goto("/prototype");

  // Escape = 暂不处理.
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  // Nothing was disposed.
  expect((await stateItem(page, "暂缓任务"))?.plainDate).toBe(YESTERDAY);
  expect((await stateItem(page, "暂缓任务"))?.status).toBe("planned");

  // In-memory only: the dialog reappears on reload while still overdue.
  await page.reload();
  await expect(dialog(page)).toBeVisible();
  await dialog(page).getByRole("button", { name: "暂不处理" }).click();
  await expect(dialog(page)).toHaveCount(0);
  await page.reload();
  await expect(dialog(page)).toBeVisible();
});

test("005.5 rollover: multiple overdue items dispose independently", async ({ page }) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "多头任务甲", kind: "task", plainDate: TWO_DAYS_AGO });
  await apiCreateNode(page, { title: "多头任务乙", kind: "milestone", plainDate: YESTERDAY });
  await page.goto("/prototype");

  const dlg = dialog(page);
  await expect(dlg).toBeVisible();
  await expect(row(page, "多头任务甲")).toBeVisible();
  await expect(row(page, "多头任务乙")).toBeVisible();

  // Disposing one row leaves the other untouched and the dialog open.
  await row(page, "多头任务甲").getByRole("button", { name: "改期今天" }).click();
  await expect(row(page, "多头任务甲")).toHaveCount(0);
  await expect(dlg).toBeVisible();
  await expect(row(page, "多头任务乙")).toBeVisible();
  await expect
    .poll(async () => (await stateItem(page, "多头任务甲"))?.plainDate)
    .toBe(TODAY);
  expect((await stateItem(page, "多头任务乙"))?.plainDate).toBe(YESTERDAY);

  await row(page, "多头任务乙").getByRole("button", { name: "标记完成" }).click();
  await expect(dlg).toHaveCount(0);
  await expect
    .poll(async () => (await stateItem(page, "多头任务乙"))?.status)
    .toBe("done");
});

test("005.5 rollover: done-status and inbox items never appear", async ({ page }) => {
  await seedFixtures(page);
  await apiCreateNode(page, {
    title: "已完成昨日",
    kind: "task",
    plainDate: YESTERDAY,
    status: "done",
  });
  await apiCreateNode(page, { title: "收件箱任务", kind: "task" });
  await page.goto("/prototype");

  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();
  await expect(dialog(page)).toHaveCount(0);
});

test("005.5 rollover: no overdue items → no dialog", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();
  await expect(dialog(page)).toHaveCount(0);
});

test("005.7 rollover: opening the dialog moves focus to 暂不处理 inside it", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "焦点任务", kind: "task", plainDate: YESTERDAY });
  await page.goto("/prototype");

  const dlg = dialog(page);
  await expect(dlg).toBeVisible();
  // Initial focus lands on the non-destructive default, inside the dialog.
  await expect(dlg.getByRole("button", { name: "暂不处理" })).toBeFocused();
  const activeInside = await page.evaluate(
    () => document.activeElement?.closest('[role="dialog"]') !== null,
  );
  expect(activeInside).toBe(true);

  // On close, focus returns to whatever had it before (a fresh page ⇒ body).
  await page.keyboard.press("Escape");
  await expect(dlg).toHaveCount(0);
  const activeTag = await page.evaluate(() => document.activeElement?.tagName);
  expect(activeTag).toBe("BODY");
});

test("005.7 rollover: a failed write keeps the row in the dialog", async ({ page }) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "失败任务", kind: "task", plainDate: YESTERDAY });
  await page.goto("/prototype");
  await expect(dialog(page)).toBeVisible();

  // Every PUT /api/items/* is held at the route gate until released, then
  // fails with 500. Holding the response makes the client's optimistic state
  // observable and the post-failure revert deterministic — the 006.4a fix for
  // the old 150ms settle wait, which could assert before the failed write
  // was processed (and miss a regression that removed the row).
  let putArrived: (() => void) | null = null;
  let arrivedAtGate = new Promise<void>((resolve) => (putArrived = resolve));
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

  // Optimistic view while the failed PUT is held: date dispositions show the
  // new date in the row meta; 收回收件箱 drops the row (undated ⇒ unlisted).
  const cases = [
    { action: "改期今天", optimisticMeta: "7月22日" },
    { action: "改期明天", optimisticMeta: "7月23日" },
    { action: "收回收件箱", optimisticMeta: null },
  ] as const;
  for (const { action, optimisticMeta } of cases) {
    const failedPut = page.waitForResponse(
      (res) =>
        res.request().method() === "PUT" &&
        res.url().includes("/api/items/") &&
        res.status() === 500,
    );
    const r = row(page, "失败任务");
    await r.getByRole("button", { name: action }).click();
    await arrivedAtGate;
    // The optimistic local change is applied while the PUT is held.
    if (optimisticMeta === null) {
      await expect(r).toHaveCount(0);
    } else {
      await expect(r.locator(".rollover-row-meta")).toContainText(optimisticMeta);
    }
    // Releasing the failure is the only way back: the revert re-listing the
    // row with its original date proves the client processed the failed write.
    releasePut!();
    await failedPut;
    await expect(r).toBeVisible();
    if (optimisticMeta !== null) {
      await expect(r.locator(".rollover-row-meta")).toContainText("7月21日");
    }
    await expect(dialog(page)).toBeVisible();
    // Canonical state unchanged.
    expect((await stateItem(page, "失败任务"))?.plainDate).toBe(YESTERDAY);
    // Re-arm the gate for the next disposition.
    arrivedAtGate = new Promise<void>((resolve) => (putArrived = resolve));
    releasePut = null;
  }
  await page.unroute("**/api/items/*");
});

test("005.UAT R1-3 rollover rows show a status glyph and a date · kind · project meta line", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, {
    title: "美化块",
    kind: "time_block",
    plainDate: YESTERDAY,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");

  const r = row(page, "美化块");
  await expect(r).toBeVisible();
  // Title stays prominent, prefixed with the shape-based status glyph.
  await expect(r.locator(".rollover-row-title")).toContainText("美化块");
  await expect(r.locator(".rollover-row-title")).toContainText("○");
  // Secondary meta line: original date · kind · project.
  const meta = r.locator(".rollover-row-meta");
  await expect(meta).toContainText("7月21日");
  await expect(meta).toContainText("时间块");
  await expect(meta).toContainText("Alpha");
});

/**
 * The disposition seam is optimistic: register BEFORE the click and await
 * before any canonical /api/state read (the 006.4a waitForItemPut lesson).
 */
function waitForItemPut(page: Page, itemId: string) {
  return page.waitForResponse(
    (res) =>
      res.request().method() === "PUT" &&
      res.url().includes(`/api/items/${itemId}`) &&
      res.ok(),
  );
}

/**
 * The item's PUT response, whatever its status. `waitForItemPut` only
 * resolves on an ACCEPTED write, so a rejected one would time the test out
 * instead of failing an assertion — and "the write was rejected" is itself
 * the evidence a mutation must produce. The caller asserts the status.
 */
function itemPutResponse(page: Page, itemId: string) {
  return page.waitForResponse(
    (res) => res.request().method() === "PUT" && res.url().includes(`/api/items/${itemId}`),
  );
}

test("007.4 rollover: a span is overdue only when its end (endsDate ?? date) is before today", async ({
  page,
}) => {
  await seedFixtures(page);
  // Ended yesterday → overdue.
  await apiCreateNode(page, {
    title: "跨天已结束",
    kind: "task",
    plainDate: TWO_DAYS_AGO,
    endsDate: YESTERDAY,
  });
  // Started yesterday but still covers today → NOT overdue.
  await apiCreateNode(page, {
    title: "跨天含今日",
    kind: "task",
    plainDate: YESTERDAY,
    endsDate: TODAY,
  });
  // End in the future → NOT overdue.
  await apiCreateNode(page, {
    title: "跨天到未来",
    kind: "task",
    plainDate: YESTERDAY,
    endsDate: TOMORROW,
  });
  await page.goto("/prototype");

  const dlg = dialog(page);
  await expect(dlg).toBeVisible();
  await expect(row(page, "跨天已结束")).toBeVisible();
  await expect(dlg.getByText("跨天含今日")).toHaveCount(0);
  await expect(dlg.getByText("跨天到未来")).toHaveCount(0);
});

test("007.4 rollover: 改期今天 on a span shifts date and endsDate together, preserving length (undoable)", async ({
  page,
}) => {
  await seedFixtures(page);
  // Two-day span 07-20 → 07-21.
  const id = await apiCreateNode(page, {
    title: "跨度改期",
    kind: "task",
    plainDate: TWO_DAYS_AGO,
    endsDate: YESTERDAY,
  });
  await page.goto("/prototype");

  const put = waitForItemPut(page, id);
  await row(page, "跨度改期").getByRole("button", { name: "改期今天" }).click();
  await put;
  await expect(dialog(page)).toHaveCount(0);
  // Both dates shift by +2: the span length is preserved canonically.
  const moved = await stateItem(page, "跨度改期");
  expect(moved?.plainDate).toBe(TODAY);
  expect(moved?.endsDate).toBe(TOMORROW);

  // Undoable through the existing node-schedule seam: both dates restored.
  await page.keyboard.press("Control+z");
  await expect
    .poll(async () => (await stateItem(page, "跨度改期"))?.plainDate)
    .toBe(TWO_DAYS_AGO);
  expect((await stateItem(page, "跨度改期"))?.endsDate).toBe(YESTERDAY);
});

/**
 * Whole-day difference between two ISO plain dates — the SPEC's own math, so
 * the assertions below do not recompute the expected value the way the code
 * does. The literals stay the primary evidence; this only expresses the
 * structural claim ("the length is unchanged", "both ends moved together").
 */
function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

test("007.4 rollover: 收回收件箱 on a span bundles endsDate: null (no 400), clears both dates", async ({
  page,
}) => {
  await seedFixtures(page);
  const id = await apiCreateNode(page, {
    title: "跨度收回",
    kind: "task",
    plainDate: TWO_DAYS_AGO,
    endsDate: YESTERDAY,
  });
  await page.goto("/prototype");

  // res.ok() pin: without the bundled endsDate: null the API 400s (endsDate
  // requires plainDate) and this wait times out.
  const put = waitForItemPut(page, id);
  await row(page, "跨度收回").getByRole("button", { name: "收回收件箱" }).click();
  await put;
  await expect(dialog(page)).toHaveCount(0);
  const cleared = await stateItem(page, "跨度收回");
  expect(cleared?.plainDate).toBeUndefined();
  expect(cleared?.endsDate).toBeUndefined();
});

/**
 * VH.1: the truth layer's "An outside click does not dismiss the dialog"
 * (`openspec/specs/rollover/spec.md`). The overlay carries no click handler and
 * no document-level outside-click listener exists, so an outside click changes
 * nothing — nothing pinned it before. The pin's own name claims "changes no
 * item", so the assertion enumerates EVERY item in the workspace, not only
 * the one the dialog can list.
 */
test("VH.1 rollover: an outside click does not dismiss the dialog and changes no item", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "外点任务", kind: "task", plainDate: YESTERDAY });
  await page.goto("/prototype");

  const dlg = dialog(page);
  await expect(dlg).toBeVisible();

  // BEFORE the click: EVERY item in the workspace, with the date/time/status
  // fields a disposition may change. The dialog lists only the OVERDUE items
  // — the seed fixtures are all dated on or after today — so the workspace
  // holds items the dialog never shows. The pin's promise ("changes no item")
  // is about all of them, not about the listed row alone.
  const before = await workspaceSnapshot(page);
  const listedRows = await dlg.locator(".rollover-row").count();
  expect(before.length).toBeGreaterThan(listedRows);

  // The mutating-request log is armed BEFORE the click, so it covers the
  // click itself and the whole observation window.
  const writes = recordMutatingRequests(page);

  // The overlay is the full-viewport layer UNDER the dialog; its top-left
  // corner is outside the dialog's 460px box, so the click lands on the
  // overlay itself and not on the dialog.
  const overlay = page.locator(".rollover-overlay");
  await expect(overlay).toBeVisible();
  await overlay.click({ position: { x: 8, y: 8 } });

  // The dialog stays open, with its row…
  await expect(dlg).toBeVisible();
  await expect(row(page, "外点任务")).toBeVisible();
  // …and no item changed.
  const item = await stateItem(page, "外点任务");
  expect(item?.plainDate).toBe(YESTERDAY);
  expect(item?.endsDate).toBeUndefined();
  expect(item?.startsAt).toBeUndefined();
  expect(item?.endsAt).toBeUndefined();
  expect(item?.status).toBe("planned");
  // …and NO OTHER item changed either: every item in the workspace, not only
  // the one the dialog can list — compared field by field, `version` and
  // `updatedAt` included, and repeated across the whole observation window so
  // a write that settles late INSIDE the window is caught by the read that
  // follows it.
  await expectWorkspaceUnchanged(page, before, OBSERVATION_WINDOW_MS);
  // …and the outside click issued NO write at all. The state comparison
  // cannot see a write that was REFUSED — it leaves no trace — so the request
  // log is the second, independent signal: zero mutating requests.
  //
  // COUPLING — read this before touching the line below. This assertion is
  // tied to the PRODUCT's write behaviour, not only to the pin: it fails if
  // the page issues ANY mutating request inside the observation window, even
  // a harmless one (an automatic save, an analytics beacon, a POST from a
  // background prefetch). It is green today because the prototype page has no
  // background writer, the harness runs one worker and the e2e data root is
  // exclusive — so a future page that writes on its own will turn this pin
  // red for a BENIGN reason. Anyone loosening this assertion is stepping on
  // that coupling: narrow the log to the write channel the pin is about (or
  // split the benign writer out of the observation window) rather than
  // deleting the signal — a refused write leaves no state trace at all, so
  // this line is the only thing that can see it.
  expect(writes).toEqual([]);
});

/**
 * VH.1: the truth layer's "改期明天 moves the item to tomorrow … with a
 * spanning item's end moving with it" (`openspec/specs/rollover/spec.md`).
 * 007.4 pinned the "改期今天" branch and the "收回收件箱" branch — not this
 * one on a span.
 */
test("VH.1 rollover: 改期明天 on a span moves its start and end together (length in days unchanged, undoable)", async ({
  page,
}) => {
  await seedFixtures(page);
  // A one-day span: 07-20 → 07-21. Worked example: after 改期明天 it is
  // 07-23 → 07-24 — the start exactly one day after today, the end exactly one
  // day after the start, and the span's length in days unchanged.
  const id = await apiCreateNode(page, {
    title: "跨度改期明天",
    kind: "task",
    plainDate: TWO_DAYS_AGO,
    endsDate: YESTERDAY,
  });
  await page.goto("/prototype");

  const put = itemPutResponse(page, id);
  await row(page, "跨度改期明天").getByRole("button", { name: "改期明天" }).click();
  const response = await put;

  const moved = await stateItem(page, "跨度改期明天");
  // The end moved WITH the start — exactly one day after it. This is the claim
  // the 005.5 "改期明天 lands the item on the next day" pin does not make, so
  // it is asserted first: it is what distinguishes a span from a single-day
  // item here.
  expect(moved?.endsDate).toBe("2026-07-24");
  // The span's length in days is unchanged — one day before, one day after.
  expect(daysBetween(TWO_DAYS_AGO, YESTERDAY)).toBe(1);
  expect(daysBetween(moved!.plainDate!, moved!.endsDate!)).toBe(1);
  // The start itself landed exactly one day after today.
  expect(moved?.plainDate).toBe(TOMORROW);
  // Both endpoints moved by the SAME number of days.
  expect(daysBetween(TWO_DAYS_AGO, moved!.plainDate!)).toBe(
    daysBetween(YESTERDAY, moved!.endsDate!),
  );
  // The write was ACCEPTED: the span's end moves WITH its start, so the model
  // never sees an end before its start.
  expect(response.ok()).toBe(true);
  await expect(dialog(page)).toHaveCount(0);

  // Undoable through the existing node-schedule seam: both dates restored.
  await page.keyboard.press("Control+z");
  await expect
    .poll(async () => (await stateItem(page, "跨度改期明天"))?.plainDate)
    .toBe(TWO_DAYS_AGO);
  expect((await stateItem(page, "跨度改期明天"))?.endsDate).toBe(YESTERDAY);
});

/**
 * VH.1: the truth layer's "标记完成 finishes the item … its dates are
 * preserved — a finished item simply stops being listed"
 * (`openspec/specs/rollover/spec.md`). The 005.5 pin asserted the status only.
 */
test("VH.1 rollover: 标记完成 preserves the item's dates", async ({ page }) => {
  await seedFixtures(page);
  // A timed span — every date field it carries must survive the disposition.
  const id = await apiCreateNode(page, {
    title: "完成保日期",
    kind: "task",
    plainDate: TWO_DAYS_AGO,
    endsDate: YESTERDAY,
    startsAt: "09:00",
    endsAt: "18:00",
  });
  await page.goto("/prototype");

  const put = waitForItemPut(page, id);
  await row(page, "完成保日期").getByRole("button", { name: "标记完成" }).click();
  await put;
  await expect(dialog(page)).toHaveCount(0);

  const done = await stateItem(page, "完成保日期");
  // The status becomes done…
  expect(done?.status).toBe("done");
  // …and the dates are preserved: the start, the span's end and the time
  // range are all untouched.
  expect(done?.plainDate).toBe(TWO_DAYS_AGO);
  expect(done?.endsDate).toBe(YESTERDAY);
  expect(done?.startsAt).toBe("09:00");
  expect(done?.endsAt).toBe("18:00");
});
