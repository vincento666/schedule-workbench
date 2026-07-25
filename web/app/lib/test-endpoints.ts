import { NextResponse } from "next/server";

/** Test-only endpoints return 404 unless explicitly enabled (Playwright sets this). */
export function testEndpointsEnabled(): boolean {
  return process.env.SCHEDULE_WORKBENCH_ENABLE_TEST_ENDPOINTS === "1";
}

export function testEndpointDisabledResponse(): NextResponse {
  return NextResponse.json({ error: "not found" }, { status: 404 });
}
