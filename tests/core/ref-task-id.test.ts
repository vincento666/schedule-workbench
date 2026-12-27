import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { ensureWorkspaceDirectories, getItem, itemInputSchema, itemSchema, putItem, workspaceSchema, writeJsonAtomic } from "@schedule-workbench/core";
const input = { id: "T01", projectId: null, title: "验收", kind: "task", plainDate: "2026-12-28" } as const;
const stored = { ...input, schemaVersion: 1, status: "planned", version: 1, createdAt: "2026-12-28T00:00:00.000Z", updatedAt: "2026-12-28T00:00:00.000Z" } as const;
test("refTaskId is optional, validates record ids, and leaves legacy JSON unchanged", async () => {
  expect(itemInputSchema.parse(input).refTaskId).toBeUndefined();
  expect(itemSchema.parse(stored)).toEqual(stored);
  expect(itemInputSchema.parse({ ...input, refTaskId: "task_1" }).refTaskId).toBe("task_1");
  expect(itemSchema.parse({ ...stored, refTaskId: "T01" }).refTaskId).toBe("T01");
  for (const bad of ["../x", "", null, "a/b"]) {
    expect(() => itemInputSchema.parse({ ...input, refTaskId: bad })).toThrow();
    expect(() => itemSchema.parse({ ...stored, refTaskId: bad })).toThrow();
  }
  const root = await mkdtemp(join(tmpdir(), "sw-ref-"));
  await ensureWorkspaceDirectories(root);
  await writeJsonAtomic(join(root, "workspace.json"), workspaceSchema.parse({ schemaVersion: 1, id: "default", name: "W", defaultTimeZone: "UTC", weekStart: "monday", aiWritePolicy: "manual_each", version: 1, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }));
  expect((await putItem(root, "human", { ...input, refTaskId: "T01" })).status).toBe("applied");
  expect((await getItem(root, "T01"))?.refTaskId).toBe("T01");
  expect((await putItem(root, "human", { ...input, id: "T02" })).status).toBe("applied");
  expect(await readFile(join(root, "items", "T02.json"), "utf8")).not.toContain("refTaskId");
  await expect(putItem(root, "human", { ...input, id: "T03", refTaskId: "../x" })).rejects.toThrow();
  expect(await getItem(root, "T03")).toBeNull();
});
