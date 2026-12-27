import { NextResponse } from "next/server";
import { addStage, stageColorTokenSchema } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { withScheduleHeaders } from "@/app/lib/schedule-http";

const recordIdPattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

async function postStage(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    title?: unknown;
    colorToken?: unknown;
    wipLimit?: unknown;
  } | null;

  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  const colorToken = stageColorTokenSchema.safeParse(body?.colorToken);
  if (!colorToken.success) {
    return NextResponse.json({ error: "invalid colorToken" }, { status: 400 });
  }
  // An explicit id is allowed so undo-delete can restore the original stage.
  if (
    body?.id !== undefined &&
    (typeof body.id !== "string" || !recordIdPattern.test(body.id))
  ) {
    return NextResponse.json({ error: "invalid stage id" }, { status: 400 });
  }
  const id = typeof body?.id === "string" ? body.id : undefined;

  // 013.2: the optional WIP limit rides the EXISTING stage route — one field on
  // the existing create call, no new route and no new write path.
  let wipLimit: number | undefined;
  if (body?.wipLimit !== undefined) {
    if (
      typeof body.wipLimit !== "number" ||
      !Number.isInteger(body.wipLimit) ||
      body.wipLimit <= 0
    ) {
      return NextResponse.json({ error: "invalid wipLimit" }, { status: 400 });
    }
    wipLimit = body.wipLimit;
  }

  const stage = await addStage(getWorkspaceRoot(), {
    ...(id ? { id } : {}),
    title,
    colorToken: colorToken.data,
    ...(wipLimit !== undefined ? { wipLimit } : {}),
  });
  return NextResponse.json({ stage }, { status: 201 });
}

export const POST = withScheduleHeaders(postStage);
