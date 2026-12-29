import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import {
  addMember, addStage, approveProposalOperation, deleteItem, deleteProject, deleteStage,
  ensureWorkspaceDirectories, exportWorkspace, getScheduleEventBus, importWorkspace,
  putItem, putProject, SCHEDULE_EVENT_BUFFER_SIZE, setWeekStart, startTimer, stopTimer,
  workspaceSchema, writeJsonAtomic, type ScheduleChangedEvent,
} from "@schedule-workbench/core";

async function initWorkspace(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "sw-events-"));
  await ensureWorkspaceDirectories(root);
  await writeJsonAtomic(join(root, "workspace.json"), workspaceSchema.parse({
    schemaVersion: 1, id: "default", name: "Events", defaultTimeZone: "UTC", weekStart: "monday",
    aiWritePolicy: "manual_each", version: 1,
    createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
  }));
  return root;
}

test("event bus contract: epoch, revision, payload, subscribe and 256-frame replay", () => {
  const bus = getScheduleEventBus();
  bus.reset();
  expect(bus.revision).toBe(0);
  expect(bus.epoch).toMatch(/^[0-9a-f-]{36}$/);
  const seen: ScheduleChangedEvent[] = [];
  const off = bus.subscribe((event) => seen.push(event));
  const first = bus.publish({ actor: "human", entity: "item", action: "created", id: "T01", version: 1, reason: "human_direct", item: null });
  expect(first).toMatchObject({
    type: "schedule/changed", epoch: bus.epoch, revision: 1, actor: "human", entity: "item",
    action: "created", id: "T01", version: 1, reason: "human_direct",
    proposalId: null, operationId: null, requiresResync: false, item: null,
  });
  expect(first.at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(bus.current()).toEqual({ epoch: bus.epoch, revision: 1 });
  off();
  bus.publish({ actor: "human", entity: "item", action: "updated", id: "T01", version: 2, reason: "human_direct", item: null });
  expect(seen).toEqual([first]);
  expect(bus.revision).toBe(2);
  const withSnapshot = bus.publish({ actor: "human", entity: "project", action: "created", id: "p1", version: 1, reason: "human_direct", project: null });
  expect("project" in withSnapshot).toBe(true);
  expect("item" in withSnapshot).toBe(false);

  bus.reset();
  expect(SCHEDULE_EVENT_BUFFER_SIZE).toBe(256);
  const thrower = bus.subscribe(() => { throw new Error("broken subscriber"); });
  const healthy: ScheduleChangedEvent[] = [];
  bus.subscribe((event) => healthy.push(event));
  expect(() => bus.publish({ actor: "human", entity: "item", action: "updated", id: "T00", version: 1, reason: "human_direct", item: null })).not.toThrow();
  expect(healthy).toHaveLength(1);
  thrower();
  bus.reset();
  for (let i = 0; i < 300; i += 1) {
    bus.publish({ actor: "human", entity: "item", action: "updated", id: `T${i}`, version: i + 1, reason: "human_direct", item: null });
  }
  const replay = bus.replaySince(`${bus.epoch}:44`);
  expect(replay.status).toBe("ok");
  if (replay.status !== "ok") return;
  expect(replay.events).toHaveLength(256);
  expect([replay.events[0]?.revision, replay.events[255]?.revision]).toEqual([45, 300]);
  expect(bus.replaySince(`${bus.epoch}:43`)).toEqual({ status: "resync", reason: "buffer_overflow" });
  expect(bus.replaySince("00000000-0000-4000-8000-000000000000:300")).toEqual({ status: "resync", reason: "epoch_mismatch" });
  expect(bus.replaySince(`${bus.epoch}:300`)).toEqual({ status: "ok", events: [] });
  expect(bus.replaySince("garbage")).toEqual({ status: "resync", reason: "epoch_mismatch" });
  expect(bus.replaySince(null)).toEqual({ status: "ok", events: [] });
});

test("core writes emit schedule/changed with revision order, snapshots and import resync", async () => {
  const bus = getScheduleEventBus();
  bus.reset();
  const events: ScheduleChangedEvent[] = [];
  bus.subscribe((event) => events.push(event));
  const root = await initWorkspace();
  await putItem(root, "human", { id: "T01", projectId: null, title: "One", kind: "task" });
  expect(events[0]).toMatchObject({ entity: "item", action: "created", id: "T01", version: 1, reason: "human_direct", revision: 1 });
  expect(events[0]?.item).toMatchObject({ id: "T01", version: 1 });
  await putItem(root, "human", { id: "T01", projectId: null, title: "One v2", kind: "task" });
  expect(events[1]).toMatchObject({ entity: "item", action: "updated", id: "T01", version: 2, revision: 2 });

  const proposed = await putItem(root, "ai", { id: "T02", projectId: null, title: "Two", kind: "task" });
  if (proposed.status !== "pending") throw new Error("expected pending proposal");
  expect(events[2]).toMatchObject({
    entity: "proposal", action: "created", id: proposed.proposalId, version: null,
    reason: "ai_proposal_created", proposalId: proposed.proposalId, operationId: proposed.operationId, revision: 3,
  });
  await approveProposalOperation(root, proposed.proposalId, proposed.operationId);
  expect(events.slice(3).map((event) => [event.entity, event.action, event.reason, event.revision])).toEqual([
    ["item", "created", "ai_proposal_applied", 4],
    ["proposal", "updated", "ai_proposal_applied", 5],
  ]);
  expect(events[3]).toMatchObject({ id: "T02", version: 1, proposalId: proposed.proposalId, operationId: proposed.operationId });
  expect(events[4]?.proposal).toMatchObject({ state: "applied" });

  await deleteItem(root, "T01");
  expect(events.at(-1)).toMatchObject({ entity: "item", action: "deleted", id: "T01", version: null, item: null, revision: 6 });
  await putItem(root, "human", { id: "T04", projectId: null, title: "Focus", kind: "time_block", plainDate: "2026-12-28" });
  const t0 = new Date("2026-12-28T10:00:00.000Z");
  await startTimer(root, "T04", "countup", t0);
  events.length = 0;
  await stopTimer(root, new Date(t0.getTime() + 125_000));
  expect(events.map((event) => [event.entity, event.action, event.reason])).toEqual([
    ["item", "updated", "timer_credit"],
    ["timer", "deleted", "human_direct"],
  ]);
  expect(events[0]).toMatchObject({ id: "T04", version: 2, item: { actualMinutes: 2 } });
  expect(events[1]).toMatchObject({ id: "T04", version: null, activeTimer: null });

  const payload = await exportWorkspace(root);
  const backups = await mkdtemp(join(tmpdir(), "sw-backups-"));
  events.length = 0;
  await importWorkspace(root, payload, backups);
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({
    entity: "workspace", action: "updated", id: "default",
    reason: "import", requiresResync: true, revision: bus.revision,
  });
});

test("workspace, stage and project writes emit events with cascade ordering", async () => {
  const bus = getScheduleEventBus();
  bus.reset();
  const events: ScheduleChangedEvent[] = [];
  bus.subscribe((event) => events.push(event));
  const root = await initWorkspace();
  await putProject(root, { id: "p1", title: "Alpha" });
  expect(events.at(-1)).toMatchObject({ entity: "project", action: "created", id: "p1", version: 1 });
  await putProject(root, { id: "p1", title: "Alpha 2" });
  expect(events.at(-1)).toMatchObject({ entity: "project", action: "updated", id: "p1", version: 2 });
  await addStage(root, { id: "s1", title: "Todo", colorToken: "blue" });
  expect(events.at(-1)).toMatchObject({ entity: "stage", action: "created", id: "s1" });
  await putItem(root, "human", { id: "T01", projectId: "p1", title: "Task", kind: "task", stageId: "s1" });
  events.length = 0;
  await deleteStage(root, "s1");
  expect(events.map((event) => [event.entity, event.action, event.reason])).toEqual([
    ["item", "updated", "cascade_cleanup"],
    ["stage", "deleted", "human_direct"],
  ]);
  events.length = 0;
  await deleteProject(root, "p1");
  expect(events.map((event) => [event.entity, event.action, event.reason])).toEqual([
    ["project", "deleted", "human_direct"],
    ["item", "deleted", "cascade_cleanup"],
  ]);
  events.length = 0;
  await setWeekStart(root, "sunday");
  await addMember(root, { name: "Ada", role: "admin" });
  expect(events.map((event) => [event.entity, event.action, event.reason])).toEqual([
    ["workspace", "updated", "human_direct"],
    ["workspace", "updated", "human_direct"],
  ]);
  expect(events[1]).toMatchObject({ workspace: { weekStart: "sunday" } });
});
