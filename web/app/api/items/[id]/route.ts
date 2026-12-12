import { NextResponse } from "next/server";
import { deleteItem, getItem, isWallClockEnd, isWallClockStart, putItem } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";

const recordIdPattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

// Only core schema (Zod) messages are safe to echo; anything else may carry
// server filesystem paths. ZodError is matched by name so the web package
// needs no direct zod dependency.
function isZodError(error: unknown): error is Error {
  return error instanceof Error && error.name === "ZodError";
}

function invalidIdResponse(id: string) {
  return recordIdPattern.test(id)
    ? null
    : NextResponse.json({ error: "invalid item id" }, { status: 400 });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const invalid = invalidIdResponse(id);
  if (invalid) return invalid;
  const root = getWorkspaceRoot();
  const existing = await getItem(root, id);
  if (!existing) {
    return NextResponse.json({ error: "item not found" }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as {
    projectId?: unknown;
    plainDate?: unknown;
    title?: unknown;
    kind?: unknown;
    status?: unknown;
    stageId?: unknown;
    startsAt?: unknown;
    endsAt?: unknown;
    estimatedMinutes?: unknown;
    endsDate?: unknown;
    timelineRank?: unknown;
    assigneeId?: unknown;
  } | null;

  // Move (projectId/plainDate), title edit, and stage assignment share this
  // route; absent fields keep their existing values. stageId accepts a string
  // (assign) or null (clear).
  let title = existing.title;
  if (body?.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }
    if (body.title.trim().length > 80) {
      return NextResponse.json({ error: "Title must be 80 characters or fewer" }, { status: 400 });
    }
    title = body.title.trim();
  }

  let stageId = existing.stageId;
  if (body?.stageId !== undefined) {
    if (body.stageId === null) {
      stageId = undefined;
    } else if (typeof body.stageId === "string" && recordIdPattern.test(body.stageId)) {
      stageId = body.stageId;
    } else {
      return NextResponse.json({ error: "invalid stageId" }, { status: 400 });
    }
  }

  // Kind/status patches (inspector form). Changing kind away from time_block
  // requires clearing the time range in the same patch (core schema rule).
  let kind = existing.kind;
  if (body?.kind !== undefined) {
    if (typeof body.kind !== "string" || !["milestone", "task", "time_block"].includes(body.kind)) {
      return NextResponse.json({ error: "invalid kind" }, { status: 400 });
    }
    kind = body.kind as typeof kind;
  }
  let status = existing.status;
  if (body?.status !== undefined) {
    if (typeof body.status !== "string" || !["planned", "in_progress", "done"].includes(body.status)) {
      return NextResponse.json({ error: "invalid status" }, { status: 400 });
    }
    status = body.status as typeof status;
  }

  // Time-range patch (week agenda move/resize): both ends together, HH:mm;
  // explicit null pair clears the range (unschedule). endsAt may be 24:00
  // (day boundary); startsAt must be a regular HH:mm.
  let startsAt = existing.startsAt;
  let endsAt = existing.endsAt;
  if (body?.startsAt !== undefined || body?.endsAt !== undefined) {
    if (body?.startsAt === null && body?.endsAt === null) {
      startsAt = undefined;
      endsAt = undefined;
    } else if (
      typeof body?.startsAt !== "string" ||
      !isWallClockStart(body.startsAt) ||
      typeof body?.endsAt !== "string" ||
      !isWallClockEnd(body.endsAt)
    ) {
      return NextResponse.json(
        { error: "startsAt and endsAt must both be HH:mm" },
        { status: 400 },
      );
    } else {
      startsAt = body.startsAt;
      endsAt = body.endsAt;
    }
  }

  // 006.3 estimate patch: a non-negative integer sets it, explicit null
  // clears it (undo restore), absent keeps the existing value.
  let estimatedMinutes = existing.estimatedMinutes;
  if (body?.estimatedMinutes !== undefined) {
    if (body.estimatedMinutes === null) {
      estimatedMinutes = undefined;
    } else if (
      typeof body.estimatedMinutes === "number" &&
      Number.isInteger(body.estimatedMinutes) &&
      body.estimatedMinutes >= 0
    ) {
      estimatedMinutes = body.estimatedMinutes;
    } else {
      return NextResponse.json({ error: "invalid estimatedMinutes" }, { status: 400 });
    }
  }

  // 007.1 endsDate patch: YYYY-MM-DD sets it, explicit null clears it,
  // absent keeps the existing value. Kind/range rules are the core schema's
  // (rejected below as ZodError → 400).
  let endsDate = existing.endsDate;
  if (body?.endsDate !== undefined) {
    if (body.endsDate === null) {
      endsDate = undefined;
    } else if (typeof body.endsDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.endsDate)) {
      endsDate = body.endsDate;
    } else {
      return NextResponse.json({ error: "endsDate must be YYYY-MM-DD" }, { status: 400 });
    }
  }

  // 011.4: the timeline's row rank — a string sets it, an explicit null
  // clears it (the undo restore path), absent keeps the existing value. The
  // shape is the core schema's business.
  let timelineRank = existing.timelineRank;
  if (body?.timelineRank !== undefined) {
    if (body.timelineRank === null) {
      timelineRank = undefined;
    } else if (typeof body.timelineRank === "string" && body.timelineRank.length > 0) {
      timelineRank = body.timelineRank;
    } else {
      return NextResponse.json({ error: "invalid timelineRank" }, { status: 400 });
    }
  }

  // 012.1: the item's assignee — a string sets it, an explicit null clears
  // it, absent keeps the existing value. Whether the id RESOLVES to a member
  // that exists is the core service's rule (this route does not know the
  // workspace), so a dangling reference fails there and lands as a 400 here.
  let assigneeId = existing.assigneeId;
  if (body?.assigneeId !== undefined) {
    if (body.assigneeId === null) {
      assigneeId = undefined;
    } else if (typeof body.assigneeId === "string" && recordIdPattern.test(body.assigneeId)) {
      assigneeId = body.assigneeId;
    } else {
      return NextResponse.json({ error: "invalid assigneeId" }, { status: 400 });
    }
  }

  const projectId =
    typeof body?.projectId === "string" && body.projectId ? body.projectId : existing.projectId;
  // plainDate: string sets, explicit null clears (unschedule to inbox),
  // absent keeps the existing value. Undated items are valid (inbox).
  let plainDate = existing.plainDate ?? null;
  if (body?.plainDate !== undefined) {
    if (body.plainDate === null) {
      plainDate = null;
    } else if (typeof body.plainDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.plainDate)) {
      plainDate = body.plainDate;
    } else {
      return NextResponse.json({ error: "plainDate must be YYYY-MM-DD" }, { status: 400 });
    }
  }
  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }

  let result;
  try {
    result = await putItem(root, "human", {
      id: existing.id,
      projectId,
      ...(plainDate ? { plainDate } : {}),
      title,
      kind,
      status,
      // Preserve fields this route does not edit so moves/edits never strip them.
      ...(stageId ? { stageId } : {}),
      ...(startsAt && endsAt ? { startsAt, endsAt } : {}),
      // Minutes fields are write-separate (timer credit / inspector estimate):
      // absent from a patch ⇒ carry the existing values forward.
      ...(existing.actualMinutes !== undefined
        ? { actualMinutes: existing.actualMinutes }
        : {}),
      ...(estimatedMinutes !== undefined ? { estimatedMinutes } : {}),
      ...(endsDate ? { endsDate } : {}),
      // 011.4: the rank rides along with every other write — a move, a
      // resize or an inspector edit must never strip it.
      ...(timelineRank ? { timelineRank } : {}),
      // 012.1: the assignee rides along the same way — an unrelated edit must
      // never strip the field the route does not know about.
      ...(assigneeId ? { assigneeId } : {}),
    });
  } catch (error) {
    // Core schema rejects invalid ranges (unpaired, overnight, wrong kind).
    // Only ZodError messages are safe to echo; anything else may carry
    // server filesystem paths, so it gets a fixed message.
    if (isZodError(error)) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
  return NextResponse.json({ item: result.record });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const invalid = invalidIdResponse(id);
  if (invalid) return invalid;
  const deleted = await deleteItem(getWorkspaceRoot(), id);
  if (!deleted) {
    return NextResponse.json({ error: "item not found" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
