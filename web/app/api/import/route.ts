import { dirname } from "node:path";
import { NextResponse } from "next/server";
import { importWorkspace } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { withScheduleHeaders } from "@/app/lib/schedule-http";

async function importWorkspaceRoute(request: Request) {
  const body = await request.json().catch(() => null);
  if (body === null) {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const root = getWorkspaceRoot();
  const backupsRoot = `${dirname(root)}/backups`;
  try {
    const { backupDir } = await importWorkspace(root, body, backupsRoot);
    return NextResponse.json({ ok: true, backupDir });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Invalid workspace file";
    return NextResponse.json({ error: `Invalid workspace file: ${message}` }, { status: 400 });
  }
}

export const POST = withScheduleHeaders(importWorkspaceRoute);
