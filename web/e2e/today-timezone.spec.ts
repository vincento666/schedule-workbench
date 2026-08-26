import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// The e2e harness always runs with its own throwaway data root (set in
// playwright.config.ts for both the server and the test process). Never fall
// back to the user's .local-data/default-workspace: three incidents of e2e
// writes landing there prompted this fail-fast (004.UAT R3 item 9).
function workspaceJsonPath(): string {
  const root = process.env.SCHEDULE_WORKBENCH_ROOT;
  if (!root) {
    throw new Error(
      "e2e must run with SCHEDULE_WORKBENCH_ROOT set — never fall back to default-workspace",
    );
  }
  return resolve(root, "workspace.json");
}

test("004.12 today: /api/state today and rangeStart follow the workspace time zone, not UTC", async ({
  page,
}) => {
  await seedFixtures(page);
  // The reference clock is pinned to 2026-07-22T00:00:00Z (webServer env
  // SCHEDULE_WORKBENCH_TODAY). In America/Los_Angeles that instant is still
  // 2026-07-21 17:00, so the local day differs from the UTC day — that is
  // what makes this test discriminate local-today from UTC-today.
  const path = workspaceJsonPath();
  const workspace = JSON.parse(await readFile(path, "utf8")) as {
    defaultTimeZone?: string;
  };
  workspace.defaultTimeZone = "America/Los_Angeles";
  await writeFile(path, `${JSON.stringify(workspace, null, 2)}\n`);

  const response = await page.request.get("/api/state");
  expect(response.ok()).toBe(true);
  const state = (await response.json()) as { today: string; rangeStart: string };
  expect(state.today).toBe("2026-07-21");
  expect(state.rangeStart).toBe("2026-07-20"); // Monday of the local week

  // The matrix today column is driven by the same server value.
  await page.goto("/prototype");
  await expect(page.locator(".matrix-day-today")).toHaveAttribute("data-date", "2026-07-21");
});
