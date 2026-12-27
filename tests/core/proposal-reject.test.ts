import { mkdtemp, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { ensureWorkspaceDirectories, putItem, readJson, rejectProposalOperation, workspaceSchema, writeJsonAtomic } from "@schedule-workbench/core";
async function init(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "sw-reject-"));
  await ensureWorkspaceDirectories(root);
  await writeJsonAtomic(join(root, "workspace.json"), workspaceSchema.parse({ schemaVersion: 1, id: "default", name: "W", defaultTimeZone: "UTC", weekStart: "monday", aiWritePolicy: "manual_each", version: 1, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }));
  return root;
}
test("rejectProposalOperation rejects a single operation without item or audit writes", async () => {
  expect(typeof rejectProposalOperation).toBe("function");
  const root = await init();
  const proposed = await putItem(root, "ai", { id: "item-1", projectId: null, title: "AI", kind: "task" });
  if (proposed.status !== "pending") throw new Error("expected pending");
  const result = await rejectProposalOperation(root, proposed.proposalId, proposed.operationId);
  expect(result.proposal.state).toBe("rejected");
  expect(result.proposal.operations[0]?.state).toBe("rejected");
  expect(await readdir(join(root, "items"))).toEqual([]);
  expect(await readdir(join(root, "audit"))).toEqual([]);
  expect(await readJson(join(root, "proposals", `${proposed.proposalId}.json`))).toEqual(result.proposal);
});
test("rejectProposalOperation derives pending, rejected and partially_applied states", async () => {
  expect(typeof rejectProposalOperation).toBe("function");
  const root = await init();
  const record = { schemaVersion: 1, id: "item-2", projectId: null, title: "AI", kind: "task", status: "planned", version: 1, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" };
  const op = (id: string, state: "pending" | "applied" | "rejected") => ({ id, type: "put_item", state, baseVersion: null, record });
  const pid = "11111111-1111-4111-8111-111111111111";
  const op1 = "22222222-2222-4222-8222-222222222222";
  const op2 = "33333333-3333-4333-8333-333333333333";
  const writeProposal = (operations: ReturnType<typeof op>[]) => writeJsonAtomic(join(root, "proposals", `${pid}.json`), { schemaVersion: 1, id: pid, actor: "ai", state: "pending", operations, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" });
  await writeProposal([op(op1, "pending"), op(op2, "pending")]);
  expect((await rejectProposalOperation(root, pid, op1)).proposal.state).toBe("pending");
  expect((await rejectProposalOperation(root, pid, op2)).proposal.state).toBe("rejected");
  await writeProposal([op(op1, "applied"), op(op2, "pending")]);
  expect((await rejectProposalOperation(root, pid, op2)).proposal.state).toBe("partially_applied");
});
test("rejectProposalOperation refuses a non-pending operation without writing", async () => {
  expect(typeof rejectProposalOperation).toBe("function");
  const root = await init();
  const proposed = await putItem(root, "ai", { id: "item-3", projectId: null, title: "AI", kind: "task" });
  if (proposed.status !== "pending") throw new Error("expected pending");
  await rejectProposalOperation(root, proposed.proposalId, proposed.operationId);
  const before = await readJson(join(root, "proposals", `${proposed.proposalId}.json`));
  await expect(rejectProposalOperation(root, proposed.proposalId, proposed.operationId)).rejects.toThrow(/not pending/);
  expect(await readJson(join(root, "proposals", `${proposed.proposalId}.json`))).toEqual(before);
});
