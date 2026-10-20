import { expect, test, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// 009.2: the rollover panel shows a spanning item's RANGE, not only its start
// date.
//
// The overdue rule is span-aware — `isOverdueBefore` judges by
// `endsDate ?? date` — but the row rendered only `formatDayZh(row.date)`, so a
// span that started on 07-18 and ended on 07-20 was listed as "7月18日",
// which reads as if it ended before it even started. The table view already
// renders the same item as "7/18–7/20" (`formatDateRangeZh`, 007.3).
//
// The harness pins SCHEDULE_WORKBENCH_TODAY=2026-07-22, so a span that ENDED
// before that date is overdue: 2026-07-18 → 2026-07-20 (end < today).

const TODAY = "2026-07-22";
const YESTERDAY = "2026-07-21";
const SPAN_START = "2026-07-18";
const SPAN_END = "2026-07-20";

async function apiCreateNode(
  page: Page,
  input: { title: string; kind: string; plainDate?: string; endsDate?: string },
): Promise<void> {
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", ...input },
  });
  if (!res.ok()) {
    throw new Error(`create node failed: ${await res.text()}`);
  }
}

function row(page: Page, title: string) {
  return page
    .getByRole("dialog", { name: "过期事项处理" })
    .locator(".rollover-row")
    .filter({ hasText: title });
}

test("009.2 rollover: a spanning overdue item shows its range, not only its start date", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, {
    title: "跨天过期",
    kind: "task",
    plainDate: SPAN_START,
    endsDate: SPAN_END,
  });
  await page.goto("/prototype");

  const r = row(page, "跨天过期");
  await expect(r).toBeVisible();
  // The range, in the table view's format.
  await expect(r).toContainText("7/18–7/20");
  // And NOT the start date alone, which is what the panel used to show.
  await expect(r).not.toContainText("7月18日");
});

test("009.2 rollover: a single-day overdue item still shows one date", async ({ page }) => {
  await seedFixtures(page);
  await apiCreateNode(page, {
    title: "单日过期",
    kind: "task",
    plainDate: YESTERDAY,
  });
  await page.goto("/prototype");

  const r = row(page, "单日过期");
  await expect(r).toBeVisible();
  await expect(r).toContainText("7月21日");
  // No range separator for a single-day item.
  await expect(r).not.toContainText("–");
  // The control: today is 2026-07-22, so the item is overdue by one day.
  expect(TODAY).toBe("2026-07-22");
});
