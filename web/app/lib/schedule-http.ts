import { join } from "node:path";
import { NextResponse } from "next/server";
import { approveProposalOperation, getScheduleEventBus, proposalSchema, readJson, rejectProposalOperation } from "@schedule-workbench/core";

export type ScheduleActor = "human" | "ai";
export const recordIdPattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
export function parseActor(request: Request): ScheduleActor | null {
  const raw = request.headers.get("x-schedule-actor")?.toLowerCase();
  if (!raw || raw === "human") return "human";
  return raw === "ai" ? "ai" : null;
}
export function parseExpectedVersion(raw: unknown): number | undefined | null {
  if (raw === undefined) return undefined;
  const value = typeof raw === "string" && /^\d+$/.test(raw) ? Number(raw) : raw;
  return typeof value === "number" && Number.isInteger(value) && value > 0 ? value : null;
}
export function parseRefTaskId(raw: unknown): string | undefined | null {
  if (raw === undefined || raw === null) return undefined;
  return typeof raw === "string" && recordIdPattern.test(raw) ? raw : null;
}
function codeFor(status: number, message: string): string {
  if (status === 404) return /operation/i.test(message) ? "SCHEDULE_OPERATION_NOT_FOUND" : /proposal/i.test(message) ? "SCHEDULE_PROPOSAL_NOT_FOUND" : /item/i.test(message) ? "SCHEDULE_ITEM_NOT_FOUND" : "SCHEDULE_INVALID_ARGUMENT";
  if (status === 409) return /approval required/i.test(message) ? "SCHEDULE_APPROVAL_REQUIRED" : /not pending/i.test(message) ? "SCHEDULE_OPERATION_NOT_PENDING" : /version conflict/i.test(message) ? "SCHEDULE_VERSION_CONFLICT" : /already exists/i.test(message) ? "SCHEDULE_PROJECT_DUPLICATE" : "SCHEDULE_INVALID_ARGUMENT";
  if (status === 400) return "SCHEDULE_INVALID_ARGUMENT";
  if (status === 503) return "SCHEDULE_UNAVAILABLE";
  return "SCHEDULE_INTERNAL";
}
export function scheduleError(status: number, code: string, message: string, extra: { field?: string; details?: Record<string, unknown>; retryable?: boolean } = {}): NextResponse {
  const { epoch, revision } = getScheduleEventBus().current();
  return NextResponse.json({ error: message, errorDetail: { code, detail: message, retryable: extra.retryable ?? false, field: extra.field ?? null, details: extra.details ?? {}, epoch, revision } }, { status });
}
export const invalidActor = () => scheduleError(400, "SCHEDULE_INVALID_ARGUMENT", "invalid X-Schedule-Actor", { field: "X-Schedule-Actor" });
export const invalidExpectedVersion = () => scheduleError(400, "SCHEDULE_INVALID_ARGUMENT", "expectedVersion must be a positive integer", { field: "expectedVersion" });
export const versionConflict = (id: string, expected: number, actual: number) =>
  scheduleError(409, "SCHEDULE_VERSION_CONFLICT", `version conflict for ${id}: expected ${expected}, found ${actual}`, { field: "expectedVersion", details: { expectedVersion: expected, actualVersion: actual } });
export function withScheduleHeaders<Args extends unknown[]>(handler: (...args: Args) => Promise<Response> | Response): (...args: Args) => Promise<Response> {
  return async (...args: Args) => {
    const response = await handler(...args);
    const { epoch, revision } = getScheduleEventBus().current();
    response.headers.set("X-Schedule-Epoch", epoch);
    response.headers.set("X-Schedule-Revision", String(revision));
    if (response.status >= 400 && response.headers.get("content-type")?.includes("application/json")) {
      const body = (await response.clone().json().catch(() => null)) as { error?: unknown; errorDetail?: unknown } | null;
      if (body && typeof body.error === "string" && !body.errorDetail) return scheduleError(response.status, codeFor(response.status, body.error), body.error);
    }
    return response;
  };
}
export async function handleProposalAction(root: string, proposalId: string, operationId: string, action: "approve" | "reject"): Promise<NextResponse> {
  if (!recordIdPattern.test(proposalId)) return scheduleError(400, "SCHEDULE_INVALID_ARGUMENT", "invalid proposalId", { field: "proposalId" });
  if (!recordIdPattern.test(operationId)) return scheduleError(400, "SCHEDULE_INVALID_ARGUMENT", "invalid operationId", { field: "operationId" });
  try {
    if (action === "approve") {
      const result = await approveProposalOperation(root, proposalId, operationId);
      const proposal = proposalSchema.parse(await readJson(join(root, "proposals", `${proposalId}.json`)));
      return NextResponse.json({ proposalId: result.proposalId, operationId: result.operationId, item: result.record, proposal });
    }
    const result = await rejectProposalOperation(root, proposalId, operationId);
    return NextResponse.json({ proposalId: result.proposalId, operationId: result.operationId, item: null, proposal: result.proposal });
  } catch (error) {
    if (!(error instanceof Error)) return scheduleError(500, "SCHEDULE_INTERNAL", "internal error");
    if ("code" in error && error.code === "ENOENT") return scheduleError(404, "SCHEDULE_PROPOSAL_NOT_FOUND", "proposal not found", { field: "proposalId" });
    if (error.message.startsWith("proposal operation not found")) return scheduleError(404, "SCHEDULE_OPERATION_NOT_FOUND", "proposal operation not found", { field: "operationId" });
    if (error.message.includes("not pending")) return scheduleError(409, "SCHEDULE_OPERATION_NOT_PENDING", "proposal operation is not pending", { field: "operationId" });
    if (error.message.startsWith("version conflict")) {
      const match = /expected (\S+), found (\S+)/.exec(error.message);
      const version = (value: string | undefined) => (value === undefined || value === "null" ? null : Number(value));
      return scheduleError(409, "SCHEDULE_VERSION_CONFLICT", error.message, { field: "baseVersion", details: { baseVersion: version(match?.[1]), currentVersion: version(match?.[2]) } });
    }
    return scheduleError(500, "SCHEDULE_INTERNAL", "internal error");
  }
}
