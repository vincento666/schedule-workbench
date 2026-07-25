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

test("matrix layout: fixture node titles render without truncation", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const truncated = await page.evaluate(() => {
    const bad: string[] = [];
    document
      .querySelectorAll('[data-testid="schedule-node"] .node-title')
      .forEach((t) => {
        if (t.scrollWidth > t.clientWidth + 1) bad.push(t.textContent ?? "");
      });
    return bad;
  });

  expect(truncated).toEqual([]);
});

test("matrix layout: day columns align across project rows", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  await expect(page.getByRole("grid", { name: "Schedule matrix" })).toBeVisible();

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
