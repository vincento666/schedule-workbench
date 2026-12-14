import { expect, test } from "@playwright/test";

import { seedFixtures, setWorkspaceBoardFixture } from "./fixtures";

// 013.1 (DECIDED-2): the board's OWN visual baseline.
//
// This file is NOT part of the default gate: `web/playwright.config.ts`
// ignores it explicitly, so a normal `playwright test` run never writes an
// artifact into the repository. It is reached ONLY through this unit's own
// capture path — `pnpm --filter web run capture:board` — which runs it under
// `web/playwright.board-capture.config.ts`.
//
// The locked 002 baseline under `specs/002-interaction-prototype/screenshots/`
// is never re-captured and never modified: this spec writes into its OWN
// directory, and the 002 capture config is a different file with a different
// target.
const outDir = "../specs/013-board-view/screenshots";

test("013.1 board screenshots: capture the board's own light and dark baseline", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: [
      { id: "s-ready", title: "准备", colorToken: "blue" },
      { id: "s-doing", title: "进行", colorToken: "green" },
      { id: "s-done", title: "收尾", colorToken: "purple" },
    ],
    members: [
      { id: "m-anna", name: "安", role: "admin" },
      { id: "m-bo", name: "博", role: "member" },
    ],
    items: [
      { id: "n1", patch: { stageId: "s-doing", assigneeId: "m-anna" } },
      { id: "n2", patch: { stageId: "s-done", assigneeId: "m-bo" } },
      { id: "n3", patch: { stageId: "s-ready" } },
    ],
  });
  await page.goto("/prototype");
  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "看板" }).click();
  const region = page.getByRole("region", { name: "看板视图" });
  await expect(region).toBeVisible();
  // A populated render: the capture must not be an empty board.
  await expect(region.getByTestId("board-card")).not.toHaveCount(0);

  // A fixed viewport that fits the WHOLE board: the app's shell (the 240px
  // inbox rail and the 320px inspector) leaves the board ~980px, and the four
  // columns need ~840px. A cut-off board would be a poor visual baseline.
  await page.setViewportSize({ width: 1600, height: 900 });

  await page.screenshot({ path: `${outDir}/board-light.png` });

  await page.getByRole("button", { name: "切换主题" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.screenshot({ path: `${outDir}/board-dark.png` });
});
