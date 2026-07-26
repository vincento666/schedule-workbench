import { NextResponse } from "next/server";
import { deleteItem, getItem, putItem } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";

const recordIdPattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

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
  } | null;

  // Move (projectId/plainDate) and title edit share this route; absent fields
  // keep their existing values.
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

  const projectId =
    typeof body?.projectId === "string" && body.projectId ? body.projectId : existing.projectId;
  const plainDate =
    typeof body?.plainDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.plainDate)
      ? body.plainDate
      : (existing.plainDate ?? null);
  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }
  if (!plainDate) {
    return NextResponse.json({ error: "plainDate must be YYYY-MM-DD" }, { status: 400 });
  }

  const result = await putItem(root, "human", {
    id: existing.id,
    projectId,
    plainDate,
    title,
    kind: existing.kind,
    status: existing.status,
  });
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
