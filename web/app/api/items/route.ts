import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { putItem } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";

const kinds = new Set(["milestone", "task", "time_block"]);

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    projectId?: unknown;
    plainDate?: unknown;
    title?: unknown;
    kind?: unknown;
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
  if (typeof body?.plainDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.plainDate)) {
    return NextResponse.json({ error: "plainDate must be YYYY-MM-DD" }, { status: 400 });
  }
  if (typeof body?.kind !== "string" || !kinds.has(body.kind)) {
    return NextResponse.json({ error: "kind must be milestone, task, or time_block" }, { status: 400 });
  }
  // An explicit id is allowed so undo-delete can restore the original record.
  const id =
    typeof body?.id === "string" && /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(body.id)
      ? body.id
      : randomUUID();

  const result = await putItem(getWorkspaceRoot(), "human", {
    id,
    projectId: body.projectId,
    plainDate: body.plainDate,
    title,
    kind: body.kind,
  });
  return NextResponse.json({ item: result.record }, { status: 201 });
}
