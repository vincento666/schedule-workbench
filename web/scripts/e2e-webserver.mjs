// 008.1: e2e webServer wrapper.
//
// The e2e gate must build with its own distDir (`SCHEDULE_WORKBENCH_NEXT_DIST_DIR=
// .next-e2e`) or it corrupts a live dev server's `.next` cache. But a build under
// a non-default distDir rewrites `web/next-env.d.ts` to import from that distDir,
// so a plain `pnpm exec playwright test` used to leave the working tree dirty and
// pointing at a build directory the next run deletes (observed 2026-10-15).
//
// VERIFIERS.md documented "restore these files afterwards" as a manual step. This
// makes it behavior — and deliberately restores the moment the build finishes
// rather than when the server exits.
//
// Why not on exit: the first version restored from `server.on("exit")` plus
// SIGINT/SIGTERM handlers. All of its unit tests passed and the gate still came
// back dirty, because Playwright tears the webServer down without delivering
// those signals. Restoring right after the build removes the dependency on how
// the server is killed, and it is safe because `next start` only serves prebuilt
// output — next-env.d.ts is a TypeScript type reference that nothing at runtime
// reads.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** Tracked files `next build` rewrites when the distDir is switched. */
export const RESTORED_FILES = ["next-env.d.ts", "tsconfig.json"];

/** rootDir -> (file -> original content). Module-level: the wrapper owns the
 *  whole build+serve lifetime, so an in-memory snapshot leaves no artifacts. */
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

function main() {
  const webDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

  const status = buildThenRestore(webDir, () => {
    const build = spawnSync("pnpm", ["run", "build"], { cwd: webDir, stdio: "inherit" });
    return build.status ?? 1;
  });

  if (status !== 0) {
    process.stderr.write("[e2e-webserver] build failed; next-env.d.ts/tsconfig.json restored\n");
    process.exit(status);
  }

  // Nothing below can dirty the tree: the build already ran and already restored.
  const server = spawn("pnpm", ["exec", "next", "start", "-p", "3211"], {
    cwd: webDir,
    stdio: "inherit",
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => server.kill(signal));
  }
  server.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
