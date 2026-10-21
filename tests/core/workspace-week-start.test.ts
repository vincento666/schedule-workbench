import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test } from "vitest";
import {
  ensureWorkspaceDirectories,
  readJson,
  setWeekStart,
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

test("setWeekStart persists the week start with a version bump and an updated timestamp", async () => {
  const root = await mkdtemp(join(tmpdir(), "sw-core-week-start-"));
  const workspace = await initWorkspace(root);

  const updated = await setWeekStart(root, "sunday");

  expect(updated.weekStart).toBe("sunday");
  expect(updated.version).toBe(workspace.version + 1);
  expect(updated.updatedAt).not.toBe(workspace.updatedAt);
  const persisted = workspaceSchema.parse(
    await readJson(join(root, "workspace.json")),
  );
  expect(persisted.weekStart).toBe("sunday");
  expect(persisted.version).toBe(workspace.version + 1);
});

test("setWeekStart rejects an invalid week start and leaves the file untouched", async () => {
  const root = await mkdtemp(join(tmpdir(), "sw-core-week-start-"));
  const workspace = await initWorkspace(root);

  // The value arrives untyped from the HTTP boundary, so the service validates
  // it — the same shape as setAiWritePolicy.
  await expect(setWeekStart(root, "saturday")).rejects.toThrow();

  // A rejected write leaves the canonical file untouched.
  const persisted = workspaceSchema.parse(
    await readJson(join(root, "workspace.json")),
  );
  expect(persisted.weekStart).toBe("monday");
  expect(persisted.version).toBe(workspace.version);
});

test("setWeekStart preserves an active timer", async () => {
  const root = await mkdtemp(join(tmpdir(), "sw-core-week-start-"));
  const workspace = await initWorkspace(root);
  const activeTimer = {
    itemId: "n1",
    mode: "countup" as const,
    startedAt: new Date().toISOString(),
    elapsedBeforePauseSeconds: 0,
    paused: false,
  };
  await writeJsonAtomic(
    join(root, "workspace.json"),
    workspaceSchema.parse({ ...workspace, activeTimer }),
  );

  const updated = await setWeekStart(root, "sunday");

  expect(updated.activeTimer).toEqual(activeTimer);
  expect(updated.weekStart).toBe("sunday");
});
