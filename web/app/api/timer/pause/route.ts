import { NextResponse } from "next/server";
import { pauseTimer } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { withScheduleHeaders } from "@/app/lib/schedule-http";
import { timerErrorResponse } from "@/app/lib/timer-errors";

async function pauseTimerRoute() {
  try {
    const workspace = await pauseTimer(getWorkspaceRoot(), new Date());
    return NextResponse.json({ activeTimer: workspace.activeTimer ?? null });
  } catch (error) {
    return timerErrorResponse(error);
  }
}

export const POST = withScheduleHeaders(pauseTimerRoute);
