import { expect, test, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// 010.2: the week start becomes reachable from the settings surface that
// ALREADY exists (005.6's 设置 popover). Until now the popover carried one
// field — 每日容量 — and no control for the week start, so the Sunday week
// start that 008.2 and 009 made correct could not be produced from the app.
//
// The seam under test is the USER'S: open 设置, pick 周日, and read the matrix
// back. The harness pins the API's today at 2026-07-22, so the window is
// deterministic — under `monday` it is 2026-07-20 … 2026-08-16, under `sunday`
// 2026-07-19 … 2026-08-15. Those literals come from the 009.1 matrix pins, an
// independent source: this spec never recomputes the window the way the
// implementation does.
//
// The pins assert the ORDER of the columns, not just the first date (the
// 008.2 lesson): a date alone cannot tell a Monday week from a Sunday week.

const MATRIX = "日程矩阵";

/** The date of every day column in the matrix, left to right. */
async function columnDates(page: Page): Promise<string[]> {
  const matrix = page.getByRole("grid", { name: MATRIX });
  await expect(matrix).toBeVisible();
  return matrix
    .locator("[role='columnheader'][data-date]")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-date") ?? ""));
}

/** The UTC weekday of an ISO day (0 Sunday … 6 Saturday). */
function weekday(iso: string): number {
  return new Date(`${iso}T00:00:00Z`).getUTCDay();
}

async function openSettings(page: Page) {
  await page.getByRole("button", { name: "设置", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "设置" });
  await expect(dialog).toBeVisible();
  return dialog;
}

/** The week start the server currently stores. */
async function stateWeekStart(page: Page): Promise<string> {
  const state = (await (await page.request.get("/api/state")).json()) as {
    workspace: { weekStart?: string };
  };
  return state.workspace.weekStart ?? "";
}

test("010.2 the settings popover's 周起始 moves the matrix window to Sunday", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const dialog = await openSettings(page);
  const select = dialog.getByLabel("周起始");
  // RED: the popover has no week-start control yet, so the locator resolves to
  // zero elements and this count assertion fails — at the assertion, not at
  // build time.
  await expect(select).toHaveCount(1);
  await select.selectOption("sunday");

  // The window follows the SERVER's answer (the matrix window is computed in
  // /api/state, not in the client), so the app re-reads the state after the
  // commit. Under sunday the window starts on the Sunday of the pinned week
  // (2026-07-19) and runs Sunday→Saturday four times.
  await expect.poll(async () => (await columnDates(page))[0]).toBe("2026-07-19");
  await expect.poll(async () => (await columnDates(page)).map(weekday)).toEqual([
    0, 1, 2, 3, 4, 5, 6,
    0, 1, 2, 3, 4, 5, 6,
    0, 1, 2, 3, 4, 5, 6,
    0, 1, 2, 3, 4, 5, 6,
  ]);
  // The CONTROL shows the committed value, not only the server's window. This
  // is a separate fact from the two above: the window is computed server-side,
  // so a client that ignored the server's answer would still move the matrix
  // and still pass them. It is asserted AFTER the window poll on purpose — the
  // re-render that carries the stored value into the control happens when the
  // state is re-read, so only after the window has moved is the assertion
  // about the control's value, and not about the user's own click.
  await expect(select).toHaveValue("sunday");
});

test("010.2 a refused week start shows an inline error, persists nothing, and reverts", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  const dialog = await openSettings(page);
  const select = dialog.getByLabel("周起始");

  // Hold every PATCH /api/workspace and fail it, so the server refuses the
  // value the way it refuses an invalid one.
  await page.route("**/api/workspace", async (route) => {
    if (route.request().method() !== "PATCH") return route.continue();
    return route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ error: "boom" }),
    });
  });

  await select.selectOption("sunday");

  // The inline error names the field — the popover's existing role=alert
  // pattern for a rejected value.
  await expect(dialog.getByRole("alert")).toHaveText("周起始保存失败");
  // Nothing was persisted: the stored week start is still monday…
  expect(await stateWeekStart(page)).toBe("monday");
  // …and the control reverted to the last committed value.
  await expect(select).toHaveValue("monday");
  // The matrix window did not move.
  expect((await columnDates(page))[0]).toBe("2026-07-20");
});

test("010.2 the settings dialog is absent on load, so the 002 baseline cannot move", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  // The popover renders only when its anchor is set, so the captured default
  // view never shows it. This pin is what keeps a later slice from quietly
  // opening the settings surface by default and invalidating the locked 002
  // baseline PNGs.
  await expect(page.getByRole("dialog", { name: "设置" })).toHaveCount(0);
  // The matrix is really on screen (the pin above must not pass vacuously).
  await expect(page.getByRole("grid", { name: MATRIX })).toBeVisible();
});

test("010.2 周一 keeps the monday window (the control for the mutation proof)", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  const dialog = await openSettings(page);
  const select = dialog.getByLabel("周起始");

  // The control shows the STORED value…
  await expect(select).toHaveValue("monday");
  // …and picking 周一 leaves the monday window where it is: 2026-07-20 …
  // 2026-08-16, Monday→Sunday, four times. This is the control that must stay
  // green when the 周日 window pin turns red.
  await select.selectOption("monday");
  const dates = await columnDates(page);
  expect(dates).toHaveLength(28);
  expect(dates[0]).toBe("2026-07-20");
  expect(dates[27]).toBe("2026-08-16");
  expect(dates.map(weekday)).toEqual([
    1, 2, 3, 4, 5, 6, 0,
    1, 2, 3, 4, 5, 6, 0,
    1, 2, 3, 4, 5, 6, 0,
    1, 2, 3, 4, 5, 6, 0,
  ]);
});

test("010.2 the 周起始 control is a named, keyboard-reachable native select", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  const dialog = await openSettings(page);

  // The control is a NATIVE select — the repo's pattern for a two-option
  // choice (six instances in the inspector and the new-node popover) — so the
  // browser provides the keyboard interaction itself.
  const select = dialog.getByLabel("周起始");
  expect(await select.evaluate((el) => el.tagName)).toBe("SELECT");
  // Its accessible name comes from its label: the role+name locator resolves.
  await expect(dialog.getByRole("combobox", { name: "周起始" })).toHaveCount(1);
  // It sits in the TAB ORDER: focus the field before it and press Tab.
  const capacity = dialog.getByLabel("每日容量（分钟）");
  await capacity.focus();
  await page.keyboard.press("Tab");
  await expect(select).toBeFocused();
  // The VALUE-CHANGE-by-keyboard interaction is deliberately NOT pinned: in
  // headless Chromium on macOS a closed native select opens its OS popup
  // instead of moving the selection, and no key changes the value (probed:
  // ArrowDown, ArrowRight, Alt+ArrowDown, End, ArrowUp). Pinning it would be
  // a platform-dependent pin, and the repo's other native selects carry no
  // such pin either.
});
