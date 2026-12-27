import { NextResponse } from "next/server";
import { exportWorkspace } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { withScheduleHeaders } from "@/app/lib/schedule-http";

async function getExport() {
  const data = await exportWorkspace(getWorkspaceRoot());
  const filename = `schedule-workbench-${new Date().toISOString().slice(0, 10)}.json`;
  return new NextResponse(`${JSON.stringify(data, null, 2)}\n`, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

export const GET = withScheduleHeaders(getExport);
