import { NextResponse } from "next/server";
import {
  deleteStage,
  moveStage,
  recolorStage,
  renameStage,
  setStageWipLimit,
  stageColorTokenSchema,
} from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { withScheduleHeaders } from "@/app/lib/schedule-http";

const recordIdPattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

function invalidIdResponse(id: string) {
  return recordIdPattern.test(id)
    ? null
    : NextResponse.json({ error: "invalid stage id" }, { status: 400 });
}

// One route, four operations discriminated by body shape:
// { title } rename, { colorToken } recolor, { direction } move,
// { wipLimit } set the column's WIP limit (null clears it).
async function putStage(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const invalid = invalidIdResponse(id);
  if (invalid) return invalid;
  const root = getWorkspaceRoot();

  const body = (await request.json().catch(() => null)) as {
    title?: unknown;
    colorToken?: unknown;
    direction?: unknown;
    wipLimit?: unknown;
  } | null;

  try {
    if (body?.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return NextResponse.json({ error: "Title is required" }, { status: 400 });
      }
      const stage = await renameStage(root, id, body.title.trim());
      return NextResponse.json({ stage });
    }
    if (body?.colorToken !== undefined) {
      const colorToken = stageColorTokenSchema.safeParse(body.colorToken);
      if (!colorToken.success) {
        return NextResponse.json({ error: "invalid colorToken" }, { status: 400 });
      }
      const stage = await recolorStage(root, id, colorToken.data);
      return NextResponse.json({ stage });
    }
    if (body?.direction === "up" || body?.direction === "down") {
      const stages = await moveStage(root, id, body.direction);
      return NextResponse.json({ stages });
    }
    // 013.2: a positive integer sets the WIP limit; an explicit null CLEARS it
    // (the field is removed, not set to null) — the same set/clear shape the
    // item route's optional fields use.
    if (body?.wipLimit !== undefined) {
      if (body.wipLimit === null) {
        const stage = await setStageWipLimit(root, id, null);
        return NextResponse.json({ stage });
      }
      if (
        typeof body.wipLimit !== "number" ||
        !Number.isInteger(body.wipLimit) ||
        body.wipLimit <= 0
      ) {
        return NextResponse.json({ error: "invalid wipLimit" }, { status: 400 });
      }
      const stage = await setStageWipLimit(root, id, body.wipLimit);
      return NextResponse.json({ stage });
    }
    return NextResponse.json(
      { error: "expected title, colorToken, direction, or wipLimit" },
      { status: 400 },
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("stage not found")) {
      return NextResponse.json({ error: "stage not found" }, { status: 404 });
    }
    throw error;
  }
}

async function deleteStageRoute(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const invalid = invalidIdResponse(id);
  if (invalid) return invalid;
  try {
    await deleteStage(getWorkspaceRoot(), id);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("stage not found")) {
      return NextResponse.json({ error: "stage not found" }, { status: 404 });
    }
    throw error;
  }
  return new NextResponse(null, { status: 204 });
}

export const PUT = withScheduleHeaders(putStage);
export const DELETE = withScheduleHeaders(deleteStageRoute);
