import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  addStage, deleteStage, ensureWorkspaceDirectories, readJson,
  listStages, workspaceSchema, writeJsonAtomic, stageSchema,
} from "/Users/vincento/work/develop/schedule-workbench/packages/core/dist/index.js";

const root = await mkdtemp(join(tmpdir(), "sw-undo-drop-"));
await ensureWorkspaceDirectories(root);
const ts = new Date().toISOString();
const stage = { id: "s-doing", title: "进行", colorToken: "green", wipLimit: 2 };
await writeJsonAtomic(join(root, "workspace.json"), {
  schemaVersion: 1, id: "default", name: "w", defaultTimeZone: "UTC", weekStart: "monday",
  aiWritePolicy: "manual_each", stages: [stage], version: 1, createdAt: ts, updatedAt: ts,
});
console.log("before:", JSON.stringify(await listStages(root)));
await deleteStage(root, "s-doing");
console.log("after delete:", JSON.stringify(await listStages(root)));
// EXACTLY what web/app/prototype/workspace.tsx:745-749 sends on undo:
const restored = await addStage(root, { id: "s-doing", title: "进行", colorToken: "green" });
console.log("after undo (the app's call):", JSON.stringify(restored));
console.log("on disk:", JSON.stringify(await listStages(root)));
console.log("limit survived the app's undo path:", restored.wipLimit !== undefined);
