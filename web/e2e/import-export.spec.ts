import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("003.8 export: downloads the whole workspace as JSON", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export" }).click();
  const download = await downloadPromise;
  const path = await download.path();
  if (!path) throw new Error("download path unavailable");

  const data = JSON.parse(await readFile(path, "utf8")) as {
    workspace: { name: string };
    projects: { title: string }[];
    items: { title: string }[];
  };
  expect(data.workspace.name).toBe("Schedule Workbench");
  expect(data.projects.map((p) => p.title)).toEqual(["Alpha", "Beta", "Gamma"]);
  expect(data.items).toHaveLength(5);
});

test("003.8 import: replaces the workspace after confirmation", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  // Export current state, rename a project in the payload, then re-import.
  const exported = await (await page.request.get("/api/export")).json() as {
    workspace: unknown;
    projects: { title: string }[];
    items: unknown[];
  };
  exported.projects[0]!.title = "Omega";

  await page.getByRole("button", { name: "Import" }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "workspace.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(exported)),
  });

  const confirm = page.getByRole("dialog", { name: "Import workspace" });
  await expect(confirm).toBeVisible();
  await expect(confirm).toContainText(/replace/i);
  await confirm.getByRole("button", { name: "Import", exact: true }).click();

  await expect(page.getByRole("rowheader", { name: "Omega" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Alpha" })).toHaveCount(0);
});

test("003.8 import: invalid JSON is rejected without touching existing data", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "Import" }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ workspace: { bogus: true }, projects: [], items: [] })),
  });

  const confirm = page.getByRole("dialog", { name: "Import workspace" });
  await confirm.getByRole("button", { name: "Import", exact: true }).click();
  await expect(confirm.getByRole("alert")).toContainText(/invalid/i);

  // Existing rows are intact and no new state was loaded.
  await expect(page.getByRole("rowheader", { name: "Alpha" })).toBeVisible();
  await expect(page.getByRole("rowheader")).toHaveCount(3);
});
