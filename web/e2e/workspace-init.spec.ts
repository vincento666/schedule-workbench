import { expect, test } from "@playwright/test";

test("003.2 workspace init: a fresh default workspace shows an empty state", async ({
  page,
}) => {
  await page.request.post("/api/clear-workspace");
  await page.goto("/prototype");

  // The matrix header still renders.
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();

  // Empty-state message. The "New project" CTA arrives in 003.3.
  await expect(page.getByText("还没有项目")).toBeVisible();
});
