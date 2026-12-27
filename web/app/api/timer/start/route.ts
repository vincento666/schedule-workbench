import { NextResponse } from "next/server";
import { startTimer, timerModeSchema } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { withScheduleHeaders } from "@/app/lib/schedule-http";
import { timerErrorResponse } from "@/app/lib/timer-errors";

async function startTimerRoute(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    itemId?: unknown;
    mode?: unknown;
  } | null;

  if (typeof body?.itemId !== "string" || !body.itemId) {
    return NextResponse.json({ error: "itemId is required" }, { status: 400 });
  }
  const mode = timerModeSchema.safeParse(body?.mode);
  if (!mode.success) {
    return NextResponse.json(
      { error: "mode must be countdown, countup, or pomodoro" },
      { status: 400 },
    );
  }

  try {
    const workspace = await startTimer(
      getWorkspaceRoot(),
      body.itemId,
      mode.data,
      new Date(),
    );
    return NextResponse.json({ activeTimer: workspace.activeTimer ?? null });
  } catch (error) {
    // Unknown item id: the core throws before mutating anything.
    if (error instanceof Error && error.message.startsWith("item not found")) {
      return NextResponse.json({ error: "item not found" }, { status: 404 });
    }
    return timerErrorResponse(error);
  }
}

export const POST = withScheduleHeaders(startTimerRoute);
