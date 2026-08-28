import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test } from "vitest";
import {
  ensureWorkspaceDirectories,
  getDailyCapacityMinutes,
  readJson,
  workspaceSchema,
  writeJsonAtomic,
  type Workspace,
} from "@schedule-workbench/core";

async function initWorkspace(root: string): Promise<Workspace> {
  await ensureWorkspaceDirectories(root);
  const timestamp = new Date().toISOString();
  const workspace = workspaceSchema.parse({
    schemaVersion: 1,
    id: "default",
    name: "Test Workspace",
    defaultTimeZone: "UTC",
    weekStart: "monday",
    aiWritePolicy: "manual_each",
    version: 1,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  await writeJsonAtomic(join(root, "workspace.json"), workspace);
  return workspace;
}

test("getDailyCapacityMinutes falls back to 480 for a legacy workspace", async () => {
  const root = await mkdtemp(join(tmpdir(), "sw-core-capacity-"));
  await initWorkspace(root);

  expect(await getDailyCapacityMinutes(root)).toBe(480);
});

test("getDailyCapacityMinutes returns the persisted value when present", async () => {
  const root = await mkdtemp(join(tmpdir(), "sw-core-capacity-"));
  const workspace = await initWorkspace(root);
  await writeJsonAtomic(
    join(root, "workspace.json"),
    workspaceSchema.parse({ ...workspace, dailyCapacityMinutes: 360 }),
  );

  expect(await getDailyCapacityMinutes(root)).toBe(360);
  // The read is side-effect free: the field stays canonical-only.
  const persisted = workspaceSchema.parse(
    await readJson(join(root, "workspace.json")),
  );
  expect(persisted.dailyCapacityMinutes).toBe(360);
});
