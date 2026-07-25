import { NextResponse } from "next/server";
import { listProjects, putProject } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";

export async function POST(request: Request) {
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
  if (existing.some((p) => p.title.toLowerCase() === title.toLowerCase())) {
    return NextResponse.json(
      { error: `A project named "${title}" already exists` },
      { status: 409 },
    );
  }

  const project = await putProject(root, { title });
  return NextResponse.json({ project }, { status: 201 });
}
