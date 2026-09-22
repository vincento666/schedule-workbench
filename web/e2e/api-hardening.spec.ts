import { expect, test, type Page } from "@playwright/test";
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

interface EndsDateStateItem {
  id: string;
  endsDate?: string;
}

async function stateEndsDate(
  page: Page,
  itemId: string,
): Promise<string | undefined> {
  const res = await page.request.get("/api/state");
  const body = (await res.json()) as { items: EndsDateStateItem[] };
  return body.items.find((i) => i.id === itemId)?.endsDate;
}

test("007.1 endsDate: POST a task with endsDate persists it", async ({ page }) => {
  await seedFixtures(page);

  const res = await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "跨天任务",
      kind: "task",
      plainDate: "2026-07-24",
      endsDate: "2026-07-27",
    },
  });
  expect(res.status()).toBe(201);
  const body = (await res.json()) as { item: { id: string; endsDate?: string } };
  expect(body.item.endsDate).toBe("2026-07-27");
  expect(await stateEndsDate(page, body.item.id)).toBe("2026-07-27");
});

test("007.1 endsDate: PUT sets endsDate and explicit null clears it", async ({ page }) => {
  await seedFixtures(page);

  const set = await page.request.put("/api/items/n2", {
    data: { endsDate: "2026-07-29" },
  });
  expect(set.status()).toBe(200);
  expect(await stateEndsDate(page, "n2")).toBe("2026-07-29");

  const clear = await page.request.put("/api/items/n2", {
    data: { endsDate: null },
  });
  expect(clear.status()).toBe(200);
  expect(await stateEndsDate(page, "n2")).toBeUndefined();
});

test("007.1 endsDate: time_block rejects endsDate with 400 (POST and PUT)", async ({ page }) => {
  await seedFixtures(page);

  const post = await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "跨天块",
      kind: "time_block",
      plainDate: "2026-07-24",
      endsDate: "2026-07-25",
    },
  });
  expect(post.status()).toBe(400);

  // n4 is the seeded time_block.
  const put = await page.request.put("/api/items/n4", {
    data: { endsDate: "2026-07-31" },
  });
  expect(put.status()).toBe(400);
});

test("007.1 endsDate: endsDate before plainDate is rejected with 400", async ({ page }) => {
  await seedFixtures(page);

  const post = await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "倒置区间",
      kind: "task",
      plainDate: "2026-07-24",
      endsDate: "2026-07-23",
    },
  });
  expect(post.status()).toBe(400);

  // n2 has plainDate 2026-07-27.
  const put = await page.request.put("/api/items/n2", {
    data: { endsDate: "2026-07-26" },
  });
  expect(put.status()).toBe(400);
  expect(await stateEndsDate(page, "n2")).toBeUndefined();
});

test("007.1 endsDate: an unrelated title edit preserves endsDate (PUT carry-forward)", async ({
  page,
}) => {
  await seedFixtures(page);

  const set = await page.request.put("/api/items/n2", {
    data: { endsDate: "2026-07-29" },
  });
  expect(set.status()).toBe(200);
  expect(await stateEndsDate(page, "n2")).toBe("2026-07-29");

  // Edit an UNRELATED field (title); the rebuild must carry endsDate forward.
  const edit = await page.request.put("/api/items/n2", {
    data: { title: "Build matrix v2" },
  });
  expect(edit.status()).toBe(200);

  const res = await page.request.get("/api/state");
  const body = (await res.json()) as { items: (EndsDateStateItem & { title: string })[] };
  const item = body.items.find((i) => i.id === "n2");
  expect(item?.title).toBe("Build matrix v2");
  expect(item?.endsDate).toBe("2026-07-29");
});

test("007.1 endsDate: POST with endsDate but no plainDate is rejected with 400", async ({
  page,
}) => {
  await seedFixtures(page);

  // endsDate requires plainDate (core schema refinement) — the route maps the
  // ZodError to 400, never a silent 201.
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", title: "无起点跨度", kind: "task", endsDate: "2026-07-27" },
  });
  expect(res.status()).toBe(400);
});
