import { readFileSync } from "node:fs";
import path from "node:path";

import { itemSchema } from "@schedule-workbench/core";
import { expect, test, type Page } from "@playwright/test";

import { seedFixtures, setWorkspaceBoardFixture } from "./fixtures";

// 013.2 — moving a card, and the WIP limit.
//
// These are the pins for this unit's acceptance items 1 and 3–6; item 2's two
// counter-proofs and item 6's five stage paths live in
// `tests/core/stage-wip-limit.test.ts` and item 1's "no second item-write
// path" in `tests/harness/board-move-write-paths.test.ts`.
//
// NOTHING HERE COVERS 013.1's BEHAVIOUR: that unit's eleven pins stay in
// `web/e2e/board-view.spec.ts`, byte-identical, and this unit does not touch
// that file.
//
// THE PROOF SHAPE follows the house's rule for a "nothing else changed" claim
// (012.1's VH.1 lesson): TWO INDEPENDENT SIGNALS inside the window —
//   1. a MUTATING-REQUEST LOG armed before the gesture, which catches a
//      refused write that leaves no state trace at all; and
//   2. an EXHAUSTIVE field-set comparison of the item file on disk, with a
//      COVERAGE GUARD that reds if the item model grows a field the
//      comparison does not carry.
//
// THE CLOCK. The e2e harness pins the server's "today" at 2026-07-22, so every
// date below is a literal and no pin derives one from `today + n`.

/** The workspace's stages. `s-doing` is where the moved cards start. */
const STAGES = [
  { id: "s-ready", title: "准备", colorToken: "blue" },
  { id: "s-doing", title: "进行", colorToken: "green" },
  { id: "s-done", title: "收尾", colorToken: "purple" },
];

/** Two members whose ROLES differ — the board consults neither. */
const MEMBERS = [
  { id: "m-anna", name: "安", role: "admin" },
  { id: "m-bo", name: "博", role: "member" },
];

/** The item fields a move must NOT touch. */
const EXEMPT_FIELDS = ["stageId", "version", "updatedAt"];

function workspaceRoot(): string {
  const root = process.env.SCHEDULE_WORKBENCH_ROOT;
  if (!root) {
    throw new Error(
      "SCHEDULE_WORKBENCH_ROOT is unset — the e2e harness must isolate the data root",
    );
  }
  return root;
}

function itemFile(itemId: string): Record<string, unknown> {
  return JSON.parse(
    readFileSync(path.join(workspaceRoot(), "items", `${itemId}.json`), "utf8"),
  ) as Record<string, unknown>;
}

function workspaceFile(): { stages?: { id: string; wipLimit?: number }[] } {
  return JSON.parse(
    readFileSync(path.join(workspaceRoot(), "workspace.json"), "utf8"),
  ) as { stages?: { id: string; wipLimit?: number }[] };
}

/** One stage as it currently sits ON DISK — the undo path's only authority. */
function workspaceStage(id: string): { id: string; wipLimit?: number } | undefined {
  return workspaceFile().stages?.find((stage) => stage.id === id);
}

/** Open the board view; the FIRST statement is an assertion. */
async function openBoard(page: Page) {
  await page.goto("/prototype");
  const tab = page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "看板" });
  await expect(tab).toBeVisible();
  await tab.click();
  const region = page.getByRole("region", { name: "看板视图" });
  await expect(region).toBeVisible();
  return region;
}

interface MutatingRequest {
  method: string;
  url: string;
  body: Record<string, unknown> | null;
  /** The server's answer, once it arrives — a REFUSED write is caught here. */
  status?: number;
}

/**
 * Arm the mutating-request log BEFORE the interaction. Every write the app
 * sends to the item surface is recorded with its parsed body, so a REFUSED or
 * unexpected write is caught even when the state on disk never moves.
 */
function armItemWrites(page: Page): MutatingRequest[] {
  const log: MutatingRequest[] = [];
  const pending = new Map<unknown, MutatingRequest>();
  page.on("request", (request) => {
    if (!request.url().includes("/api/items")) return;
    if (request.method() === "GET") return;
    const raw = request.postData();
    const body = raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    const entry: MutatingRequest = { method: request.method(), url: request.url(), body };
    pending.set(request, entry);
    log.push(entry);
  });
  page.on("response", (response) => {
    const entry = pending.get(response.request());
    if (entry) entry.status = response.status();
  });
  return log;
}

/** The centre of an element's box, or a thrown error when it has none. */
async function center(locator: ReturnType<Page["locator"]>): Promise<{ x: number; y: number }> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("element has no bounding box");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * Bring a column into view. The board's scrollport holds every column, and at
 * the default viewport the FOURTH one (未归类) starts off-screen — a pointer
 * cannot be moved to a coordinate outside the viewport, so the drag would
 * silently resolve to nothing.
 */
async function revealColumn(columnHead: ReturnType<Page["locator"]>): Promise<void> {
  await columnHead.scrollIntoViewIfNeeded();
}

/** Drag a card onto a column's header band, with a slow intermediate move. */
async function dragCardToColumn(
  page: Page,
  card: ReturnType<Page["locator"]>,
  columnHead: ReturnType<Page["locator"]>,
): Promise<void> {
  await revealColumn(columnHead);
  const from = await center(card);
  const to = await center(columnHead);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
}

// ---------------------------------------------------------------------------
// Acceptance item 1 — a move writes ONLY stageId, through the existing route.
// ---------------------------------------------------------------------------

test("013.2 a move writes only stageId: one PUT to the existing item route, and every other field is unchanged", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [
      {
        id: "n1",
        patch: {
          stageId: "s-doing",
          assigneeId: "m-anna",
          // The fields a wrong write path silently strips.
          timelineRank: "2026-07-20#2",
          estimatedMinutes: 90,
          actualMinutes: 30,
          endsDate: "2026-07-25",
          plainDate: "2026-07-22",
          status: "in_progress",
          kind: "task",
          title: "Move me",
        },
      },
    ],
  });
  const region = await openBoard(page);

  const card = region.locator('[data-item-id="n1"]');
  await expect(card).toHaveCount(1);
  // The card starts in the middle column.
  await expect(region.locator('[data-column-id="s-doing"] [data-item-id="n1"]')).toHaveCount(1);

  const before = itemFile("n1");
  // Non-vacuity: the compared record really is a populated one.
  expect(Object.keys(before).length).toBeGreaterThan(10);

  const writes = armItemWrites(page);
  await dragCardToColumn(
    page,
    card,
    region.locator('[data-testid="board-column-head"][data-column-id="s-done"]'),
  );

  // SIGNAL 1 — the write: ONE mutating request, the EXISTING route's shape,
  // and a body that names stageId and NOTHING else.
  await expect.poll(() => writes.length, { timeout: 10000 }).toBe(1);
  expect(writes[0]?.method).toBe("PUT");
  expect(writes[0]?.url.endsWith("/api/items/n1")).toBe(true);
  expect(Object.keys(writes[0]?.body ?? {})).toEqual(["stageId"]);
  expect(writes[0]?.body?.stageId).toBe("s-done");

  // …and it LANDED: the server answered 200 (a refusal is caught HERE, not by
  // the optimistic UI), and the record on disk carries the new stage.
  await expect.poll(() => writes[0]?.status, { timeout: 10000 }).toBe(200);
  await expect.poll(() => itemFile("n1").stageId, { timeout: 10000 }).toBe("s-done");
  await expect(region.locator('[data-column-id="s-done"] [data-item-id="n1"]')).toHaveCount(1);

  // SIGNAL 2 — the record on disk: exhaustive, with a coverage guard.
  const after = itemFile("n1");
  const compared = Object.keys(before).filter((key) => !EXEMPT_FIELDS.includes(key));
  // COVERAGE GUARD. Every field of the item model is either compared here or
  // exempted by name — so this asserts exactly WHICH model fields the record
  // does not carry (the two optional wall-clock ends, absent on a `task` with
  // a multi-day span). A model that grows a field the fixture does not set
  // appears in THIS list and reds the pin; the key-set equality below then
  // proves the absent ones stayed absent on both sides.
  const missingFromRecord = Object.keys(itemSchema.shape).filter(
    (key) => !EXEMPT_FIELDS.includes(key) && !(key in before),
  );
  expect(missingFromRecord).toEqual(["startsAt", "endsAt"]);
  // No field appears or disappears, and every compared field is byte-equal.
  expect(Object.keys(after).sort()).toEqual(Object.keys(before).sort());
  for (const key of compared) {
    expect({ key, value: after[key] }).toEqual({ key, value: before[key] });
  }
  // The three exempted fields moved by exactly the one write.
  expect(after.stageId).toBe("s-done");
  expect(after.version).toBe((before.version as number) + 1);
  expect(after.updatedAt).not.toBe(before.updatedAt);

  // A drop onto the card's OWN column writes nothing at all.
  const writesAfterMove = writes.length;
  await dragCardToColumn(
    page,
    region.locator('[data-item-id="n1"]'),
    region.locator('[data-testid="board-column-head"][data-column-id="s-done"]'),
  );
  await page.waitForTimeout(400);
  expect(writes.length).toBe(writesAfterMove);
});

// ---------------------------------------------------------------------------
// Acceptance item 3 — pointer AND keyboard, landing resolved from the live DOM.
// ---------------------------------------------------------------------------

test("013.2 the pointer's landing preview IS where the drop lands, and it comes from the live DOM", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [{ id: "n1", patch: { stageId: "s-doing" } }],
  });
  const region = await openBoard(page);
  const card = region.locator('[data-item-id="n1"]');
  await expect(card).toHaveCount(1);

  const writes = armItemWrites(page);
  const from = await center(card);
  const to = await center(region.locator('[data-testid="board-column-head"][data-column-id="s-done"]'));

  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  // Move in steps so the preview is computed on a live pointer, not on the
  // release point.
  await page.mouse.move(to.x, to.y, { steps: 12 });

  // The preview marks the column the pointer is OVER — not the column the
  // card came from, and not a one-render-stale one.
  const marked = region.locator('[data-board-drop-target="true"]');
  await expect(marked).toHaveCount(1);
  await expect(marked).toHaveAttribute("data-column-id", "s-done");

  await page.mouse.up();

  // The drop commits the SAME landing the preview showed, and the preview
  // clears itself.
  await expect(region.locator('[data-column-id="s-done"] [data-item-id="n1"]')).toHaveCount(1);
  await expect(region.locator('[data-board-drop-target="true"]')).toHaveCount(0);
  await expect.poll(() => writes.length, { timeout: 10000 }).toBe(1);
  expect(writes[0]?.body).toEqual({ stageId: "s-done" });
});

test("013.2 the keyboard moves a card: pick up, step the live column order, drop", async ({ page }) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [{ id: "n1", patch: { stageId: "s-ready" } }],
  });
  const region = await openBoard(page);
  const card = region.locator('[data-item-id="n1"]');
  await expect(card).toHaveCount(1);

  const writes = armItemWrites(page);

  await card.focus();
  // Pick the card up: the preview names the card's OWN column first.
  await card.press(" ");
  const marked = region.locator('[data-board-drop-target="true"]');
  await expect(marked).toHaveCount(1);
  await expect(marked).toHaveAttribute("data-column-id", "s-ready");

  // Two steps right along the board's OWN column order: 准备 → 进行 → 收尾.
  await card.press("ArrowRight");
  await expect(marked).toHaveAttribute("data-column-id", "s-doing");
  await card.press("ArrowRight");
  await expect(marked).toHaveAttribute("data-column-id", "s-done");

  // Escape cancels: no write, no move, and the preview is gone.
  await card.press("Escape");
  await expect(region.locator('[data-board-drop-target="true"]')).toHaveCount(0);
  await page.waitForTimeout(300);
  expect(writes.length).toBe(0);
  await expect(region.locator('[data-column-id="s-ready"] [data-item-id="n1"]')).toHaveCount(1);

  // Pick up again, step once, and drop.
  await card.press(" ");
  await card.press("ArrowRight");
  await card.press(" ");
  await expect(region.locator('[data-column-id="s-doing"] [data-item-id="n1"]')).toHaveCount(1);
  await expect.poll(() => writes.length, { timeout: 10000 }).toBe(1);
  expect(writes[0]?.body).toEqual({ stageId: "s-doing" });
  await expect.poll(() => writes[0]?.status, { timeout: 10000 }).toBe(200);
  await expect.poll(() => itemFile("n1").stageId, { timeout: 10000 }).toBe("s-doing");
});

test("013.2 a card can be moved into the catch-all column, which clears its stage", async ({ page }) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [{ id: "n1", patch: { stageId: "s-doing" } }],
  });
  const region = await openBoard(page);
  const card = region.locator('[data-item-id="n1"]');
  await expect(card).toHaveCount(1);

  const writes = armItemWrites(page);
  await dragCardToColumn(
    page,
    card,
    region.locator('[data-testid="board-column-head"][data-column-kind="unclassified"]'),
  );

  await expect.poll(() => writes.length, { timeout: 10000 }).toBe(1);
  // The write still names stageId ALONE — as an explicit null.
  expect(Object.keys(writes[0]?.body ?? {})).toEqual(["stageId"]);
  expect(writes[0]?.body?.stageId).toBeNull();

  await expect.poll(() => writes[0]?.status, { timeout: 10000 }).toBe(200);
  await expect.poll(() => "stageId" in itemFile("n1"), { timeout: 10000 }).toBe(false);
  const after = itemFile("n1");
  expect("stageId" in after).toBe(false);
  await expect(
    region.locator('[data-column-kind="unclassified"] [data-item-id="n1"]'),
  ).toHaveCount(1);
});

test("013.2 a card move is undoable, through the existing undo stack", async ({ page }) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [{ id: "n1", patch: { stageId: "s-doing" } }],
  });
  const region = await openBoard(page);
  const card = region.locator('[data-item-id="n1"]');
  await expect(card).toHaveCount(1);

  await dragCardToColumn(
    page,
    card,
    region.locator('[data-testid="board-column-head"][data-column-id="s-done"]'),
  );
  await expect(region.locator('[data-column-id="s-done"] [data-item-id="n1"]')).toHaveCount(1);
  await expect.poll(() => itemFile("n1").stageId).toBe("s-done");

  await page.keyboard.press("ControlOrMeta+z");
  await expect(region.locator('[data-column-id="s-doing"] [data-item-id="n1"]')).toHaveCount(1);
  await expect.poll(() => itemFile("n1").stageId).toBe("s-doing");
});

// ---------------------------------------------------------------------------
// Acceptance item 4 — column order changes ONLY through the existing moveStage.
// ---------------------------------------------------------------------------

test("013.2 the board adds no ordering mechanism, and a reorder goes through the existing stage service", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [{ id: "n1", patch: { stageId: "s-doing" } }],
  });
  const region = await openBoard(page);
  const heads = region.getByTestId("board-column-head");
  await expect(heads).toHaveCount(STAGES.length + 1);

  // The board offers NO control of its own — no reorder button, no menu.
  await expect(region.getByRole("button")).toHaveCount(0);

  const writes = armItemWrites(page);
  const orderBefore = workspaceFile().stages?.map((stage) => stage.id);
  expect(orderBefore).toEqual(["s-ready", "s-doing", "s-done"]);

  // The reorder is the EXISTING stage surface's 上移 — the existing moveStage.
  await page.getByRole("button", { name: "阶段" }).click();
  const manager = page.getByRole("dialog", { name: "阶段管理" });
  await manager.getByRole("button", { name: "上移 进行" }).click();
  await expect(heads.nth(0)).toContainText("进行");

  // …and the WORKSPACE's own stage array is what changed.
  expect(workspaceFile().stages?.map((stage) => stage.id)).toEqual([
    "s-doing",
    "s-ready",
    "s-done",
  ]);
  // A reorder is a workspace write, never an item write.
  await page.waitForTimeout(300);
  expect(writes).toEqual([]);
});

// ---------------------------------------------------------------------------
// Acceptance items 4 and 5 — the ONE optional stage field, and its emphasis.
// ---------------------------------------------------------------------------

test("013.2 a stage without wipLimit renders exactly as 013.1 rendered, and an over-limit column is emphasised", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [
      { id: "n1", patch: { stageId: "s-doing" } },
      { id: "n3", patch: { stageId: "s-doing" } },
    ],
  });
  const region = await openBoard(page);
  const head = (columnId: string) =>
    region.locator(`[data-testid="board-column-head"][data-column-id="${columnId}"]`);

  // ABSENT means "no limit": the header is the count and NOTHING else, exactly
  // as 013.1's pin asserts it.
  await expect(head("s-doing")).toHaveText("进行 2 项");
  await expect(head("s-doing")).toHaveAttribute("data-over-limit", "false");
  // A column with many items and no limit is NOT emphasised.
  await expect(head("s-ready")).toHaveAttribute("data-over-limit", "false");

  // The limit is set through the EXISTING stage route — no new route. The value
  // is set to the column's OWN count, so the boundary is the one under test:
  // "over the limit" is STRICTLY greater, and equality must not emphasise.
  const set = await page.request.put("/api/stages/s-doing", { data: { wipLimit: 2 } });
  expect(set.status()).toBe(200);
  await page.reload();
  await expect(page.getByRole("region", { name: "看板视图" })).toBeVisible();
  // Equal to the limit is NOT over it — the count and the limit agree here.
  await expect(head("s-doing")).toContainText("上限 2");
  await expect(head("s-doing")).toHaveCount(1);
  await expect(head("s-doing")).toHaveAttribute("data-over-limit", "false");
  // The field is on disk and schemaVersion is untouched.
  expect(workspaceFile().stages?.find((stage) => stage.id === "s-doing")?.wipLimit).toBe(2);
  const workspaceRaw = JSON.parse(
    readFileSync(path.join(workspaceRoot(), "workspace.json"), "utf8"),
  ) as { schemaVersion: number };
  expect(workspaceRaw.schemaVersion).toBe(1);

  // Over the limit: emphasised.
  const over = await page.request.put("/api/stages/s-doing", { data: { wipLimit: 1 } });
  expect(over.status()).toBe(200);
  await page.reload();
  await expect(page.getByRole("region", { name: "看板视图" })).toBeVisible();
  await expect(head("s-doing")).toHaveAttribute("data-over-limit", "true");
  await expect(head("s-doing")).toContainText("超出上限");
  // The emphasised column still SHOWS every card: nothing is enforced.
  await expect(region.locator('[data-column-id="s-doing"] [data-testid="board-card"]')).toHaveCount(2);

  // A column with no limit stays unemphasised even while its neighbour is not.
  await expect(head("s-ready")).toHaveAttribute("data-over-limit", "false");
  await expect(head("s-ready")).toHaveText("准备 0 项");

  // Clearing the limit removes the FIELD and restores 013.1's rendering.
  const cleared = await page.request.put("/api/stages/s-doing", { data: { wipLimit: null } });
  expect(cleared.status()).toBe(200);
  await page.reload();
  await expect(page.getByRole("region", { name: "看板视图" })).toBeVisible();
  await expect(head("s-doing")).toHaveText("进行 2 项");
  await expect(head("s-doing")).toHaveAttribute("data-over-limit", "false");
  const stage = workspaceFile().stages?.find((candidate) => candidate.id === "s-doing");
  expect(stage !== undefined && "wipLimit" in stage).toBe(false);
});

test("013.2 an invalid wipLimit is rejected and the stored stage is unchanged", async ({ page }) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, { stages: STAGES, members: MEMBERS });
  await openBoard(page);

  // A positive integer only — 0, a fraction and a string are all refused.
  for (const invalid of [0, -1, 1.5, "2"]) {
    const response = await page.request.put("/api/stages/s-doing", {
      data: { wipLimit: invalid },
    });
    expect(response.status()).toBe(400);
  }
  const stage = workspaceFile().stages?.find((candidate) => candidate.id === "s-doing");
  expect(stage !== undefined && "wipLimit" in stage).toBe(false);

  // The valid value DOES land — otherwise the rejections above prove nothing
  // about the parser.
  const valid = await page.request.put("/api/stages/s-doing", { data: { wipLimit: 2 } });
  expect(valid.status()).toBe(200);
  expect(workspaceFile().stages?.find((candidate) => candidate.id === "s-doing")?.wipLimit).toBe(2);
});

test("013.2 the EXISTING 阶段 surface sets and clears the limit", async ({ page }) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [
      { id: "n1", patch: { stageId: "s-doing" } },
      { id: "n3", patch: { stageId: "s-doing" } },
    ],
  });
  const region = await openBoard(page);
  const head = region.locator('[data-testid="board-column-head"][data-column-id="s-doing"]');
  await expect(head).toHaveText("进行 2 项");

  await page.getByRole("button", { name: "阶段" }).click();
  const manager = page.getByRole("dialog", { name: "阶段管理" });
  const limit = manager.getByLabel("上限 进行");
  // RED lands here on a tree without the field: the surface has no limit input.
  await expect(limit).toHaveCount(1);

  // SET through the surface: the column goes over its limit and is emphasised.
  await limit.fill("1");
  await limit.press("Enter");
  await expect(head).toHaveAttribute("data-over-limit", "true");
  await expect
    .poll(() => workspaceFile().stages?.find((stage) => stage.id === "s-doing")?.wipLimit)
    .toBe(1);

  // CLEAR through the surface: an empty field means "no limit".
  await limit.fill("");
  await limit.press("Enter");
  await expect(head).toHaveText("进行 2 项");
  await expect(head).toHaveAttribute("data-over-limit", "false");
  await expect
    .poll(() => {
      const stage = workspaceFile().stages?.find((candidate) => candidate.id === "s-doing");
      return stage !== undefined && "wipLimit" in stage;
    })
    .toBe(false);
});

test("013.2 deleting a stage and undoing restores its WIP limit, on disk and after a reload", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: STAGES,
    members: MEMBERS,
    items: [
      { id: "n1", patch: { stageId: "s-doing" } },
      { id: "n3", patch: { stageId: "s-doing" } },
    ],
  });
  const region = await openBoard(page);
  const head = region.locator('[data-testid="board-column-head"][data-column-id="s-doing"]');
  await expect(head).toHaveText("进行 2 项");
  await expect(head).toHaveAttribute("data-over-limit", "false");

  // 1. SET the limit through the EXISTING 阶段 surface.
  await page.getByRole("button", { name: "阶段" }).click();
  const manager = page.getByRole("dialog", { name: "阶段管理" });
  const limit = manager.getByLabel("上限 进行");
  await limit.fill("1");
  await limit.press("Enter");
  await expect(head).toHaveAttribute("data-over-limit", "true");
  await expect.poll(() => workspaceStage("s-doing")?.wipLimit).toBe(1);

  // 2. DELETE the stage — the cascade clears both cards' stageId.
  await manager.getByRole("button", { name: "删除 进行" }).click();
  await expect.poll(() => workspaceStage("s-doing")).toBeUndefined();
  await page.keyboard.press("Escape");

  // 3. UNDO — the existing stack's `stage-delete` restore, which recreates the
  //    stage from the SNAPSHOT the delete recorded.
  await page.getByRole("button", { name: "撤销", exact: true }).click();
  await expect.poll(() => workspaceStage("s-doing")).toBeDefined();
  // The restore re-assigns every card the cascade cleared, ONE write per card,
  // after the stage is back. Wait for BOTH before navigating: a navigation
  // aborts an in-flight write, and then the reload would recount a column the
  // undo had not finished rebuilding — a flake, not a product fact.
  await expect
    .poll(() => [itemFile("n1").stageId, itemFile("n3").stageId])
    .toEqual(["s-doing", "s-doing"]);

  // THE PIN, first half: the restore carried the recorded limit ONTO DISK.
  // Without it the field is gone while the client still draws it, and the loss
  // only becomes visible on the next read of the file.
  expect(workspaceStage("s-doing")?.wipLimit).toBe(1);

  // THE PIN, second half: a RELOAD renders from that disk value — two cards in
  // a column whose recorded limit is 1. `openBoard` re-navigates, so every
  // number below comes from the file, not from the client that undid.
  const reloaded = await openBoard(page);
  const headAfterReload = reloaded.locator(
    '[data-testid="board-column-head"][data-column-id="s-doing"]',
  );
  // The header is the count AND, once a limit exists, the limit and the
  // emphasis — so this one string proves all three came back from the file.
  await expect(headAfterReload).toHaveText("进行 2 项 · 上限 1 · 超出上限");
  await expect(headAfterReload).toHaveAttribute("data-over-limit", "true");
});
