import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// Layout invariant: node chips adapt to their day cell (truncate), never overflow it,
// and day columns stay aligned across project rows.
test("matrix layout: node chips stay within their day cell bounds", async ({ page }) => {
  await seedFixtures(page);
  await seedFixtures(page);
  await page.goto("/prototype");

  const overflows = await page.evaluate(() => {
    const bad: string[] = [];
    document.querySelectorAll('[role="gridcell"]').forEach((cell) => {
      const cr = cell.getBoundingClientRect();
      cell.querySelectorAll('[data-testid="schedule-node"]').forEach((n) => {
        const nr = n.getBoundingClientRect();
        if (nr.right > cr.right + 0.5 || nr.left < cr.left - 0.5) {
          bad.push(`${n.textContent} @ ${cell.getAttribute("data-date")}`);
        }
      });
    });
    return bad;
  });

  expect(overflows).toEqual([]);
});

test("matrix layout: chip width stays constant through hover and delete-confirm", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  // Use the short-titled "Launch" chip: it is below the max-width cap, so any
  // slot-width mismatch in the hover swap would show up as growth.
  const node = page.getByTestId("schedule-node").filter({ hasText: "Launch" });
  await expect(node).toBeVisible();
  const widthOf = async () => (await node.boundingBox())?.width ?? 0;

  const idle = await widthOf();
  await node.hover();
  const hovered = await widthOf();
  await node.getByRole("button", { name: "删除 Launch" }).click();
  const confirming = await widthOf();

  expect(Math.abs(hovered - idle)).toBeLessThanOrEqual(1);
  expect(Math.abs(confirming - idle)).toBeLessThanOrEqual(1);
});

test("matrix layout: day columns are at least 140px wide", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const width = await page
    .locator('[role="columnheader"][data-date="2026-07-20"]')
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(width).toBeGreaterThanOrEqual(139);
});

test("matrix layout: chip title uses readable 13px type", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const fontSize = await page
    .getByTestId("schedule-node")
    .first()
    .locator(".node-title")
    .evaluate((el) => getComputedStyle(el).fontSize);
  expect(fontSize).toBe("13px");
});

test("matrix layout: hover '+' sits below existing content in occupied cells", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]');
  // The "+" affordance is the LAST child, below the node chip.
  const lastClass = await cell.evaluate((el) => el.lastElementChild?.getAttribute("class") ?? "");
  expect(lastClass).toContain("cell-plus");
});

test("matrix layout: weekend day columns are visually marked", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  // Fixture range starts Monday 2026-07-20, so 7/25 is Saturday and 7/26 is Sunday.
  const saturday = page.locator('[role="columnheader"][data-date="2026-07-25"]');
  const sunday = page.locator('[role="columnheader"][data-date="2026-07-26"]');
  const monday = page.locator('[role="columnheader"][data-date="2026-07-20"]');
  await expect(saturday).toHaveClass(/matrix-day-weekend/);
  await expect(sunday).toHaveClass(/matrix-day-weekend/);
  await expect(monday).not.toHaveClass(/matrix-day-weekend/);

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  await expect(alphaRow.locator('[role="gridcell"][data-date="2026-07-25"]')).toHaveClass(/cell-weekend/);
  await expect(alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]')).not.toHaveClass(/cell-weekend/);
});

test("matrix layout: day columns align across project rows", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();

  const misaligned = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('[role="row"]')];
    const header = rows[0];
    if (!header) return ["no header row found"];
    const headerCells = [...header.querySelectorAll("[data-date]")];
    const bad: string[] = [];
    for (const row of rows.slice(1)) {
      const cells = row.querySelectorAll('[role="gridcell"]');
      headerCells.forEach((hc, i) => {
        const hr = hc.getBoundingClientRect();
        const cr = cells[i]?.getBoundingClientRect();
        if (!cr) return;
        if (Math.abs(cr.x - hr.x) > 0.5 || Math.abs(cr.width - hr.width) > 0.5) {
          bad.push(
            `${row.getAttribute("data-project-id")} @ ${hc.getAttribute("data-date")}: ` +
              `x ${cr.x} vs ${hr.x}, w ${cr.width} vs ${hr.width}`,
          );
        }
      });
    }
    return bad;
  });

  expect(misaligned).toEqual([]);
});


test("004.UAT matrix layout: node chips fill the full width of their day cell", async ({
  page,
}) => {
  await seedFixtures(page);
  // Created before goto: the workspace loads state once on mount. The node is
  // dated today (outside the pinned matrix range), so it shows up only in the
  // month view and does not disturb the matrix assertions below.
  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", title: "月度宽度", kind: "task", plainDate: todayIso },
  });
  if (!res.ok()) throw new Error(`create node failed: ${await res.text()}`);
  await page.goto("/prototype");

  // Matrix chips fill the cell's content width (cell padding is 4px per side).
  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]');
  const chip = cell.getByTestId("schedule-node").filter({ hasText: "Design review" });
  await expect(chip).toBeVisible();
  const cellBox = (await cell.boundingBox())!;
  const chipBox = (await chip.boundingBox())!;
  expect(Math.abs(chipBox.width - (cellBox.width - 8))).toBeLessThanOrEqual(1);

  // Other surfaces are untouched by the matrix-scoped fill: month chips keep
  // their existing sizing. (Note: .month-node/.inbox-node were already
  // width:100% before this fix — the "content-sized" premise in the R3 brief
  // did not match the code; this guards against the fill leaking or the
  // existing month sizing regressing.)
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  const region = page.getByRole("region", { name: "月日历" });
  await expect(region).toBeVisible();
  const monthCell = region.locator(`[role="gridcell"][data-date="${todayIso}"]`);
  const monthChip = monthCell.getByTestId("schedule-node").filter({ hasText: "月度宽度" });
  await expect(monthChip).toBeVisible();
  const monthCellBox = (await monthCell.boundingBox())!;
  const monthChipBox = (await monthChip.boundingBox())!;
  expect(Math.abs(monthChipBox.width - (monthCellBox.width - 8))).toBeLessThanOrEqual(1);
});
