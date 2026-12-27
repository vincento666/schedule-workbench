import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { putItem, isWallClockEnd, isWallClockStart } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { invalidActor, parseActor, parseRefTaskId, scheduleError, withScheduleHeaders } from "@/app/lib/schedule-http";

const kinds = new Set(["milestone", "task", "time_block"]);
const recordIdPattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

// Only core schema (Zod) messages are safe to echo; anything else may carry
// server filesystem paths. ZodError is matched by name so the web package
// needs no direct zod dependency.
function isZodError(error: unknown): error is Error {
  return error instanceof Error && error.name === "ZodError";
}

async function postItem(request: Request) {
  const actor = parseActor(request);
  if (!actor) return invalidActor();
  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    projectId?: unknown;
    plainDate?: unknown;
    title?: unknown;
    kind?: unknown;
    status?: unknown;
    stageId?: unknown;
    startsAt?: unknown;
    endsAt?: unknown;
    endsDate?: unknown;
    refTaskId?: unknown;
  } | null;

  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (title.length > 80) {
    return NextResponse.json({ error: "Title must be 80 characters or fewer" }, { status: 400 });
  }
  if (typeof body?.projectId !== "string" || !body.projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }
  // plainDate is optional: undated nodes live in the inbox.
  if (
    body?.plainDate !== undefined &&
    (typeof body.plainDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.plainDate))
  ) {
    return NextResponse.json({ error: "plainDate must be YYYY-MM-DD" }, { status: 400 });
  }
  if (typeof body?.kind !== "string" || !kinds.has(body.kind)) {
    return NextResponse.json({ error: "kind must be milestone, task, or time_block" }, { status: 400 });
  }
  const statuses = new Set(["planned", "in_progress", "done"]);
  let status: "planned" | "in_progress" | "done" | undefined;
  if (body?.status !== undefined) {
    if (typeof body.status !== "string" || !statuses.has(body.status)) {
      return NextResponse.json(
        { error: "status must be planned, in_progress, or done" },
        { status: 400 },
      );
    }
    status = body.status as typeof status;
  }
  if (
    body?.stageId !== undefined &&
    (typeof body.stageId !== "string" || !recordIdPattern.test(body.stageId))
  ) {
    return NextResponse.json({ error: "invalid stageId" }, { status: 400 });
  }
  const stageId = typeof body?.stageId === "string" ? body.stageId : undefined;
  // Optional local wall-clock range for time_block nodes; the core schema
  // enforces pairing/kind/ordering rules. endsAt may be 24:00 (day boundary);
  // startsAt must be a regular HH:mm.
  const startsAt =
    typeof body?.startsAt === "string" && isWallClockStart(body.startsAt)
      ? body.startsAt
      : undefined;
  const endsAt =
    typeof body?.endsAt === "string" && isWallClockEnd(body.endsAt)
      ? body.endsAt
      : undefined;
  if ((body?.startsAt !== undefined || body?.endsAt !== undefined) && (!startsAt || !endsAt)) {
    return NextResponse.json(
      { error: "startsAt and endsAt must both be HH:mm" },
      { status: 400 },
    );
  }
  // Optional span end (007.1); the core schema enforces the kind/range rules.
  if (
    body?.endsDate !== undefined &&
    (typeof body.endsDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.endsDate))
  ) {
    return NextResponse.json({ error: "endsDate must be YYYY-MM-DD" }, { status: 400 });
  }
  const refTaskId = parseRefTaskId(body?.refTaskId);
  if (refTaskId === null) {
    return scheduleError(400, "SCHEDULE_INVALID_ARGUMENT", "invalid refTaskId", { field: "refTaskId" });
  }
  // An explicit id is allowed so undo-delete can restore the original record.
  const id =
    typeof body?.id === "string" && recordIdPattern.test(body.id)
      ? body.id
      : randomUUID();

  let result;
  try {
    result = await putItem(getWorkspaceRoot(), actor, {
      id,
      projectId: body.projectId,
      ...(body.plainDate !== undefined ? { plainDate: body.plainDate as string } : {}),
      title,
      kind: body.kind,
      ...(status ? { status } : {}),
      ...(stageId ? { stageId } : {}),
      ...(startsAt && endsAt ? { startsAt, endsAt } : {}),
      ...(body.endsDate !== undefined ? { endsDate: body.endsDate as string } : {}),
      ...(refTaskId ? { refTaskId } : {}),
    });
  } catch (error) {
    // Core schema rejects invalid combinations (unpaired/overnight ranges).
    if (isZodError(error)) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
  if (actor === "ai") {
    if (result.status === "pending") return NextResponse.json({ status: "pending", item: result.record, proposalId: result.proposalId, operationId: result.operationId }, { status: 202 });
    return NextResponse.json({ status: "applied", item: result.record }, { status: 201 });
  }
  return NextResponse.json({ item: result.record }, { status: 201 });
}

export const POST = withScheduleHeaders(postItem);
