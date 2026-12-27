import { NextResponse } from "next/server";
import { resumeTimer } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { withScheduleHeaders } from "@/app/lib/schedule-http";
import { timerErrorResponse } from "@/app/lib/timer-errors";

async function resumeTimerRoute() {
  try {
    const workspace = await resumeTimer(getWorkspaceRoot(), new Date());
    return NextResponse.json({ activeTimer: workspace.activeTimer ?? null });
  } catch (error) {
    return timerErrorResponse(error);
  }
}

export const POST = withScheduleHeaders(resumeTimerRoute);
