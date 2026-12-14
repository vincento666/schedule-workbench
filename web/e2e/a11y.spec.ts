import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { seedFixtures, setWorkspaceBoardFixture, skipIfNearLocalMidnight } from "./fixtures";

// 006.4b axe scans for the slice-6 chrome: table view, timeline view, week
// overlap lanes, the pickers (DateField popover + TimeRangeTrack), the
// rollover dialog, and the timer bar. Fails on critical/serious only;
// minor/moderate violations are logged for the handoff report. The
// known-issues filter below is an explicit enumeration (rule id + scope) —
// never a blanket disable.
const KNOWN_ISSUES: { id: string; scope: string }[] = [
  // 008.3: the `color-contrast` / `month` entry was REMOVED — `.month-cell-out` no
  // longer dims the day number, so the month scope now scans clean.
  //
  // `nested-interactive` / `failure-notice` REMAINS. See 008.3 in
  // specs/008-consistency-and-integrity/spec.md for the full record.
  //
  // CORRECTED cost model (008.3 Checker round 1, F1). An earlier version of this
  // comment claimed closing it requires hoisting the delete <button> out of the
  // chip and migrating the chip's identity + visual state across 17 assertions.
  // That described only the hoist strategy that was tried and rejected, and it
  // misstated the cost landscape.
  //
  // The chip's `role="button"` is NOT authored anywhere — it arrives from
  // dnd-kit's `{...attributes}` spread. And axe's `nestedInteractiveMatches`
  // (axe-core 4.12.1) only fires on an explicit widget role, never on tabindex.
  // So overriding that one inherited prop removes the violation with no DOM
  // restructuring at all. Verified: no test queries the chip by its button role,
  // and the chip is tabIndex={-1} with the gridcell owning the roving tab stop
  // and key handling.
  //
  // The real blocker is semantic, not structural: without `role="button"` the
  // chip's `aria-label` sits on a role-less div, which ARIA 1.2 does not reliably
  // expose — trading a real violation for a name-announcement regression. That is
  // a product call on 002 chrome, and it is what this entry is actually waiting
  // for. That approach was NOT left unproven: it was implemented and measured
  // on 2026-10-19 (the violation disappears, a11y 16/16 with no new violation)
  // and then REVERTED, because the chip lost its accessible name and its
  // drag announcement. The measurement and the revert are recorded in
  // specs/008-consistency-and-integrity/tasks.md.
  { id: "nested-interactive", scope: "failure-notice" },
];

// Same fail-fast root resolution as estimates.spec.ts: the harness always
// runs with its own throwaway data root.
function workspaceRoot(): string {
  const root = process.env.SCHEDULE_WORKBENCH_ROOT;
  if (!root) {
    throw new Error(
      "e2e must run with SCHEDULE_WORKBENCH_ROOT set — never fall back to default-workspace",
    );
  }
  return root;
}

/** Write minutes fields directly into the canonical item record (test seeding). */
async function patchItemFile(
  itemId: string,
  patch: Record<string, unknown>,
): Promise<void> {
  const path = resolve(workspaceRoot(), "items", `${itemId}.json`);
  const item = JSON.parse(await readFile(path, "utf8")) as Record<string, unknown>;
  Object.assign(item, patch);
  await writeFile(path, `${JSON.stringify(item, null, 2)}\n`);
}

/** Browser-local calendar day (never toISOString — that is UTC). */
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
    plainDate?: string;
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

interface AxeViolationLike {
  id: string;
  impact?: string | null;
  help: string;
  nodes: { target: string[]; html: string }[];
}

async function scan(page: Page, label: string, include?: string): Promise<string[]> {
  const builder = new AxeBuilder({ page });
  // Scoping is used only where pinned chrome shares the page with a
  // pre-existing, out-of-scope violation: the inspector sits beside the
  // matrix, whose selected chip nests a pointer-only delete button inside
  // the draggable role=button node (002 chrome, nested-interactive —
  // reported in the 006.4b handoff, not fixed here).
  if (include) builder.include(include);
  const results = await builder.analyze();
  const violations = results.violations as AxeViolationLike[];
  const minorModerate = violations.filter(
    (v) => v.impact === "minor" || v.impact === "moderate",
  );
  if (minorModerate.length > 0) {
    console.log(
      `[a11y ${label}] minor/moderate: ${minorModerate
        .map((v) => `${v.id} (${v.impact}): ${v.nodes.length} nodes - ${v.help}`)
        .join(" | ")}`,
    );
  }
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .filter(
      (v) => !KNOWN_ISSUES.some((known) => known.id === v.id && label.startsWith(known.scope)),
    )
    .map(
      (v) =>
        `${v.id} (${v.impact}): ${v.nodes.length} nodes - ${v.help} :: ${v.nodes
          .map((n) => `${n.target.join(" ")} <${n.html.slice(0, 120)}>`)
          .join(" ;; ")}`,
    );
}

test("013.1 a11y: the board view has no critical/serious violations", async ({ page }) => {
  // 013.1: the board is a NEW surface, so it joins the existing axe scan.
  // The workspace needs stages AND members, or the board would only show its
  // empty state and the scan would pass on a nearly-empty render.
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: [
      { id: "s-ready", title: "准备", colorToken: "blue" },
      { id: "s-doing", title: "进行", colorToken: "green" },
    ],
    members: [
      { id: "m-anna", name: "安", role: "admin" },
      { id: "m-bo", name: "博", role: "member" },
    ],
    items: [{ id: "n1", patch: { stageId: "s-doing", assigneeId: "m-anna" } }],
  });
  await page.goto("/prototype");
  const tab = page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "看板" });
  // The first statement is an assertion: a tree without the board fails here,
  // not at a locator timeout.
  await expect(tab).toBeVisible();
  await tab.click();
  const region = page.getByRole("region", { name: "看板视图" });
  await expect(region).toBeVisible();
  // Non-empty-content guard (006-review R4): the scan must not pass on an
  // empty render.
  await expect(region.getByTestId("board-card")).not.toHaveCount(0);
  expect(await scan(page, "board")).toEqual([]);
});

test("006.4b a11y: table view has no critical/serious violations", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "表格" })
    .click();
  const region = page.getByRole("region", { name: "表格视图" });
  await expect(region).toBeVisible();
  // Non-empty-content guard (006-review R4): the scan must not pass on an
  // empty render.
  await expect(region.getByTestId("table-row")).not.toHaveCount(0);
  expect(await scan(page, "table")).toEqual([]);
});

test("006.4b a11y: timeline view has no critical/serious violations", async ({ page }) => {
  // The fixture block lands on the real local "today"; near midnight the
  // visible week can flip under the render (Sun→Mon) and the scan would pass
  // vacuously on an empty week — skip that window (fixtures.ts helper).
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  await apiCreateNode(page, {
    title: "时间线条",
    kind: "time_block",
    plainDate: todayLocal(),
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await page
    .getByRole("tablist", { name: "日历模式" })
    .getByRole("tab", { name: "时间线", exact: true })
    .click();
  const region = page.getByRole("region", { name: "时间线视图" });
  await expect(region).toBeVisible();
  // Non-empty-content guard: at least the fixture bar is visible.
  await expect(region.getByTestId("timeline-bar")).not.toHaveCount(0);
  expect(await scan(page, "timeline")).toEqual([]);
});

test("VH.2 a11y: the EMPTY timeline has no critical/serious violations", async ({ page }) => {
  // VH.2.2: the gate above scans a POPULATED timeline — it seeds a `time_block`
  // first — so the EMPTY timeline's scrollport (`.timeline-body`, the rowgroup)
  // was never scanned. An empty scrollport holds no focusable content, which axe
  // reports as the serious `scrollable-region-focusable` violation.
  //
  // `seedFixtures` RESETS the workspace to the five fixture items, whose dates
  // (2026-07-22 … 2026-08-03) sit outside the client's visible week — so the
  // timeline is genuinely EMPTY here. The guard below proves it, so the scan
  // cannot pass on a populated timeline.
  await seedFixtures(page);
  await page.goto("/prototype");
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await page
    .getByRole("tablist", { name: "日历模式" })
    .getByRole("tab", { name: "时间线", exact: true })
    .click();
  const region = page.getByRole("region", { name: "时间线视图" });
  await expect(region).toBeVisible();
  // The EMPTY state is really on screen: no item rows, and the empty state's
  // own paragraph is rendered.
  expect(await region.getByTestId("timeline-row").count()).toBe(0);
  expect(await region.locator(".timeline-empty").count()).toBe(1);
  expect(await scan(page, "timeline-empty")).toEqual([]);
});

test("006.4b a11y: week view with an overlapping pair has no critical/serious violations", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "重叠甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "重叠乙",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:30",
    endsAt: "10:30",
  });
  await page.goto("/prototype");
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await page
    .getByRole("tablist", { name: "日历模式" })
    .getByRole("tab", { name: "周" })
    .click();
  const region = page.getByRole("region", { name: "周议程" });
  await expect(region).toBeVisible();
  await expect(region.getByTestId("week-block")).toHaveCount(2);
  expect(await scan(page, "week-overlap")).toEqual([]);
});

test("006.4b a11y: inspector pickers (TimeRangeTrack + DateField popover open) have no critical/serious violations", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, {
    title: "扫描块",
    kind: "time_block",
    plainDate: "2026-07-22",
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");
  await page.getByTestId("schedule-node").filter({ hasText: "扫描块" }).click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  // TimeRangeTrack rendered (start/end sliders) before the popover opens.
  await expect(inspector.getByRole("slider", { name: "开始时间" })).toBeVisible();
  expect(await scan(page, "inspector-track", '[data-testid="inspector"]')).toEqual([]);

  await inspector.getByRole("button", { name: "日期" }).click();
  // The DateField popover renders inline inside the inspector subtree.
  await expect(page.getByRole("dialog", { name: "选择日期" })).toBeVisible();
  expect(await scan(page, "inspector-date-popover", '[data-testid="inspector"]')).toEqual([]);
});

test("006.4b a11y: rollover dialog open has no critical/serious violations", async ({
  page,
}) => {
  await seedFixtures(page);
  // Pinned server today is 2026-07-22; a 2026-07-21 item is overdue on open.
  await apiCreateNode(page, { title: "过期任务", kind: "task", plainDate: "2026-07-21" });
  await page.goto("/prototype");
  await expect(page.getByRole("dialog", { name: "过期事项处理" })).toBeVisible();
  expect(await scan(page, "rollover-dialog")).toEqual([]);
});

test("006.4b a11y: active timer bar has no critical/serious violations", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  await page.getByTestId("schedule-node").filter({ hasText: "Design review" }).click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  await inspector.getByLabel("专注模式").selectOption("countup");
  await inspector.getByRole("button", { name: "开始", exact: true }).click();
  const bar = page.getByTestId("timer-bar");
  await expect(bar).toBeVisible();
  expect(await scan(page, "timer-bar")).toEqual([]);
  await bar.getByRole("button", { name: "停止" }).click();
  await expect(bar).toHaveCount(0);
});

// --- 006-review R4(c): additional slice-6 surface scans --------------------

test("006.4b a11y: month view (non-empty) has no critical/serious violations", async ({
  page,
}) => {
  // The month view anchors on the real local clock — seed into it, and skip
  // the near-midnight window where a month boundary could flip under us.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  await apiCreateNode(page, { title: "月历任务", kind: "task", plainDate: todayLocal() });
  await page.goto("/prototype");
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  // Month is the default calendar mode.
  const region = page.getByRole("region", { name: "月日历" });
  await expect(region).toBeVisible();
  await expect(
    region.getByTestId("schedule-node").filter({ hasText: "月历任务" }),
  ).toHaveCount(1);
  expect(await scan(page, "month")).toEqual([]);
});

test("006.4b a11y: week view with an active timer block has no critical/serious violations", async ({
  page,
}) => {
  // Same real-clock week anchoring as the timeline scan — skip the flip window.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  await apiCreateNode(page, {
    title: "计时块",
    kind: "time_block",
    plainDate: todayLocal(),
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await page
    .getByRole("tablist", { name: "日历模式" })
    .getByRole("tab", { name: "周" })
    .click();
  const region = page.getByRole("region", { name: "周议程" });
  await expect(region).toBeVisible();

  // Select the block and start a countup session on it (progress-display.spec
  // pattern): the block then renders .week-block-live in its real color.
  await region.getByTestId("week-block").filter({ hasText: "计时块" }).click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  await inspector.getByLabel("专注模式").selectOption("countup");
  await inspector.getByRole("button", { name: "开始", exact: true }).click();
  const bar = page.getByTestId("timer-bar");
  await expect(bar).toBeVisible();
  await expect(region.getByTestId("week-block-live")).toHaveCount(1);

  expect(await scan(page, "week-live")).toEqual([]);
  await bar.getByRole("button", { name: "停止" }).click();
  await expect(bar).toHaveCount(0);
});

test("006.4b a11y: table view with an over-estimate warning row has no critical/serious violations", async ({
  page,
}) => {
  await seedFixtures(page);
  // Over-estimate: actual 45 > estimated 25 → the 实际 cell warns.
  await patchItemFile("n2", { estimatedMinutes: 25, actualMinutes: 45 });
  await page.goto("/prototype");
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "表格" })
    .click();
  const region = page.getByRole("region", { name: "表格视图" });
  await expect(region).toBeVisible();
  // The warning color is actually rendered before scanning.
  await expect(
    region
      .getByTestId("table-row")
      .filter({ hasText: "Build matrix" })
      .locator(".table-cell-actual"),
  ).toHaveClass(/estimate-warning/);
  expect(await scan(page, "table-over-estimate")).toEqual([]);
});

test("006.4b a11y: failure-notice toast has no critical/serious violations", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  await page.getByTestId("schedule-node").filter({ hasText: "Design review" }).click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  const titleInput = inspector.getByLabel("标题");

  // Hold-and-fail every PUT /api/items/* (inspector-edit.spec.ts:435 pattern):
  // holding makes the optimistic state observable, releasing makes the
  // post-failure notice deterministic.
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
  releasePut!();
  await failedPut;

  // Scan while the role=status failure notice is present (it auto-dismisses
  // after 2500ms, so scan immediately).
  const notice = page.getByRole("status").filter({ hasText: "保存失败" });
  await expect(notice).toBeVisible();
  expect(await scan(page, "failure-notice")).toEqual([]);
  await page.unroute("**/api/items/*");
});

test("010.2 a11y: the settings popover open has no critical/serious violations", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  await page.getByRole("button", { name: "设置", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "设置" });
  await expect(dialog).toBeVisible();
  // The new field is really rendered before the scan — a scan over a popover
  // without it would pass vacuously.
  await expect(dialog.getByLabel("周起始")).toBeVisible();
  expect(await scan(page, "settings-popover")).toEqual([]);
});

test("007.3 a11y: inspector 结束日期 control (closed + popover open) has no critical/serious violations", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  await page.getByTestId("schedule-node").filter({ hasText: "Build matrix" }).click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  const trigger = inspector.getByRole("button", { name: "结束日期" });
  await expect(trigger).toBeVisible();
  expect(await scan(page, "inspector-ends-date", '[data-testid="inspector"]')).toEqual([]);

  await trigger.click();
  await expect(page.getByRole("dialog", { name: "选择结束日期" })).toBeVisible();
  expect(
    await scan(page, "inspector-ends-date-popover", '[data-testid="inspector"]'),
  ).toEqual([]);
});
