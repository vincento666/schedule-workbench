// Cross-platform stand-in for the guard's build command.
//
// `web/scripts/distdir-guard.mjs` runs its build through
// `spawnSync("pnpm", ["run", "build"])`. The earlier test shadowed a real
// `pnpm` with a `#!/bin/sh` script first on PATH; Windows cannot run that
// extensionless POSIX shim (pnpm is a `.cmd` shim there). Preloading this module
// replaces the spawn with an immediate status instead, keeping the wiring under
// test identical on every platform.
const childProcess = require("node:child_process");

childProcess.spawnSync = function stubBuild() {
  return {
    status: Number(process.env.SCHEDULE_WORKBENCH_STUB_BUILD_EXIT ?? "1"),
    stdout: "",
    stderr: "",
    signal: null,
  };
};
