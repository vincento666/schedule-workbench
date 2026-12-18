// Cross-platform stand-in for the guard's build command.
//
// `web/scripts/distdir-guard.mjs` runs its build through
// `spawnSync("pnpm", ["run", "build"])`. The original test shadowed a real
// `pnpm` with a `#!/bin/sh` script placed first on PATH; that cannot work on
// Windows, where pnpm is a `.cmd` shim and `spawnSync` without a shell cannot
// resolve it, so the shim would never be found.
//
// Preloading this module (`node --require`) replaces the spawn with an
// immediate failure instead. The wiring under test is unchanged — the build's
// exit status must reach the guard's own exit status — and it behaves the same
// on every platform. The status is read from the environment so a test can pin
// both the failure and success paths.
const childProcess = require("node:child_process");

childProcess.spawnSync = function stubBuild() {
  return {
    status: Number(process.env.SCHEDULE_WORKBENCH_STUB_BUILD_EXIT ?? "1"),
    stdout: "",
    stderr: "",
    signal: null,
  };
};
