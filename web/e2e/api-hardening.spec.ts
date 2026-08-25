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

test("004.12 api consistency: items POST core schema rejection returns 400, not 500", async ({
  page,
}) => {
  await seedFixtures(page);

  // endsAt before startsAt passes the route's HH:mm check but fails the core
  // schema refinement — putItem throws, and the route must map that to 400.
  const res = await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "Backwards block",
      kind: "time_block",
      plainDate: "2026-07-24",
      startsAt: "10:00",
      endsAt: "09:00",
    },
  });
  expect(res.status()).toBe(400);
});

test("004.12 api consistency: items PUT passes through ZodError messages only", async ({
  page,
}) => {
  await seedFixtures(page);

  const res = await page.request.put("/api/items/n1", {
    data: { kind: "time_block", startsAt: "10:00", endsAt: "09:00" },
  });
  expect(res.status()).toBe(400);
  const body = (await res.json()) as { error: string };
  // The core validation message reaches the client; no server internals.
  expect(body.error.length).toBeGreaterThan(0);
  expect(body.error).not.toMatch(/\/Users\//);
});

test("004.12 api consistency: items POST rejects an invalid stageId with 400", async ({
  page,
}) => {
  await seedFixtures(page);

  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", title: "Bad stage", kind: "task", stageId: "../bad" },
  });
  expect(res.status()).toBe(400);
});

test("004.12 api consistency: stages POST rejects an invalid explicit id with 400", async ({
  page,
}) => {
  await seedFixtures(page);

  const res = await page.request.post("/api/stages", {
    data: { id: "bad id!", title: "S", colorToken: "red" },
  });
  expect(res.status()).toBe(400);
});
