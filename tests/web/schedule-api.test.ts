import { mkdtemp, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { ensureWorkspaceDirectories, getScheduleEventBus, workspaceSchema, writeJsonAtomic } from "@schedule-workbench/core";
import { GET as getState } from "../../web/app/api/state/route.js";
import { POST as postItem } from "../../web/app/api/items/route.js";
import { DELETE as deleteItem, GET as getItem, PUT as putItem } from "../../web/app/api/items/[id]/route.js";
import { PATCH as patchWorkspace } from "../../web/app/api/workspace/route.js";
import { GET as listProposals, POST as proposalAction } from "../../web/app/api/proposals/[[...segments]]/route.js";
import { GET as events } from "../../web/app/api/events/route.js";

async function init(policy: "manual_each" | "auto_apply" = "manual_each") {
  const root = await mkdtemp(join(tmpdir(), "sw-api-"));
  process.env.SCHEDULE_WORKBENCH_ROOT = root;
  getScheduleEventBus().reset();
  await ensureWorkspaceDirectories(root);
  await writeJsonAtomic(join(root, "workspace.json"), workspaceSchema.parse({ schemaVersion: 1, id: "default", name: "W", defaultTimeZone: "UTC", weekStart: "monday", aiWritePolicy: policy, version: 1, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }));
  return root;
}
const json = (method: string, body?: unknown, headers: Record<string, string> = {}, url = "http://localhost/api") => new Request(url, { method, headers: { ...(body !== undefined ? { "content-type": "application/json" } : {}), ...headers }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
const params = (id: string) => ({ params: Promise.resolve({ id }) });
const segments = (parts: string[]) => ({ params: Promise.resolve({ segments: parts }) });
async function eventStream(response: Response) {
  const reader = response.body!.getReader(), decoder = new TextDecoder();
  let buffer = "";
  const next = async (): Promise<string> => {
    for (;;) {
      const index = buffer.indexOf("\n\n");
      if (index >= 0) { const frame = buffer.slice(0, index); buffer = buffer.slice(index + 2); return frame; }
      buffer += decoder.decode((await reader.read()).value);
    }
  };
  return { next, cancel: () => reader.cancel() };
}
test("human item writes keep body, add headers, and GET item returns errorDetail", async () => {
  await init();
  const created = await postItem(json("POST", { id: "T1", projectId: "p1", title: "One", kind: "task" }));
  expect(created.status).toBe(201);
  expect(await created.json()).toEqual({ item: expect.objectContaining({ id: "T1", version: 1 }) });
  expect(created.headers.get("x-schedule-epoch")).toBe(getScheduleEventBus().epoch);
  expect(created.headers.get("x-schedule-revision")).toBe("1");
  expect((await getState()).headers.get("x-schedule-revision")).toBe("1");
  expect((await (await getItem(json("GET"), params("T1"))).json()).item.id).toBe("T1");
  const missing = await getItem(json("GET"), params("NOPE")); expect(missing.status).toBe(404);
  expect((await missing.json()).errorDetail).toMatchObject({ code: "SCHEDULE_ITEM_NOT_FOUND", retryable: false });
});
test("AI writes become proposals; approve, reject and CAS work", async () => {
  const root = await init();
  const created = await postItem(json("POST", { id: "T1", projectId: "p1", title: "AI", kind: "task" }, { "x-schedule-actor": "ai" }));
  expect(created.status).toBe(202);
  const pending = await created.json();
  expect(pending).toMatchObject({ status: "pending", item: { id: "T1" } });
  const listed = await listProposals(json("GET", undefined, {}, "http://localhost/api/proposals?state=pending"));
  expect((await listed.json()).proposals[0].operations[0].id).toBe(pending.operationId);
  const approved = await proposalAction(json("POST"), segments([pending.proposalId, "operations", pending.operationId, "approve"])); expect(approved.status).toBe(200);
  expect((await approved.json()).item.version).toBe(1);
  expect((await readdir(join(root, "audit"), { recursive: true })).filter((file) => String(file).endsWith(".json"))).toHaveLength(1);
  const second = await postItem(json("POST", { id: "T2", projectId: "p1", title: "AI2", kind: "task" }, { "x-schedule-actor": "ai" }));
  const p2 = await second.json();
  expect(await (await proposalAction(json("POST"), segments([p2.proposalId, "operations", p2.operationId, "reject"]))).json()).toMatchObject({ item: null, proposal: { state: "rejected" } });
  const update = await putItem(json("PUT", { title: "Updated", expectedVersion: 1 }, { "x-schedule-actor": "ai" }), params("T1")); expect(update.status).toBe(202);
  const pendingUpdate = await update.json();
  await proposalAction(json("POST"), segments([pendingUpdate.proposalId, "operations", pendingUpdate.operationId, "approve"]));
  const stale = await putItem(json("PUT", { title: "Stale", expectedVersion: 1 }), params("T1"));
  expect(stale.status).toBe(409);
  expect((await stale.json()).errorDetail).toMatchObject({ code: "SCHEDULE_VERSION_CONFLICT", details: { expectedVersion: 1, actualVersion: 2 } });
});
test("AI delete honors aiWritePolicy; human delete stays 204", async () => {
  await init();
  await postItem(json("POST", { id: "T1", projectId: "p1", title: "One", kind: "task" }));
  const blocked = await deleteItem(json("DELETE", undefined, { "x-schedule-actor": "ai" }), params("T1"));
  expect(blocked.status).toBe(409);
  expect((await blocked.json()).errorDetail.code).toBe("SCHEDULE_APPROVAL_REQUIRED");
  const patched = await patchWorkspace(json("PATCH", { aiWritePolicy: "auto_apply" })); expect(patched.status).toBe(200);
  expect((await patched.json()).workspace).toMatchObject({ aiWritePolicy: "auto_apply", version: 2 });
  const deleted = await deleteItem(json("DELETE", undefined, { "x-schedule-actor": "ai" }), params("T1")); expect(deleted.status).toBe(200);
  expect(await deleted.json()).toEqual({ deleted: true, id: "T1" });
  await postItem(json("POST", { id: "T2", projectId: "p1", title: "Two", kind: "task" }));
  expect((await deleteItem(json("DELETE"), params("T2"))).status).toBe(204);
});
test("SSE emits ready/changed, replays after Last-Event-ID and resyncs on epoch mismatch", async () => {
  await init();
  const bus = getScheduleEventBus();
  const live = await events(json("GET")); expect(live.headers.get("content-type")).toContain("text/event-stream");
  const stream = await eventStream(live);
  expect(await stream.next()).toContain("event: schedule/ready");
  await postItem(json("POST", { id: "T1", projectId: "p1", title: "One", kind: "task" }));
  expect(await stream.next()).toContain(`id: ${bus.epoch}:1`);
  await stream.cancel();
  const replay = await eventStream(await events(json("GET", undefined, { "last-event-id": `${bus.epoch}:0` })));
  expect(await replay.next()).toContain(`id: ${bus.epoch}:1`);
  await replay.cancel();
  const resync = await eventStream(await events(json("GET", undefined, { "last-event-id": "old-epoch:1" })));
  const resyncFrame = await resync.next();
  expect(resyncFrame).toContain("event: schedule/resync");
  expect(resyncFrame).toContain('"reason":"epoch_mismatch"');
  await resync.cancel();
});
