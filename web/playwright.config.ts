import { defineConfig } from "@playwright/test";

// Pin the time zone so "today" assertions are deterministic regardless of the
// machine running the suite. Setting it here covers the test runner process
// (Node respects TZ at runtime on POSIX); the browser context gets the same
// zone via `use.timezoneId`, and the dev server inherits it below.
process.env.TZ = "Asia/Shanghai";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3210",
    timezoneId: "Asia/Shanghai",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "pnpm run dev",
    url: "http://localhost:3210/prototype",
    timeout: 60000,
    reuseExistingServer: !process.env.CI,
    env: {
      TZ: "Asia/Shanghai",
      // Fix the matrix date range so existing fixture-based e2e tests stay stable.
      SCHEDULE_WORKBENCH_TODAY: "2026-07-22",
      // Test-only seed/clear endpoints exist only for the e2e harness.
      SCHEDULE_WORKBENCH_ENABLE_TEST_ENDPOINTS: "1",
    },
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
});
