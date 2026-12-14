import path from "node:path";
import { defineConfig } from "@playwright/test";

// Pin the time zone so "today" assertions are deterministic regardless of the
// machine running the suite. Setting it here covers the test runner process
// (Node respects TZ at runtime on POSIX); the browser context gets the same
// zone via `use.timezoneId`, and the spawned server inherits it below.
process.env.TZ = "Asia/Shanghai";

// Isolation contract (004.UAT R3 item 9): the e2e harness owns port 3211 and
// its own throwaway data root. It must NEVER touch the manual-UAT dev server
// on port 3210 or its data at .local-data/default-workspace — three incidents
// of e2e writes landing in the user workspace prompted this. Set on the
// config's own process so test-side helpers (e.g. today-timezone's
// workspaceJsonPath) resolve the same root; webServer.env passes it to the
// spawned dev server. (.local-data/ is gitignored.)
const e2eRoot = path.resolve(import.meta.dirname, "..", ".local-data", "e2e-workspace");
process.env.SCHEDULE_WORKBENCH_ROOT = e2eRoot;

export default defineConfig({
  testDir: "./e2e",
  // 008.1: the screenshot capture writes into the tracked, locked
  // specs/002-interaction-prototype/screenshots/ baseline — outside this
  // harness's three isolation axes. The default gate must never write inside the
  // repository; refreshing a closed slice's UAT evidence is a deliberate act,
  // run through playwright.capture.config.ts / `pnpm capture:screenshots`.
  // Consequence: the default collected count is one lower than the raw spec
  // count. That is correct behavior, not a regression.
  //
  // 013.1 (DECIDED-2): the board's OWN capture writes into
  // specs/013-board-view/screenshots/ — also inside the repository, and also
  // reached only through its own capture path
  // (playwright.board-capture.config.ts / `pnpm capture:board`). The default
  // gate ignores it for the same reason.
  testIgnore: ["**/screenshots.spec.ts", "**/board-screenshots.spec.ts"],
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3211",
    timezoneId: "Asia/Shanghai",
    trace: "retain-on-failure",
  },
  webServer: {
    // `pnpm run dev` hardcodes -p 3210 (the UAT port) — and next dev is a
    // per-directory singleton, so a second dev server on 3211 refuses to boot
    // while the UAT server runs. The gate therefore serves a production build.
    // The build MUST use its own distDir: sharing `.next` with a running dev
    // server corrupts its cache and makes it serve stale chunks (004.UAT R4
    // incident). SCHEDULE_WORKBENCH_NEXT_DIST_DIR is honored by next.config.ts.
    // 008.1: the guard is needed because that build rewrites two tracked files —
    // next-env.d.ts starts importing from `.next-e2e` and tsconfig.json grows
    // include globs — which used to leave the working tree dirty after every gate
    // run. It restores them as soon as the build finishes, BEFORE this server
    // starts; an earlier revision restored on exit and silently never ran,
    // because Playwright tears the webServer down without delivering SIGINT.
    command: "node scripts/distdir-guard.mjs serve",
    url: "http://localhost:3211/prototype",
    timeout: 120000,
    reuseExistingServer: !process.env.CI,
    env: {
      TZ: "Asia/Shanghai",
      // Dedicated throwaway data root — never .local-data/default-workspace.
      SCHEDULE_WORKBENCH_ROOT: e2eRoot,
      // Isolated build output — never share .next with the dev server.
      SCHEDULE_WORKBENCH_NEXT_DIST_DIR: ".next-e2e",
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
