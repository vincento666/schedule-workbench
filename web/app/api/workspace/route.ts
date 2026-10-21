import { NextResponse } from "next/server";
import {
  setDailyCapacityMinutes,
  setWeekStart,
  weekStartSchema,
  type Workspace,
} from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";

export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    dailyCapacityMinutes?: unknown;
    weekStart?: unknown;
  } | null;

  const minutes = body?.dailyCapacityMinutes;
  const weekStart = body?.weekStart;

  // 010.1: the week start joins the daily capacity as a writable workspace
  // field. Both are optional, at least one is required, and every value is
  // validated BEFORE any write — a rejected PATCH leaves the workspace alone.
  if (minutes === undefined && weekStart === undefined) {
    return NextResponse.json(
      { error: "dailyCapacityMinutes or weekStart is required" },
      { status: 400 },
    );
  }

  let capacity: number | undefined;
  if (minutes !== undefined) {
    if (typeof minutes !== "number" || !Number.isInteger(minutes) || minutes <= 0) {
      return NextResponse.json(
        { error: "dailyCapacityMinutes must be a positive integer" },
        { status: 400 },
      );
    }
    capacity = minutes;
  }

  // The type comes from the core schema — the truth source — so this file
  // does not write out the `"monday" | "sunday"` union a second time (the web
  // side has exactly one declaration, in `web/app/lib/week-start.ts`).
  let start: Workspace["weekStart"] | undefined;
  if (weekStart !== undefined) {
    const parsed = weekStartSchema.safeParse(weekStart);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "weekStart must be monday or sunday" },
        { status: 400 },
      );
    }
    start = parsed.data;
  }

  try {
    const root = getWorkspaceRoot();
    // At least one field is required, so at least one write runs. The week
    // start is applied first; each write bumps the workspace version.
    let workspace: Workspace | undefined;
    if (start !== undefined) {
      workspace = await setWeekStart(root, start);
    }
    if (capacity !== undefined) {
      workspace = await setDailyCapacityMinutes(root, capacity);
    }
    return NextResponse.json({ workspace });
  } catch (error) {
    // Same convention as the item routes: only ZodError messages are echoed.
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}
