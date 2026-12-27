import { join } from "node:path";
import { NextResponse } from "next/server";
import { proposalSchema, readJsonDirectory } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { handleProposalAction, scheduleError, withScheduleHeaders } from "@/app/lib/schedule-http";
const proposalStates = new Set(["pending", "partially_applied", "applied", "rejected"]);
async function listProposals(request: Request) {
  const state = new URL(request.url).searchParams.get("state");
  if (state !== null && !proposalStates.has(state)) return scheduleError(400, "SCHEDULE_INVALID_ARGUMENT", "invalid proposal state", { field: "state" });
  let documents: unknown[] = [];
  try { documents = await readJsonDirectory(join(getWorkspaceRoot(), "proposals")); } catch (error) { if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error; }
  const proposals = documents.map((document) => proposalSchema.parse(document)).filter((proposal) => state === null || proposal.state === state);
  return NextResponse.json({ proposals });
}
async function proposalAction(_request: Request, { params }: { params: Promise<{ segments?: string[] }> }) {
  const { segments = [] } = await params;
  const [proposalId, operation, operationId, action] = segments;
  if (segments.length !== 4 || operation !== "operations" || (action !== "approve" && action !== "reject") || !proposalId || !operationId) return scheduleError(404, "SCHEDULE_PROPOSAL_NOT_FOUND", "proposal operation route not found");
  return handleProposalAction(getWorkspaceRoot(), proposalId, operationId, action);
}
export const GET = withScheduleHeaders(listProposals);
export const POST = withScheduleHeaders(proposalAction);
