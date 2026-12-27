import { NextResponse } from "next/server";
import { listProjects, projectColorTokenSchema, putProject } from "@schedule-workbench/core";
import type { ProjectColorToken } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { withScheduleHeaders } from "@/app/lib/schedule-http";

const recordIdPattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

async function postProject(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    title?: unknown;
    id?: unknown;
    colorToken?: unknown;
  } | null;
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (title.length > 40) {
    return NextResponse.json({ error: "Title must be 40 characters or fewer" }, { status: 400 });
  }
  // An explicit id (plus original colorToken) is allowed so undo-delete can
  // restore the original record.
  if (
    body?.id !== undefined &&
    (typeof body.id !== "string" || !recordIdPattern.test(body.id))
  ) {
    return NextResponse.json({ error: "invalid project id" }, { status: 400 });
  }
  let colorToken: ProjectColorToken | undefined;
  if (body?.colorToken !== undefined) {
    const parsed = projectColorTokenSchema.safeParse(body.colorToken);
    if (!parsed.success) {
      return NextResponse.json({ error: "invalid colorToken" }, { status: 400 });
    }
    colorToken = parsed.data;
  }

  const root = getWorkspaceRoot();
  const existing = await listProjects(root);
  // An explicit id must not overwrite an existing project; undo-restore is
  // unaffected because the deleted project's id is free again by then.
  if (typeof body?.id === "string" && existing.some((p) => p.id === body.id)) {
    return NextResponse.json(
      { error: `A project with id "${body.id}" already exists` },
      { status: 409 },
    );
  }
  if (existing.some((p) => p.title.toLowerCase() === title.toLowerCase())) {
    return NextResponse.json(
      { error: `A project named "${title}" already exists` },
      { status: 409 },
    );
  }

  const project = await putProject(root, {
    title,
    ...(typeof body?.id === "string" ? { id: body.id } : {}),
    ...(colorToken ? { colorToken } : {}),
  });
  return NextResponse.json({ project }, { status: 201 });
}

export const POST = withScheduleHeaders(postProject);
