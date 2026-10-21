import { expect, test } from "@playwright/test";

import { seedFixtures } from "./fixtures";

// 010.1: the workspace's week start becomes writable. Until now every way a
// workspace came into existence hardcoded `weekStart: "monday"`
// (api/state, api/seed-fixtures, the CLI), so the Sunday week start that 008.2
// and 009 made correct could not be produced at all.

test.beforeEach(async ({ page }) => {
  await seedFixtures(page);
});

// This spec writes workspace-level state, so it restores the seeded workspace
// after every test — a leaked sunday week start would otherwise reach the
// specs that run after it.
test.afterEach(async ({ page }) => {
  await seedFixtures(page);
});

async function storedWeekStart(page: import("@playwright/test").Page): Promise<string> {
  const state = (await (await page.request.get("/api/state")).json()) as {
    workspace: { weekStart?: string };
  };
  return state.workspace.weekStart ?? "";
}

test("010.1 week start: the write path stores the week start and the state reports it", async ({
  page,
}) => {
  const patched = await page.request.patch("/api/workspace", {
    data: { weekStart: "sunday" },
  });
  expect(patched.status()).toBe(200);

  expect(await storedWeekStart(page)).toBe("sunday");
});

test("010.1 week start: an invalid week start is rejected and nothing is written", async ({
  page,
}) => {
  // A valid write first, so "nothing is written" means "the rejected write did
  // not clobber the value that was there".
  const accepted = await page.request.patch("/api/workspace", {
    data: { weekStart: "sunday" },
  });
  expect(accepted.status()).toBe(200);

  const rejected = await page.request.patch("/api/workspace", {
    data: { weekStart: "saturday" },
  });
  expect(rejected.status()).toBe(400);
  // The error names the offending field, so a client can tell WHICH value was
  // rejected instead of only that the body was refused.
  const body = (await rejected.json()) as { error?: string };
  expect(body.error ?? "").toContain("weekStart");

  expect(await storedWeekStart(page)).toBe("sunday");
});
