import { NextResponse } from "next/server";

// Core timer state-machine rejections map to 409 (conflict with the current
// session state); their fixed messages carry no server internals, so they are
// safe to echo. ZodError stays 400 per the existing route convention; anything
// else may carry filesystem paths and gets a fixed 500 message.
const conflictMessages = new Set([
  "no active timer",
  "timer is already paused",
  "timer is not paused",
]);

export function timerErrorResponse(error: unknown): NextResponse {
  if (error instanceof Error) {
    if (conflictMessages.has(error.message)) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  }
  return NextResponse.json({ error: "internal error" }, { status: 500 });
}
