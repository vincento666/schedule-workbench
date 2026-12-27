import { NextResponse } from "next/server";
import { getActiveTimer, getItem, stopTimer } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { withScheduleHeaders } from "@/app/lib/schedule-http";
import { timerErrorResponse } from "@/app/lib/timer-errors";

async function stopTimerRoute() {
  const root = getWorkspaceRoot();
  // Read the session first (through the core service surface, 006.4a) so the
  // response can carry the credited item (mirrors the items PUT `{ item }`
  // convention) — stopTimer clears it. Inside the try: a corrupt
  // workspace.json surfaces as the controlled JSON error shape, not an
  // unhandled throw.
  let timer;
  try {
    timer = await getActiveTimer(root);
    if (!timer) {
      return NextResponse.json({ error: "no active timer" }, { status: 409 });
    }
    await stopTimer(root, new Date());
  } catch (error) {
    return timerErrorResponse(error);
  }
  const item = await getItem(root, timer.itemId);
  return NextResponse.json({ activeTimer: null, item });
}

export const POST = withScheduleHeaders(stopTimerRoute);
