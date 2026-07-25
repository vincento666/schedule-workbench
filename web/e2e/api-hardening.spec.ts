import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("003.9 api hardening: traversal-encoded item ids are rejected with 400", async ({
  page,
}) => {
  await seedFixtures(page);

  // "..%2Fworkspace" decodes to "../workspace" — must never reach the filesystem.
  const put = await page.request.put("/api/items/..%2Fworkspace", {
    data: { projectId: "alpha", plainDate: "2026-07-24" },
  });
  expect(put.status()).toBe(400);

  const del = await page.request.delete("/api/items/..%2Fworkspace");
  expect(del.status()).toBe(400);

  // workspace.json must still exist and be served (state endpoint works).
  const state = await page.request.get("/api/state");
  expect(state.ok()).toBeTruthy();
});

test("003.9 api hardening: non-conforming item ids are rejected with 400", async ({ page }) => {
  await seedFixtures(page);

  const put = await page.request.put("/api/items/bad id!", {
    data: { projectId: "alpha", plainDate: "2026-07-24" },
  });
  expect(put.status()).toBe(400);

  const del = await page.request.delete("/api/items/bad%20id!");
  expect(del.status()).toBe(400);
});
