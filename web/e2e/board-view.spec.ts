import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { seedFixtures, setWorkspaceBoardFixture } from "./fixtures";

// 013.1 — the board view, READ-ONLY.
//
// These pins cover the unit's acceptance items 1–7. Every pin fails AT ITS
// ASSERTION: the first thing each pin asserts is the board's OWN presence
// (the tab, then the region), so a tree without the board reds on an
// assertion — never on a locator timeout, never on a compile error.
//
// THE DATA SEAM is the public one: /api/export → edit → /api/import. 012.1
// shipped no user-visible member surface, so this is the only way a workspace
// can carry stages, several members, a dangling `stageId` or a dangling
// `assigneeId` for a test.
//
// THE CLOCK. The e2e harness pins the server's "today" at 2026-07-22 and the
// browser's zone at Asia/Shanghai, so the fixture items' own dates are stable
// literals and no pin has to derive one from `today + n`.

const ENGLISH_RUN = /[A-Za-z]{2,}/;

/** The repository root — the e2e specs run with their cwd in `web/`. */
const repoRoot = path.resolve(import.meta.dirname, "..", "..");

/** The workspace's stage list, in an order that is NOT alphabetical. */
const STAGES = [
  { id: "s-ready", title: "准备", colorToken: "blue" },
  { id: "s-doing", title: "进行", colorToken: "green" },
  { id: "s-done", title: "收尾", colorToken: "purple" },
];

/** Two members whose ROLES differ — the board consults neither. */
const MEMBERS = [
  { id: "m-anna", name: "安", role: "admin" },
  { id: "m-bo", name: "博", role: "member" },
];

/**
 * The workspace data root. The harness isolates it; a spec that reads it
 * without the isolation in place would read the human's own workspace.
 */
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

async function workspaceVersion(page: Page): Promise<number> {
  const state = (await (await page.request.get("/api/state")).json()) as {
    workspace: { version: number };
  };
  return state.workspace.version;
}

/**
 * Open the board view. The FIRST statement is an assertion, so a tree
 * without the board fails there instead of timing out on the click.
 */
async function openBoard(page: Page) {
  await page.goto("/prototype");
  const tab = page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "看板" });
  await expect(tab).toBeVisible();
  await tab.click();
  const region = page.getByRole("region", { name: "看板视图" });
  await expect(region).toBeVisible();
  return region;
}

// ---------------------------------------------------------------------------
// Acceptance 1 — the board is a first-class view and nothing else regresses.
// ---------------------------------------------------------------------------

test("013.1 the board is a fourth tab beside 矩阵 / 日历 / 表格, and the other three views' DOM is absent", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const switcher = page.getByRole("tablist", { name: "视图切换" });
  const boardTab = switcher.getByRole("tab", { name: "看板" });
  // RED lands on this assertion on a tree without the board.
  await expect(boardTab).toBeVisible();
  await expect(boardTab).toHaveAttribute("aria-selected", "false");
  // The existing three tabs are untouched.
  await expect(switcher.getByRole("tab", { name: "矩阵" })).toHaveAttribute("aria-selected", "true");
  await expect(switcher.getByRole("tab", { name: "日历" })).toHaveAttribute("aria-selected", "false");
  await expect(switcher.getByRole("tab", { name: "表格" })).toHaveAttribute("aria-selected", "false");

  await boardTab.click();
  await expect(boardTab).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("region", { name: "看板视图" })).toBeVisible();

  // The other three views' DOM is ABSENT — not merely hidden.
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "月日历" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "表格视图" })).toHaveCount(0);

  // The selection persists through the EXISTING `sw.view` key — and the board
  // writes no second persistence key of its own.
  expect(await page.evaluate(() => window.localStorage.getItem("sw.view"))).toBe("board");
  expect(await page.evaluate(() => window.localStorage.getItem("sw.calendarMode"))).toBeNull();

  await page.reload();
  await expect(page.getByRole("region", { name: "看板视图" })).toBeVisible();
  await expect(
    page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "看板" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toHaveCount(0);
});

// ---------------------------------------------------------------------------
// Acceptance 2 — the columns are the workspace's stages, in its order.
// ---------------------------------------------------------------------------

test("013.1 the board's columns are the workspace's stages, in the workspace's order", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, { stages: STAGES });
  const region = await openBoard(page);

  // The workspace's own order — not an alphabetical one, and no second list.
  const heads = region.getByTestId("board-column-head");
  await expect(heads).toHaveCount(STAGES.length + 1);
  await expect(heads.nth(0)).toContainText("准备");
  await expect(heads.nth(1)).toContainText("进行");
  await expect(heads.nth(2)).toContainText("收尾");
  await expect(heads.nth(3)).toContainText("未归类");

  // Renaming a stage through the EXISTING stage surface changes the column.
  await page.getByRole("button", { name: "阶段" }).click();
  const manager = page.getByRole("dialog", { name: "阶段管理" });
  const rename = manager.getByLabel("重命名阶段 准备");
  await rename.fill("筹备");
  await rename.press("Enter");
  await expect(manager.getByLabel("重命名阶段 筹备")).toHaveValue("筹备");
  await expect(region.getByTestId("board-column-head").nth(0)).toContainText("筹备");

  // Reordering through the EXISTING moveStage changes the column order.
  await manager.getByRole("button", { name: "上移 进行" }).click();
  await expect(region.getByTestId("board-column-head").nth(0)).toContainText("进行");
  await expect(region.getByTestId("board-column-head").nth(1)).toContainText("筹备");
});

// ---------------------------------------------------------------------------
// Acceptance 3 — swimlanes are assignees, and the board never hides an item.
// ---------------------------------------------------------------------------

test("013.1 the swimlanes are the members, an unassigned item has its own lane, and no item is hidden", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [
      // A real stage and a real member.
      { id: "n1", patch: { stageId: "s-doing", assigneeId: "m-anna" } },
      // A stageId that names a stage which does not exist.
      { id: "n2", patch: { stageId: "ghost-stage", assigneeId: "m-bo" } },
      // An assigneeId that names no member.
      { id: "n4", patch: { assigneeId: "ghost-member" } },
    ],
  });
  const region = await openBoard(page);

  // The lanes are the members, plus an explicit lane of their own for the
  // items with no assignee.
  const lanes = region.getByTestId("board-lane");
  await expect(lanes).toHaveCount(3);
  await expect(lanes.nth(0)).toContainText("安");
  await expect(lanes.nth(1)).toContainText("博");
  await expect(lanes.nth(2)).toContainText("未分配");
  await expect(region.locator('[data-lane-kind="unassigned"]')).toHaveCount(1);

  // EVERY item is on the board — the ones with no stage, the ones whose
  // stageId names a stage that no longer exists, and the rest.
  const cardIds = await region
    .locator('[data-testid="board-card"]')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute("data-item-id")));
  expect(new Set(cardIds)).toEqual(new Set(["n1", "n2", "n3", "n4", "n5"]));

  // The catch-all column holds the no-stage item AND the dangling-stage item.
  const unclassified = region.locator('[data-column-kind="unclassified"]');
  await expect(unclassified.getByTestId("board-card")).toHaveCount(4);
  await expect(unclassified.locator('[data-item-id="n2"]')).toHaveCount(1);
  await expect(unclassified.locator('[data-item-id="n3"]')).toHaveCount(1);
  // The resolved stage's column holds only its own item.
  await expect(
    region.locator('[data-column-id="s-doing"]').getByTestId("board-card"),
  ).toHaveCount(1);

  // The dangling assignee lands in the 未分配 lane, NOT in a member's lane.
  const unassigned = region.locator('[data-lane-kind="unassigned"]');
  await expect(unassigned.locator('[data-item-id="n3"]')).toHaveCount(1);
  await expect(unassigned.locator('[data-item-id="n4"]')).toHaveCount(1);
});

test("013.1 a workspace with no members degrades to 任务类型 / 项目 lanes", async ({ page }) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, { stages: STAGES });
  const region = await openBoard(page);

  // No lane is a member's name — there are no members.
  const laneTitles = await region
    .getByTestId("board-lane")
    .evaluateAll((elements) => elements.map((element) => element.textContent ?? ""));
  expect(laneTitles.length).toBeGreaterThan(0);
  for (const title of laneTitles) {
    expect(title).not.toContain("安");
    expect(title).not.toContain("博");
    expect(title).not.toContain("未分配");
  }
  // The degradation lane names the task type and the project.
  expect(laneTitles.some((title) => title.includes("任务") && title.includes("Alpha"))).toBe(true);
  expect(laneTitles.some((title) => title.includes("里程碑") && title.includes("Gamma"))).toBe(true);
});

// ---------------------------------------------------------------------------
// Acceptance 4 — the card shows the five facts and never lies about one.
// ---------------------------------------------------------------------------

test("013.1 a card shows the five facts; an absent one says 无 and an unresolvable one does not", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [
      {
        id: "n1",
        patch: {
          stageId: "s-doing",
          assigneeId: "m-anna",
          estimatedMinutes: 90,
          actualMinutes: 30,
        },
      },
      { id: "n2", patch: { stageId: "ghost-stage", assigneeId: "ghost-member" } },
    ],
  });
  const region = await openBoard(page);

  const card = region.getByTestId("board-card").filter({ hasText: "Design review" });
  await expect(card).toHaveCount(1);
  await expect(card.getByTestId("board-card-title")).toHaveText("Design review");
  await expect(card.getByTestId("board-fact-stage")).toHaveText("进行");
  await expect(card.getByTestId("board-fact-assignee")).toHaveText("安");
  await expect(card.getByTestId("board-fact-due")).toHaveText("7月22日");
  await expect(card.getByTestId("board-fact-estimate")).toHaveText("90 分钟 / 30 分钟");

  // A stageId that names no stage is 「未知阶段」 — NOT 「无」: the card must
  // not claim the item has no stage when it names one.
  const dangling = region.getByTestId("board-card").filter({ hasText: "Build matrix" });
  await expect(dangling.getByTestId("board-fact-stage")).toHaveText("未知阶段");
  await expect(dangling.getByTestId("board-fact-assignee")).toHaveText("未知负责人");

  // An absent value is 「无」 — never blank, never an error.
  const bare = region.getByTestId("board-card").filter({ hasText: "User interviews" });
  await expect(bare.getByTestId("board-fact-stage")).toHaveText("无");
  await expect(bare.getByTestId("board-fact-assignee")).toHaveText("无");
  await expect(bare.getByTestId("board-fact-due")).toHaveText("7月23日");
  await expect(bare.getByTestId("board-fact-estimate")).toHaveText("无 / 无");

  // A multi-day span shows the span, not just its first day.
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [{ id: "n1", patch: { endsDate: "2026-07-25" } }],
  });
  await page.reload();
  await expect(page.getByRole("region", { name: "看板视图" })).toBeVisible();
  await expect(
    page.getByTestId("board-card").filter({ hasText: "Design review" }).getByTestId("board-fact-due"),
  ).toHaveText("7/22–7/25");
});

// ---------------------------------------------------------------------------
// Acceptance 5 — the column header shows the count, and nothing is enforced.
// ---------------------------------------------------------------------------

test("013.1 the column header shows the count and nothing else, and a member's role changes nothing", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [
      { id: "n1", patch: { stageId: "s-ready", assigneeId: "m-anna" } },
      { id: "n2", patch: { stageId: "s-doing", assigneeId: "m-bo" } },
      { id: "n3", patch: { stageId: "s-ready", assigneeId: "m-anna" } },
    ],
  });
  const region = await openBoard(page);

  // The header is the title and the count — no limit, no emphasis marker.
  await expect(region.getByTestId("board-column-head").nth(0)).toHaveText("准备 2 项");
  await expect(region.getByTestId("board-column-head").nth(1)).toHaveText("进行 1 项");
  await expect(region.getByTestId("board-column-head").nth(2)).toHaveText("收尾 0 项");
  await expect(region.getByTestId("board-column-head").nth(3)).toHaveText("未归类 2 项");

  // A member's role is STORED and never CONSULTED: swapping the two members'
  // roles leaves the board byte-for-byte the same.
  const before = await region.innerText();
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: [
      { id: "m-anna", name: "安", role: "member" },
      { id: "m-bo", name: "博", role: "admin" },
    ],
  });
  await page.reload();
  await expect(page.getByRole("region", { name: "看板视图" })).toBeVisible();
  expect(await page.getByRole("region", { name: "看板视图" }).innerText()).toBe(before);
});

// ---------------------------------------------------------------------------
// The derived order inside a column — and the absence of a persisted order.
// ---------------------------------------------------------------------------

test("013.1 the cards in a column are ordered by date, then title, then id — and no rank is persisted", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [
      { id: "n1", patch: { stageId: "s-ready", assigneeId: "m-anna" } },
      // Same day as n1, a later title.
      { id: "n3", patch: { stageId: "s-ready", assigneeId: "m-anna", plainDate: "2026-07-22" } },
      // Same day AND the same title as n1 — the id decides.
      {
        id: "n5",
        patch: {
          stageId: "s-ready",
          assigneeId: "m-anna",
          plainDate: "2026-07-22",
          title: "Design review",
          // The TIMELINE's own persisted rank — the board must not read it.
          timelineRank: "2026-07-20#1",
        },
      },
      { id: "n4", patch: { stageId: "s-ready", assigneeId: "m-anna" } },
      // No date at all — it sorts last. `undefined` REMOVES the field: the
      // item schema has no null for `plainDate`.
      { id: "n2", patch: { stageId: "s-ready", assigneeId: "m-anna", plainDate: undefined } },
    ],
  });
  const region = await openBoard(page);

  const titles = await region
    .locator('[data-column-id="s-ready"] [data-testid="board-card-title"]')
    .evaluateAll((elements) => elements.map((element) => element.textContent ?? ""));
  expect(titles).toEqual([
    "Design review",
    "Design review",
    "User interviews",
    "Focus block",
    "Build matrix",
  ]);

  // The order is DERIVED: the persisted timeline rank (which would put n5
  // first) is not consulted.
  const ids = await region
    .locator('[data-column-id="s-ready"] [data-testid="board-card"]')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute("data-item-id")));
  expect(ids).toEqual(["n1", "n5", "n3", "n4", "n2"]);
});

// ---------------------------------------------------------------------------
// Acceptance 6 — empty and narrow are usable, and reading writes nothing.
// ---------------------------------------------------------------------------

test("013.1 a workspace with no stages shows a Chinese empty state, and reading the board writes nothing", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const before = manifest(workspaceRoot());
  const beforeVersion = await workspaceVersion(page);

  const tab = page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "看板" });
  // RED lands on this assertion on a tree without the board.
  await expect(tab).toBeVisible();
  await tab.click();
  const region = page.getByRole("region", { name: "看板视图" });
  await expect(region).toBeVisible();

  // The Chinese empty state.
  const empty = region.locator(".board-empty");
  await expect(empty).toBeVisible();
  await expect(empty.locator("h2")).toHaveText("还没有阶段");
  expect(await empty.innerText()).not.toMatch(ENGLISH_RUN);

  // NOTHING was written: no file changed and no version moved.
  expect(manifest(workspaceRoot())).toEqual(before);
  expect(await workspaceVersion(page)).toBe(beforeVersion);
});

test("013.1 the board stays readable and operable in a narrow viewport", async ({ page }) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, { stages: STAGES, members: MEMBERS });
  // A narrow but usable viewport: the app's shared shell (the 240px inbox rail
  // and the 320px inspector) squeezes the main column, so the board gets far
  // less room than its four columns need. It must scroll sideways, not
  // collapse.
  await page.setViewportSize({ width: 800, height: 800 });
  const region = await openBoard(page);

  await expect(region.getByTestId("board-card")).not.toHaveCount(0);

  // The column header and the card are REAL boxes — not collapsed to zero.
  const head = await region.getByTestId("board-column-head").first().boundingBox();
  expect(head).not.toBeNull();
  expect(head!.width).toBeGreaterThan(40);
  const card = await region.getByTestId("board-card").first().boundingBox();
  expect(card).not.toBeNull();
  expect(card!.width).toBeGreaterThan(40);
  expect(card!.height).toBeGreaterThan(0);

  // The board scrolls sideways instead of squeezing its columns away, and the
  // off-screen columns are REACHABLE by scrolling.
  const scrollport = region.locator(".board-body");
  const scrollable = await scrollport.evaluate((element) => element.scrollWidth > element.clientWidth);
  expect(scrollable).toBe(true);
  const scrolled = await scrollport.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
    return element.scrollLeft;
  });
  expect(scrolled).toBeGreaterThan(0);
});

// ---------------------------------------------------------------------------
// Acceptance 6 (narrow sub-clause) — the ≤720px branch itself.
//
// The 800px pin above sits ABOVE the stylesheet's `max-width: 720px`
// breakpoint, so that branch is never reached there and the narrow branch had
// no regression cover of its own. This pin runs AT the breakpoint, so the
// branch's own widths are the ones under test.
// ---------------------------------------------------------------------------

test("013.1 at the narrow breakpoint the board shrinks its columns and still scrolls sideways", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, { stages: STAGES, members: MEMBERS });
  // AT the breakpoint — 720px — so the `max-width: 720px` branch applies.
  await page.setViewportSize({ width: 720, height: 800 });
  const region = await openBoard(page);

  // The narrow branch's OWN widths: the lane column is 88px (not the 120px of
  // the wide branch) and each column track is 160px (not 180px).
  const lane = await region.getByRole("rowheader").first().boundingBox();
  expect(lane).not.toBeNull();
  expect(Math.round(lane!.width)).toBe(88);
  const head = await region.getByTestId("board-column-head").first().boundingBox();
  expect(head).not.toBeNull();
  expect(Math.round(head!.width)).toBe(160);

  // The card is a REAL box inside the narrower column.
  const card = await region.getByTestId("board-card").first().boundingBox();
  expect(card).not.toBeNull();
  expect(card!.width).toBeGreaterThan(40);
  expect(card!.height).toBeGreaterThan(0);

  // And the board still scrolls sideways instead of squeezing its columns
  // away: the columns overflow the scrollport and the off-screen ones are
  // REACHABLE by scrolling.
  const scrollport = region.locator(".board-body");
  const sizes = await scrollport.evaluate((element) => ({
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
  }));
  expect(sizes.scrollWidth).toBeGreaterThan(sizes.clientWidth);
  const scrolled = await scrollport.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
    return element.scrollLeft;
  });
  expect(scrolled).toBeGreaterThan(0);
});

// ---------------------------------------------------------------------------
// Acceptance 7 — the board's baseline is its own, and the locked 002 PNGs
// are neither re-captured nor modified.
// ---------------------------------------------------------------------------

test("013.1 the board's baseline is its own, and the locked 002 PNGs are byte-identical", async () => {
  const boardDir = path.join(repoRoot, "specs", "013-board-view", "screenshots");
  expect(existsSync(boardDir)).toBe(true);
  const boardShots = readdirSync(boardDir).filter((name) => name.endsWith(".png"));
  expect(boardShots.length).toBeGreaterThan(0);

  const lockedDir = path.join(repoRoot, "specs", "002-interaction-prototype", "screenshots");
  for (const name of ["prototype-light.png", "prototype-dark.png"]) {
    const committed = execFileSync(
      "git",
      ["show", `HEAD:specs/002-interaction-prototype/screenshots/${name}`],
      { cwd: repoRoot },
    );
    const onDisk = readFileSync(path.join(lockedDir, name));
    expect(createHash("md5").update(onDisk).digest("hex")).toBe(
      createHash("md5").update(committed).digest("hex"),
    );
  }
});
