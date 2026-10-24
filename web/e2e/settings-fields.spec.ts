import { expect, test, type Locator, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// VH.2 — the settings surface's two fields, and the truth layer's controlled
// -revert promise for the week start.
//
// The surface used to hold ONE `error` state and render ONE `role="alert"`
// paragraph for it, so both fields wrote into the same string and a successful
// commit of one field cleared the other field's visible error.
//
// The pins here are CHARACTERIZATION pins for the week start's controlled
// revert — the truth layer promises that a refused change "shows an inline
// error naming the field" and that "the control shows the last committed value"
// (`openspec/specs/workspace-settings/spec.md`). 010 recorded a
// mechanism-derived DOUBT about the second promise (an unguarded `fetch`, and
// React's `useState` eager bailout on a repeated identical refusal) that was
// never reproduced. These pins re-derive it from the running product.

const MATRIX = "日程矩阵";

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

/** Every alert the popover currently renders, as its text. */
async function alertTexts(dialog: Locator): Promise<string[]> {
  return dialog.getByRole("alert").allTextContents();
}

test("VH.2 settings: a successful commit of one field does not clear the other field's error", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  const dialog = await openSettings(page);
  const select = dialog.getByLabel("周起始");
  const capacity = dialog.getByLabel("每日容量（分钟）");

  // Fail ONLY the week-start write, so the capacity write below really SUCCEEDS
  // — the pin is about a SUCCESSFUL commit of the other field.
  await page.route("**/api/workspace", async (route) => {
    if (route.request().method() !== "PATCH") return route.continue();
    const body = route.request().postDataJSON() as { weekStart?: string };
    if (body.weekStart === undefined) return route.continue();
    return route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ error: "boom" }),
    });
  });

  // The week-start field shows its own error.
  await select.selectOption("sunday");
  await expect(dialog.getByRole("alert")).toHaveText("周起始保存失败");

  // Now a SUCCESSFUL commit of the OTHER field. The response is awaited and
  // its status asserted — a refused write must never satisfy the wait.
  const capacityWrite = page.waitForResponse(
    (res) =>
      res.url().includes("/api/workspace") &&
      res.request().method() === "PATCH" &&
      !(res.request().postData() ?? "").includes("weekStart"),
  );
  await capacity.fill("600");
  await capacity.press("Enter");
  const capacityResponse = await capacityWrite;
  expect(capacityResponse.ok()).toBe(true);

  // The capacity field committed — its own value is the persisted one, so the
  // write really was a successful commit and not a no-op.
  expect(await capacity.inputValue()).toBe("600");

  // The week-start field's error is STILL visible. A non-retrying read, so a
  // cleared error is an ASSERTION failure and not a timeout.
  expect(await alertTexts(dialog)).toEqual(["周起始保存失败"]);
});

test("VH.2 settings: a refused week start leaves the control on the last committed value", async ({
  page,
}) => {
  // The truth layer's promise, under the THREE ways the week start can be
  // refused. 010's doubt named two of them as mechanisms that could leave the
  // control on an UN-committed value; the third (a transport failure) is the
  // unguarded `fetch` in `updateWeekStart` rejecting past the popover's `void`
  // call. All three are exercised here, and each one asserts the promise:
  // the control shows the LAST COMMITTED value.
  await seedFixtures(page);
  await page.goto("/prototype");
  const dialog = await openSettings(page);
  const select = dialog.getByLabel("周起始");
  expect(await select.inputValue()).toBe("monday");

  // (1) The server refuses with a status.
  await page.route("**/api/workspace", async (route) => {
    if (route.request().method() !== "PATCH") return route.continue();
    return route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ error: "boom" }),
    });
  });
  await select.selectOption("sunday");
  await expect(dialog.getByRole("alert")).toHaveText("周起始保存失败");
  expect(await select.inputValue()).toBe("monday");

  // (2) A SECOND, identical refusal — the case 010's doubt named: the error
  // state does not change, so React's `useState` eager bailout skips the
  // re-render.
  await select.selectOption("sunday");
  expect(await select.inputValue()).toBe("monday");
  expect(await alertTexts(dialog)).toEqual(["周起始保存失败"]);

  // (3) A TRANSPORT failure — the request never reaches the server.
  await page.unroute("**/api/workspace");
  await page.route("**/api/workspace", async (route) => {
    if (route.request().method() !== "PATCH") return route.continue();
    return route.abort("failed");
  });
  await select.selectOption("sunday");
  expect(await select.inputValue()).toBe("monday");

  // Nothing was persisted by any of the three attempts.
  expect(await stateWeekStart(page)).toBe("monday");
  // The matrix window did not move either.
  const matrix = page.getByRole("grid", { name: MATRIX });
  const firstColumn = await matrix
    .locator("[role='columnheader'][data-date]")
    .first()
    .getAttribute("data-date");
  expect(firstColumn).toBe("2026-07-20");
});
