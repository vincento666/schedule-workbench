import { expect, test, type Page } from "@playwright/test";
import { seedFixtures, setWorkspaceWeekStart } from "./fixtures";

// 009.1: the matrix's 28-day data window follows the workspace's `weekStart`.
//
// The API's "today" is pinned by the harness (`SCHEDULE_WORKBENCH_TODAY=2026-07-22`),
// so the window is deterministic rather than clock-dependent: under `monday` it
// is 2026-07-20 … 2026-08-16, under `sunday` 2026-07-19 … 2026-08-15.
//
// The pins assert the ORDER of the columns, not just the first date: a bar of
// dates alone cannot tell a Monday week from a Sunday week if it only looks at
// one of them (the 008.2 lesson). Each column's weekday is read back
// independently of the implementation, and the whole sequence must be the
// week-start day and the six days after it, four times over.

const MATRIX = "日程矩阵";

/** The date of every day column in the matrix, left to right. */
async function columnDates(page: Page): Promise<string[]> {
  const matrix = page.getByRole("grid", { name: MATRIX });
  await expect(matrix).toBeVisible();
  return matrix
    .locator("[role='columnheader'][data-date]")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-date") ?? ""));
}

/** The UTC weekday of an ISO day (0 Sunday … 6 Saturday). */
function weekday(iso: string): number {
  return new Date(`${iso}T00:00:00Z`).getUTCDay();
}

test("009.1 monday workspace: the matrix window starts on Monday and runs Monday→Sunday, four times", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceWeekStart(page, "monday");
  await page.goto("/prototype");

  const dates = await columnDates(page);
  expect(dates).toHaveLength(28);
  // The Monday of the week containing the pinned today (2026-07-22).
  expect(dates[0]).toBe("2026-07-20");
  expect(dates[27]).toBe("2026-08-16");
  // The order: Monday, Tuesday, …, Sunday — repeated four times.
  expect(dates.map(weekday)).toEqual([
    1, 2, 3, 4, 5, 6, 0,
    1, 2, 3, 4, 5, 6, 0,
    1, 2, 3, 4, 5, 6, 0,
    1, 2, 3, 4, 5, 6, 0,
  ]);
});

test("009.1 sunday workspace: the matrix window starts on Sunday and runs Sunday→Saturday, four times", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceWeekStart(page, "sunday");
  await page.goto("/prototype");

  const dates = await columnDates(page);
  expect(dates).toHaveLength(28);
  // The Sunday of the week containing the pinned today (2026-07-22).
  expect(dates[0]).toBe("2026-07-19");
  expect(dates[27]).toBe("2026-08-15");
  // The order: Sunday, Monday, …, Saturday — repeated four times. The second
  // week starts on 2026-07-26, which is what makes this a statement about the
  // window's ORDER and not about one lucky date.
  expect(dates[7]).toBe("2026-07-26");
  expect(dates.map(weekday)).toEqual([
    0, 1, 2, 3, 4, 5, 6,
    0, 1, 2, 3, 4, 5, 6,
    0, 1, 2, 3, 4, 5, 6,
    0, 1, 2, 3, 4, 5, 6,
  ]);
});

test("009.1 sunday workspace: the weekend styling still marks Saturday and Sunday", async ({
  page,
}) => {
  // The weekend marker is decided by the day of the week, not by the column's
  // position, so it must not move when the window's first day does.
  await seedFixtures(page);
  await setWorkspaceWeekStart(page, "sunday");
  await page.goto("/prototype");

  const matrix = page.getByRole("grid", { name: MATRIX });
  await expect(matrix).toBeVisible();
  // 2026-07-25 is the Saturday of the first sunday-start week.
  await expect(matrix.locator("[role='columnheader'][data-date='2026-07-25']")).toHaveClass(
    /matrix-day-weekend/,
  );
  // 2026-07-24 is the Friday before it — not a weekend.
  await expect(matrix.locator("[role='columnheader'][data-date='2026-07-24']")).not.toHaveClass(
    /matrix-day-weekend/,
  );
});
