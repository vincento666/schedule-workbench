// 008.1: distDir build guard.
//
// Both build gates in this project deliberately use a private distDir rather than
// `.next`, because sharing `.next` with a live dev server corrupts its cache and
// makes it serve stale chunks (004.UAT R4 incident):
//
//   - the e2e gate builds `.next-e2e` (web/playwright.config.ts webServer)
//   - the production build gate builds `.next-gate` (loop/VERIFIERS.md)
//
// But a build under a non-default distDir rewrites two TRACKED files:
// `web/next-env.d.ts` starts importing from that distDir, and `web/tsconfig.json`
// grows include globs for it. VERIFIERS.md documented "restore these afterwards"
// as a manual step, which meant a gate run left the working tree dirty. Observed
// 2026-10-15: a full gate overwrote both 002 baseline PNGs and left next-env.d.ts
// pointing at `.next-e2e`.
//
// This module is the mechanism that replaces that discipline. Two modes:
//
//   serve       — the e2e webServer: build `.next-e2e`, restore, then serve 3211
//   build-gate  — the production build: build `.next-gate`, restore, exit
//
// Why restore immediately after the build rather than when the server exits: the
// first version restored from `server.on("exit")` plus SIGINT/SIGTERM handlers.
// All of its unit tests passed and the gate still came back dirty, because
// Playwright tears the webServer down without delivering those signals, so the
// restore code never ran. Restoring right after the build removes the dependency
// on kill semantics entirely, and it is safe because neither `next start` nor a
// finished build reads next-env.d.ts — it is a TypeScript type reference only.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** Tracked files a distDir-switched build rewrites. */
export const RESTORED_FILES = ["next-env.d.ts", "tsconfig.json"];

/** distDir per mode. Set here rather than at the call site so neither gate can be
 *  invoked in a way that dirties the tree. */
export const DIST_DIRS = { serve: ".next-e2e", "build-gate": ".next-gate" };

/** rootDir -> (file -> original content). Module-level: the guard owns the whole
 *  build lifetime, so an in-memory snapshot leaves no artifacts behind. */
const backups = new Map();

export function snapshot(rootDir) {
  if (backups.has(rootDir)) {
    return;
  }
  const captured = new Map();
  for (const file of RESTORED_FILES) {
    const full = path.join(rootDir, file);
    if (existsSync(full)) {
      captured.set(file, readFileSync(full, "utf8"));
    }
  }
  backups.set(rootDir, captured);
}

/** No-op when nothing was captured, so a restore with no snapshot is safe. */
export function restore(rootDir) {
  const captured = backups.get(rootDir);
  if (!captured) {
    return;
  }
  for (const [file, content] of captured) {
    writeFileSync(path.join(rootDir, file), content);
  }
  backups.delete(rootDir);
}

/**
 * Snapshot, run the build, restore — on every outcome, including a throw.
 * Returns whatever `runBuild` returned (the build exit status).
 */
export function buildThenRestore(rootDir, runBuild) {
  snapshot(rootDir);
  try {
    return runBuild();
  } finally {
    restore(rootDir);
  }
}

/**
 * The e2e gate orchestration: build under the isolated distDir, restore, then
 * serve — and serve only if the build succeeded.
 *
 * The ordering is load-bearing and was previously unpinned: restoring on server
 * exit instead of after the build left every helper test green while the gate
 * still came back dirty. Splitting this out lets a test assert that the tree is
 * already clean at the moment `serve` is called.
 */
export function runGate({ webDir, build, serve }) {
  const status = buildThenRestore(webDir, build);
  if (status !== 0) {
    return status;
  }
  serve();
  return 0;
}

/** Run `next build` under `distDir`, streaming its output. */
function buildIn(webDir, distDir) {
  return spawnSync("pnpm", ["run", "build"], {
    cwd: webDir,
    stdio: "inherit",
    env: { ...process.env, SCHEDULE_WORKBENCH_NEXT_DIST_DIR: distDir },
  }).status ?? 1;
}

function main(mode) {
  const webDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

  if (mode === "serve") {
    const status = runGate({
      webDir,
      build: () => buildIn(webDir, DIST_DIRS.serve),
      serve: () => {
        const server = spawn("pnpm", ["exec", "next", "start", "-p", "3211"], {
          cwd: webDir,
          stdio: "inherit",
        });
        for (const signal of ["SIGINT", "SIGTERM"]) {
          process.on(signal, () => server.kill(signal));
        }
        server.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
      },
    });
    // runGate returns the build status; 0 means the server is now running and this
    // process must stay alive. Propagate a failed build so the caller sees it —
    // an earlier revision dropped this and exited 0 on a failed build.
    if (status !== 0) {
      process.exit(status);
    }
    return;
  }

  if (mode === "build-gate") {
    process.exit(buildThenRestore(webDir, () => buildIn(webDir, DIST_DIRS["build-gate"])));
  }

  process.stderr.write(`distdir-guard: unknown mode "${mode}" (expected serve | build-gate)\n`);
  process.exit(2);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2]);
}
