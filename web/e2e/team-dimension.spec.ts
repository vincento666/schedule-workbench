import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// 012.1 — the team dimension, modelled but not enforced.
//
// The acceptance items that have a user-visible surface are pinned here:
// item 2 (an item without an `assigneeId` renders exactly as before in EVERY
// view), item 3 (the four default stages are seeded once and the seed is
// idempotent), item 4 (the turn-on is ONE explicit action, and a workspace
// that never turned it on is not written to at all) and item 5 (a dangling
// `assigneeId` is rejected and the write does not land).
//
// THE FROZEN CLOCK. The month grid, the timeline and the week agenda derive
// "today" from the BROWSER's clock, while the matrix's 28-day window is
// computed SERVER-side. The harness pins the server's today (2026-07-22), so
// the browser's clock is frozen to the SAME day here — otherwise the three
// client-driven surfaces would show a different month and a different week
// than the matrix, and the fixture item would not be visible in all the
// surfaces at once.
//
// Every pin that freezes the clock then ASSERTS that the server's answer
// agrees with it — `state.today` must be the frozen day — and it does so
// BEFORE the surface navigation, not after it. The navigation helpers click a
// tab and wait for the surface to become visible, so a drift between the two
// clocks would fail THERE, at a LOCATOR TIMEOUT: on a later server day the
// fixture is overdue, the rollover dialog blocks the view, and the item is
// simply not on screen. The house does not accept a locator timeout as
// evidence. With the assertion first, the drift fails at an ASSERTION — in
// every one of the six surface pins.
const FROZEN_TODAY = "2026-07-22";

/** The item every surface pin looks at — the fixture node of 2026-07-22. */
const ITEM_TITLE = "Design review";

interface WorkspaceSnapshot {
  /** The server's own "today" — the pin asserts it against the frozen clock. */
  today: string;
  workspace: {
    version: number;
    members?: { id: string; name: string; role: string; agent?: boolean }[];
  };
  stages: { id: string; title: string; colorToken: string }[];
  items: { id: string; title: string; assigneeId?: string; version: number }[];
}

async function snapshot(page: Page): Promise<WorkspaceSnapshot> {
  return (await (await page.request.get("/api/state")).json()) as WorkspaceSnapshot;
}

async function item(page: Page, id: string) {
  const state = await snapshot(page);
  const found = state.items.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`item not found: ${id}`);
  return found;
}

// ---------------------------------------------------------------------------
// The workspace-root file manifest — "opening a workspace that never turned
// the dimension on writes NOTHING" is a claim about the WRITE SCOPE, not
// about one field's presence, so it is measured as the whole tree.
// ---------------------------------------------------------------------------

function workspaceRoot(): string {
  const root = process.env.SCHEDULE_WORKBENCH_ROOT;
  if (!root) {
    throw new Error(
      "SCHEDULE_WORKBENCH_ROOT is unset — the e2e harness must isolate the data root",
    );
  }
  return root;
}

/** Every file under the workspace root, as `relative path + digest`. */
function manifest(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir).sort()) {
      const full = path.join(dir, entry);
      if (statSync(full).isDirectory()) {
        walk(full);
        continue;
      }
      const digest = createHash("md5").update(readFileSync(full)).digest("hex");
      out.push(`${path.relative(root, full)} ${digest}`);
    }
  };
  walk(root);
  return out;
}

// ---------------------------------------------------------------------------
// Surface navigation.
// ---------------------------------------------------------------------------

async function openSettings(page: Page) {
  await page.getByRole("button", { name: "设置", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "设置" });
  await expect(dialog).toBeVisible();
  return dialog;
}

async function gotoMatrix(page: Page): Promise<void> {
  await page.goto("/prototype");
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();
}

async function gotoCalendar(page: Page): Promise<void> {
  await page.goto("/prototype");
  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "日历" }).click();
  await expect(page.getByRole("region", { name: "月日历" })).toBeVisible();
}

async function gotoTable(page: Page): Promise<void> {
  await page.goto("/prototype");
  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "表格" }).click();
  await expect(page.getByRole("region", { name: "表格视图" })).toBeVisible();
}

async function gotoTimeline(page: Page): Promise<void> {
  await page.goto("/prototype");
  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "日历" }).click();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "时间线" }).click();
  await expect(page.getByRole("region", { name: "时间线视图" })).toBeVisible();
}

async function gotoAgenda(page: Page): Promise<void> {
  await page.goto("/prototype");
  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "日历" }).click();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  await expect(page.getByRole("region", { name: "周议程" })).toBeVisible();
}

// ---------------------------------------------------------------------------
// Item 4 — the turn-on is ONE explicit action on the EXISTING settings surface.
// ---------------------------------------------------------------------------

test("012.1 the settings surface turns the team dimension on in one pass", async ({ page }) => {
  await seedFixtures(page);
  await gotoMatrix(page);

  const dialog = await openSettings(page);

  // The control exists. On a tree without it this count is the FIRST
  // assertion to fail — an assertion failure, not a locator timeout.
  const enable = dialog.getByRole("button", { name: "开启团队维度" });
  expect(await enable.count()).toBe(1);

  // The name input is pre-filled with 我.
  const nameInput = dialog.getByLabel("成员名称");
  expect(await nameInput.count()).toBe(1);
  expect(await nameInput.inputValue()).toBe("我");

  // The human's own name is what lands.
  await nameInput.fill("张三");

  const before = await snapshot(page);
  const write = page.waitForResponse(
    (res) => res.url().includes("/api/workspace") && res.request().method() === "PATCH",
  );
  await enable.click();
  const response = await write;
  expect(response.ok()).toBe(true);

  const after = await snapshot(page);

  // Exactly ONE member, and it is the admin the human named.
  expect(after.workspace.members).toHaveLength(1);
  expect(after.workspace.members?.[0]?.name).toBe("张三");
  expect(after.workspace.members?.[0]?.role).toBe("admin");

  // The four default stages land as ordinary rows in the EXISTING stage array.
  expect(after.stages.map((stage) => stage.id)).toEqual(["todo", "doing", "review", "done"]);

  // ONE pass: the workspace version moves by exactly +1.
  expect(after.workspace.version).toBe(before.workspace.version + 1);

  // The control is disabled once the dimension is on.
  await expect(enable).toBeDisabled();
});

test("012.1 a workspace that never turned the team dimension on is not written to", async ({
  page,
}) => {
  await seedFixtures(page);
  await gotoMatrix(page);

  const root = workspaceRoot();
  const before = manifest(root);
  // Non-vacuity: the manifest really covers the workspace tree.
  expect(before.some((entry) => entry.startsWith("workspace.json "))).toBe(true);
  expect(before.length).toBeGreaterThan(3);

  // Open the workspace again — the whole app, every surface it loads.
  await page.reload();
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();

  const after = manifest(root);

  // NOTHING changed: no file added, no file removed, no byte rewritten.
  expect(after).toEqual(before);

  // And the dimension is still off.
  const state = await snapshot(page);
  expect(state.workspace.members).toBeUndefined();
});

// ---------------------------------------------------------------------------
// Item 3 — the four default stages are seeded once and the seed is idempotent.
// ---------------------------------------------------------------------------

test("012.1 the four default stages are seeded once and the seed is idempotent", async ({
  page,
}) => {
  await seedFixtures(page);
  await gotoMatrix(page);

  const turnedOn = await page.request.patch("/api/workspace", {
    data: { enableTeam: true, memberName: "我" },
  });
  expect(turnedOn.ok()).toBe(true);

  const seeded = await snapshot(page);
  expect(seeded.stages.map((stage) => stage.id)).toEqual(["todo", "doing", "review", "done"]);
  expect(seeded.stages.map((stage) => stage.title)).toEqual([
    "待办",
    "进行中",
    "待评审",
    "完成",
  ]);

  // A RENAMED default is not overwritten by a second turn-on.
  const renamed = await page.request.put("/api/stages/todo", { data: { title: "我的待办" } });
  expect(renamed.ok()).toBe(true);

  const beforeSecond = await snapshot(page);
  const second = await page.request.patch("/api/workspace", { data: { enableTeam: true } });
  expect(second.ok()).toBe(true);
  const afterSecond = await snapshot(page);

  expect(afterSecond.stages.map((stage) => stage.id)).toEqual(["todo", "doing", "review", "done"]);
  expect(afterSecond.stages.find((stage) => stage.id === "todo")?.title).toBe("我的待办");
  // The second turn-on is a NO-OP: no duplicate stage and no version bump.
  expect(afterSecond.workspace.version).toBe(beforeSecond.workspace.version);

  // A default DELETED while the dimension is on is not resurrected: the
  // turn-on is a no-op, so the seed never runs again.
  const deleted = await page.request.delete("/api/stages/todo");
  expect(deleted.ok()).toBe(true);
  const beforeThird = await snapshot(page);
  const third = await page.request.patch("/api/workspace", { data: { enableTeam: true } });
  expect(third.ok()).toBe(true);
  const afterThird = await snapshot(page);
  expect(afterThird.stages.map((stage) => stage.id)).toEqual(["doing", "review", "done"]);
  expect(afterThird.workspace.version).toBe(beforeThird.workspace.version);

  // NOT COVERED — the post-acceptance waiver of 2026-12-10: the human deletes
  // ALL FOUR default stages, turns the dimension OFF (removing the last
  // member) and turns it ON again, and the seed writes the four defaults
  // again. That path is WAIVED, not met, and this pin makes no claim about it.
});

// ---------------------------------------------------------------------------
// Item 5 — a dangling `assigneeId` is rejected and the write does not land.
// ---------------------------------------------------------------------------

test("012.1 a dangling assigneeId is rejected and the write does not land", async ({ page }) => {
  await seedFixtures(page);
  await gotoMatrix(page);

  const turnedOn = await page.request.patch("/api/workspace", {
    data: { enableTeam: true, memberName: "我" },
  });
  expect(turnedOn.ok()).toBe(true);

  const before = await item(page, "n1");

  const rejected = await page.request.put("/api/items/n1", {
    data: { assigneeId: "m-does-not-exist" },
  });
  expect(rejected.status()).toBe(400);

  // The record on disk is unchanged.
  const after = await item(page, "n1");
  expect(after.assigneeId).toBeUndefined();
  expect(after.version).toBe(before.version);
  expect(after.title).toBe(before.title);
});

test("012.1 an item's assigneeId survives every other write", async ({ page }) => {
  await seedFixtures(page);
  await gotoMatrix(page);

  const turnedOn = await page.request.patch("/api/workspace", {
    data: { enableTeam: true, memberName: "我" },
  });
  expect(turnedOn.ok()).toBe(true);

  const memberId = (await snapshot(page)).workspace.members?.[0]?.id;
  expect(typeof memberId).toBe("string");

  const assigned = await page.request.put("/api/items/n1", { data: { assigneeId: memberId } });
  expect(assigned.ok()).toBe(true);
  expect((await item(page, "n1")).assigneeId).toBe(memberId);

  // An UNRELATED edit must not strip the field — the 011.4 `timelineRank`
  // precedent: a route that rebuilds a record field-by-field silently drops
  // every field it does not know.
  const edited = await page.request.put("/api/items/n1", { data: { title: "设计评审" } });
  expect(edited.ok()).toBe(true);
  const afterEdit = await item(page, "n1");
  expect(afterEdit.assigneeId).toBe(memberId);
  expect(afterEdit.title).toBe("设计评审");
});

// ---------------------------------------------------------------------------
// Item 2 — an item WITHOUT an `assigneeId` renders exactly as before, in
// EVERY view. The baselines below were captured from the tree BEFORE this
// unit's product change; they are the characterization this unit must not
// change.
//
// FIVE INDEPENDENT SURFACES, and SIX pins. The contract names six views, and
// this file pins six of them — but the CALENDAR and the MONTH GRID are ONE
// DOM (`月日历`): the two pins differ only in whether they reach the item
// through the calendar's REGION or through the calendar's GRID. So there are
// five independent surfaces (the matrix, the table, the timeline, the week
// agenda and the month calendar), and the month calendar is pinned twice.
// A mutation in ONE surface must turn that surface's pin red and leave the
// others green — which is measured, not assumed.
// ---------------------------------------------------------------------------

test("012.1 the matrix renders an item without an assigneeId exactly as before", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(`${FROZEN_TODAY}T00:00:00Z`));
  await seedFixtures(page);
  // The server's today must agree with the frozen clock — asserted BEFORE the
  // navigation below, so a drift fails HERE and not at a locator timeout.
  const state = await snapshot(page);
  expect(state.today).toBe(FROZEN_TODAY);
  expect(state.workspace.version).toBe(1);

  await gotoMatrix(page);

  const node = page
    .getByRole("grid", { name: "日程矩阵" })
    .locator('[role="gridcell"][data-date="2026-07-22"]')
    .first()
    .getByTestId("schedule-node");

  expect(await node.innerText()).toBe("○\nDesign review");
  expect(await node.getAttribute("aria-label")).toBe("Design review, 里程碑, 计划中");
});

test("012.1 the calendar renders an item without an assigneeId exactly as before", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(`${FROZEN_TODAY}T00:00:00Z`));
  await seedFixtures(page);
  // The server's today must agree with the frozen clock — asserted BEFORE the
  // navigation below, so a drift fails HERE and not at a locator timeout.
  const state = await snapshot(page);
  expect(state.today).toBe(FROZEN_TODAY);
  expect(state.workspace.version).toBe(1);

  await gotoCalendar(page);

  const node = page
    .getByRole("region", { name: "月日历" })
    .locator('[role="gridcell"][data-date="2026-07-22"]')
    .first()
    .getByTestId("schedule-node");

  expect(await node.innerText()).toBe("○\nDesign review");
  expect(await node.getAttribute("aria-label")).toBe("Design review, 里程碑, 计划中");
});

test("012.1 the month grid renders an item without an assigneeId exactly as before", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(`${FROZEN_TODAY}T00:00:00Z`));
  await seedFixtures(page);
  // The server's today must agree with the frozen clock — asserted BEFORE the
  // navigation below, so a drift fails HERE and not at a locator timeout.
  const state = await snapshot(page);
  expect(state.today).toBe(FROZEN_TODAY);
  expect(state.workspace.version).toBe(1);

  await gotoCalendar(page);

  const node = page
    .getByRole("grid", { name: "月日历" })
    .locator('[role="gridcell"][data-date="2026-07-22"]')
    .first()
    .getByTestId("schedule-node");

  expect(await node.innerText()).toBe("○\nDesign review");
  expect(await node.getAttribute("aria-label")).toBe("Design review, 里程碑, 计划中");
});

test("012.1 the table renders an item without an assigneeId exactly as before", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(`${FROZEN_TODAY}T00:00:00Z`));
  await seedFixtures(page);
  // The server's today must agree with the frozen clock — asserted BEFORE the
  // navigation below, so a drift fails HERE and not at a locator timeout.
  const state = await snapshot(page);
  expect(state.today).toBe(FROZEN_TODAY);
  expect(state.workspace.version).toBe(1);

  await gotoTable(page);

  const row = page
    .getByRole("region", { name: "表格视图" })
    .getByTestId("table-row")
    .filter({ hasText: ITEM_TITLE })
    .first();

  expect(await row.locator("td").allTextContents()).toEqual([
    "○ 计划中",
    "Design review",
    "里程碑",
    "—",
    "Alpha",
    "7月22日",
    "—",
    "—",
    "—",
  ]);
});

test("012.1 the timeline renders an item without an assigneeId exactly as before", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(`${FROZEN_TODAY}T00:00:00Z`));
  await seedFixtures(page);
  // The server's today must agree with the frozen clock — asserted BEFORE the
  // navigation below, so a drift fails HERE and not at a locator timeout.
  const state = await snapshot(page);
  expect(state.today).toBe(FROZEN_TODAY);
  expect(state.workspace.version).toBe(1);

  await gotoTimeline(page);

  const bar = page
    .getByRole("region", { name: "时间线视图" })
    .getByTestId("timeline-bar")
    .filter({ hasText: ITEM_TITLE })
    .first();

  expect(await bar.innerText()).toBe("○\nDesign review");
  expect(await bar.getAttribute("aria-label")).toBe("00:00–24:00 Design review, 里程碑, 计划中");
});

test("012.1 the week agenda renders an item without an assigneeId exactly as before", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(`${FROZEN_TODAY}T00:00:00Z`));
  await seedFixtures(page);
  // The server's today must agree with the frozen clock — asserted BEFORE the
  // navigation below, so a drift fails HERE and not at a locator timeout.
  const state = await snapshot(page);
  expect(state.today).toBe(FROZEN_TODAY);
  expect(state.workspace.version).toBe(1);

  await gotoAgenda(page);

  const entry = page
    .getByRole("region", { name: "周议程" })
    .locator('[role="gridcell"]')
    .filter({ hasText: ITEM_TITLE })
    .first();

  expect(await entry.innerText()).toBe("○\nDesign review");
  await expect(entry.locator('[aria-label="Design review, 里程碑, 计划中"]')).toHaveCount(1);
});
