import { test, type Page } from "@playwright/test";

// 009.1: one source for the week-start type. `week-start.ts` has no
// dependencies, so importing the type from it here is safe.
import type { WeekStart } from "../app/lib/week-start";

export async function seedFixtures(page: Page): Promise<void> {
  const response = await page.request.post("/api/seed-fixtures");
  if (!response.ok()) {
    throw new Error(`seed-fixtures failed: ${await response.text()}`);
  }
}

/**
 * 009.1: set the workspace's week start through the public import seam —
 * export the workspace, flip the field, import it back. There was deliberately
 * no settings UI when this helper was written, so it was the only way a
 * workspace could carry a week start other than the seeded default. Shared by
 * the 008.2 view-consistency spec and the 009.1 matrix spec.
 *
 * 010.2: the settings popover now offers 周起始, so the app itself can change
 * the week start — but this helper stays the right seam for those two specs:
 * they set the workspace up FRONT, without opening the popover, and they need
 * the value in place before the view is rendered.
 */
export async function setWorkspaceWeekStart(
  page: Page,
  weekStart: WeekStart,
): Promise<void> {
  const exported = (await (await page.request.get("/api/export")).json()) as {
    workspace: { weekStart?: string };
    projects: unknown[];
    items: unknown[];
  };
  exported.workspace.weekStart = weekStart;
  const response = await page.request.post("/api/import", { data: exported });
  if (!response.ok()) {
    throw new Error(`import failed: ${await response.text()}`);
  }
}

/**
 * 013.1: prepare a workspace for the board through the PUBLIC import seam —
 * export the workspace, flip the fields, import it back.
 *
 * 012.1 shipped the team dimension WITHOUT a user-visible member surface (the
 * core service exports `setMembers`, but nothing calls it), so this seam is the
 * only way a test can give a workspace stages, SEVERAL members, a dangling
 * `stageId` or a dangling `assigneeId`. The item route only pattern-checks
 * `stageId`, so a dangling one is writable there too — but the import seam
 * writes several fields in ONE pass, which is what the board's fixtures need.
 *
 * A patch value of `undefined` REMOVES the field: JSON drops the key, and the
 * item schema has no null for `plainDate`.
 */
export async function setWorkspaceBoardFixture(
  page: Page,
  options: {
    stages?: { id: string; title: string; colorToken: string }[];
    members?: { id: string; name: string; role: string; agent?: boolean }[];
    items?: { id: string; patch: Record<string, unknown> }[];
  },
): Promise<void> {
  const exported = (await (await page.request.get("/api/export")).json()) as {
    workspace: { stages?: unknown[]; members?: unknown[] };
    projects: unknown[];
    items: Record<string, unknown>[];
  };
  if (options.stages) exported.workspace.stages = options.stages;
  if (options.members) exported.workspace.members = options.members;
  for (const { id, patch } of options.items ?? []) {
    const item = exported.items.find((candidate) => candidate.id === id);
    if (!item) throw new Error(`item not found in the export: ${id}`);
    Object.assign(item, patch);
  }
  const response = await page.request.post("/api/import", { data: exported });
  if (!response.ok()) {
    throw new Error(`import failed: ${await response.text()}`);
  }
}

/**
 * Real-clock midnight guard (006.4a hardening; conditional-skip precedent:
 * the focus-timer ended-block test). Tests that derive node dates from the
 * real local clock and then assert against a client-rendered view break when
 * local midnight falls between the two steps — skip the last `windowMinutes`
 * before midnight.
 */
export function skipIfNearLocalMidnight(windowMinutes = 10): void {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  test.skip(
    minutes >= 24 * 60 - windowMinutes,
    "too close to local midnight for real-clock dates",
  );
}

export async function dragTo(
  page: Page,
  from: { x: number; y: number; width: number; height: number },
  to: { x: number; y: number; width: number; height: number },
): Promise<void> {
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
}

/**
 * Scroll the matrix so the column for `date` sits right after the sticky
 * 160px rowheader — scrollIntoViewIfNeeded alone can leave the source cell
 * underneath the rowheader, where pointer drags cannot start.
 */
export async function scrollMatrixColumnIntoView(page: Page, date: string): Promise<void> {
  // State loads async via /api/state — wait for the cell to exist first.
  await page
    .locator(
      `[role="grid"][aria-label="日程矩阵"] [role="gridcell"][data-date="${date}"]`,
    )
    .first()
    .waitFor({ state: "attached" });
  await page.evaluate((d) => {
    const matrix = document.querySelector('[role="grid"][aria-label="日程矩阵"]');
    const cell = matrix?.querySelector(`[role="gridcell"][data-date="${d}"]`);
    if (!matrix || !cell) return;
    const mRect = matrix.getBoundingClientRect();
    const cRect = cell.getBoundingClientRect();
    matrix.scrollLeft += cRect.left - mRect.left - 168;
  }, date);
}
