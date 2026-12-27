import { NextResponse } from "next/server";
import { deleteProject, listProjects, putProject } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { withScheduleHeaders } from "@/app/lib/schedule-http";

const recordIdPattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

async function putProjectRoute(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!recordIdPattern.test(id)) {
    return NextResponse.json({ error: "invalid project id" }, { status: 400 });
  }
  const body = (await request.json().catch(() => null)) as { title?: unknown } | null;
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (title.length > 40) {
    return NextResponse.json({ error: "Title must be 40 characters or fewer" }, { status: 400 });
  }

  const root = getWorkspaceRoot();
  const existing = await listProjects(root);
  if (!existing.some((p) => p.id === id)) {
    return NextResponse.json({ error: "project not found" }, { status: 404 });
  }
  // putProject with an explicit id renames in place (version + 1).
  const project = await putProject(root, { id, title });
  return NextResponse.json({ project });
}

async function deleteProjectRoute(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!recordIdPattern.test(id)) {
    return NextResponse.json({ error: "invalid project id" }, { status: 400 });
  }
  // deleteProject cascades to every item of the project (dated and undated).
  const deleted = await deleteProject(getWorkspaceRoot(), id);
  if (!deleted) {
    return NextResponse.json({ error: "project not found" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}

export const PUT = withScheduleHeaders(putProjectRoute);
export const DELETE = withScheduleHeaders(deleteProjectRoute);
