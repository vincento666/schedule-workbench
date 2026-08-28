import { NextResponse } from "next/server";
import { setDailyCapacityMinutes } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";

export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    dailyCapacityMinutes?: unknown;
  } | null;

  const minutes = body?.dailyCapacityMinutes;
  if (typeof minutes !== "number" || !Number.isInteger(minutes) || minutes <= 0) {
    return NextResponse.json(
      { error: "dailyCapacityMinutes must be a positive integer" },
      { status: 400 },
    );
  }

  try {
    const workspace = await setDailyCapacityMinutes(getWorkspaceRoot(), minutes);
    return NextResponse.json({ workspace });
  } catch (error) {
    // Same convention as the item routes: only ZodError messages are echoed.
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}
