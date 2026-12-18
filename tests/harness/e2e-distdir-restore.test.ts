import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, expect, test } from "vitest";

import {
  buildThenRestore,
  RESTORED_FILES,
  restore,
  runGate,
  snapshot,
} from "../../web/scripts/distdir-guard.mjs";

// 008.1 distDir restore.
//
// `next build` with `SCHEDULE_WORKBENCH_NEXT_DIST_DIR=.next-e2e` rewrites
// `web/next-env.d.ts` to import from `./.next-e2e/types/routes.d.ts`. The e2e
// gate builds on every run, so a plain `pnpm exec playwright test` left the
// working tree dirty pointing at a build directory that the next run deletes
// (observed 2026-10-15 at the 007 close-out).
//
// VERIFIERS.md already documented "restore these files afterwards" as a manual
// step. This pins it as behavior instead: the webServer wrapper snapshots before
// building and restores on every exit path.

let root: string;

const NEXT_ENV_BEFORE = [
  "/// <reference types=\"next\" />",
  "/// <reference types=\"next/image-types/global\" />",
  "import \"./.next/dev/types/routes.d.ts\";",
  "",
].join("\n");

const NEXT_ENV_AFTER_BUILD = NEXT_ENV_BEFORE.replace("./.next/dev", "./.next-e2e");

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "e2e-restore-"));
  writeFileSync(path.join(root, "next-env.d.ts"), NEXT_ENV_BEFORE);
  writeFileSync(path.join(root, "tsconfig.json"), '{ "compilerOptions": {}\n');
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

test("the wrapper covers exactly next-env.d.ts and tsconfig.json", () => {
  // Pin the file set: a distDir rewrite that touches a third tracked file must
  // fail here loudly rather than stay dirty.
  expect([...RESTORED_FILES].sort()).toEqual(["next-env.d.ts", "tsconfig.json"]);
});

test("restore puts both files back after the build rewrites them", () => {
  snapshot(root);
  // What `next build` does under an isolated distDir.
  writeFileSync(path.join(root, "next-env.d.ts"), NEXT_ENV_AFTER_BUILD);
  writeFileSync(path.join(root, "tsconfig.json"), '{ "compilerOptions": {"incremental": true}\n');

  restore(root);

  expect(readFileSync(path.join(root, "next-env.d.ts"), "utf8")).toBe(NEXT_ENV_BEFORE);
  expect(readFileSync(path.join(root, "tsconfig.json"), "utf8")).toBe(
    '{ "compilerOptions": {}\n',
  );
});

test("restore is idempotent and safe to call twice", () => {
  // The wrapper restores from normal exit, SIGINT, and SIGTERM. Those can race,
  // so restore must not throw or corrupt on a second call.
  snapshot(root);
  writeFileSync(path.join(root, "next-env.d.ts"), NEXT_ENV_AFTER_BUILD);

  restore(root);
  expect(() => restore(root)).not.toThrow();
  expect(readFileSync(path.join(root, "next-env.d.ts"), "utf8")).toBe(NEXT_ENV_BEFORE);
});

test("without restore the rewritten file stays dirty", () => {
  // Non-vacuity: proves the assertions above are measuring the restore, not the
  // filesystem quietly normalizing on its own.
  writeFileSync(path.join(root, "next-env.d.ts"), NEXT_ENV_AFTER_BUILD);
  expect(readFileSync(path.join(root, "next-env.d.ts"), "utf8")).toBe(NEXT_ENV_AFTER_BUILD);
});

test("restore with no snapshot taken is a no-op, not a crash", () => {
  // A signal can arrive before the build finished; restoring nothing must be safe.
  expect(() => restore(root)).not.toThrow();
  expect(readFileSync(path.join(root, "next-env.d.ts"), "utf8")).toBe(NEXT_ENV_BEFORE);
});

// The first 008.1 implementation restored from `server.on("exit")` plus SIGINT/
// SIGTERM handlers. Every one of those tests passed, and the gate still came back
// dirty: Playwright tears the webServer down in a way that never delivered those
// signals, so the restore code simply did not run. Restoring as soon as the build
// finishes removes the dependency on how the server is killed — `next start` only
// serves prebuilt output and never reads next-env.d.ts.

test("buildThenRestore restores as soon as the build returns", () => {
  const observedDuringBuild = () => readFileSync(path.join(root, "next-env.d.ts"), "utf8");

  const status = buildThenRestore(root, () => {
    // What `next build` does under an isolated distDir.
    writeFileSync(path.join(root, "next-env.d.ts"), NEXT_ENV_AFTER_BUILD);
    expect(observedDuringBuild()).toBe(NEXT_ENV_AFTER_BUILD);
    return 0;
  });

  expect(status).toBe(0);
  expect(readFileSync(path.join(root, "next-env.d.ts"), "utf8")).toBe(NEXT_ENV_BEFORE);
});

test("buildThenRestore restores even when the build fails", () => {
  // A failed build has already rewritten the files, so this path needs the
  // restore just as much as the success path.
  const status = buildThenRestore(root, () => {
    writeFileSync(path.join(root, "next-env.d.ts"), NEXT_ENV_AFTER_BUILD);
    return 1;
  });

  expect(status).toBe(1);
  expect(readFileSync(path.join(root, "next-env.d.ts"), "utf8")).toBe(NEXT_ENV_BEFORE);
});

test("buildThenRestore restores and rethrows when the build throws", () => {
  expect(() =>
    buildThenRestore(root, () => {
      writeFileSync(path.join(root, "next-env.d.ts"), NEXT_ENV_AFTER_BUILD);
      throw new Error("build exploded");
    }),
  ).toThrow("build exploded");

  expect(readFileSync(path.join(root, "next-env.d.ts"), "utf8")).toBe(NEXT_ENV_BEFORE);
});

// Checker finding (008.1, Medium): the eight tests above exercise only the
// exported helpers, so `main()`'s orchestration was unpinned — moving the
// restore back to server-exit leaves every one of them green, which is exactly
// how GREEN 1 passed its unit tests and still failed the gate.
//
// These pin the ORDER, not the restore itself: at the moment the server is asked
// to serve, the tree must already be clean.

test("runGate restores the files before it serves", () => {
  let contentAtServeTime: string | null = null;

  const status = runGate({
    webDir: root,
    build: () => {
      writeFileSync(path.join(root, "next-env.d.ts"), NEXT_ENV_AFTER_BUILD);
      return 0;
    },
    serve: () => {
      contentAtServeTime = readFileSync(path.join(root, "next-env.d.ts"), "utf8");
    },
  });

  expect(status).toBe(0);
  expect(contentAtServeTime).toBe(NEXT_ENV_BEFORE);
});

test("runGate does not serve when the build fails", () => {
  let served = false;

  const status = runGate({
    webDir: root,
    build: () => {
      writeFileSync(path.join(root, "next-env.d.ts"), NEXT_ENV_AFTER_BUILD);
      return 1;
    },
    serve: () => {
      served = true;
    },
  });

  expect(status).toBe(1);
  expect(served).toBe(false);
  expect(readFileSync(path.join(root, "next-env.d.ts"), "utf8")).toBe(NEXT_ENV_BEFORE);
});

// Checker finding (008.1 round 2, F1 + F3): the helper tests all call the exported
// functions directly, so nothing pinned the CLI itself. Two real defects slipped
// through that way — `main()` in serve mode discarded runGate's status and exited
// 0 on a failed build, and `main()` could bypass `runGate` entirely with every
// test still green.
//
// These drive the real entry point as a subprocess. The build is stubbed by
// preloading `fixtures/build-failure-preload.cjs`, which replaces
// `spawnSync("pnpm", ["run", "build"])` with an immediate failure. The earlier
// revision put a `#!/bin/sh` stub named `pnpm` first on PATH; that is POSIX-only
// (chmod + executable shebang, colon-delimited PATH) and would never be found on
// Windows, where pnpm is a `.cmd` shim that `spawnSync` cannot start without a
// shell. Preloading exercises the same wiring on every platform.

const testDir = path.dirname(fileURLToPath(import.meta.url));

const guardPath = path.resolve(testDir, "..", "..", "web", "scripts", "distdir-guard.mjs");
const buildStubPath = path.join(testDir, "fixtures", "build-failure-preload.cjs");

function runGuardCli(args: string[], exitCode: number) {
  try {
    return execFileSync(
      process.execPath,
      ["--require", buildStubPath, guardPath, ...args],
      {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        env: { ...process.env, SCHEDULE_WORKBENCH_STUB_BUILD_EXIT: String(exitCode) },
      },
    );
  } catch (error) {
    const err = error as { status: number; stdout: string };
    return { status: err.status, stdout: err.stdout };
  }
}

test("the guard CLI rejects an unknown mode", () => {
  const result = runGuardCli(["not-a-mode"], 0) as { status: number };
  expect(result.status).toBe(2);
});

test("serve mode exits non-zero when the build fails", () => {
  // F1: an earlier revision dropped runGate's status and exited 0 here.
  const result = runGuardCli(["serve"], 1) as { status: number };
  expect(result.status).toBe(1);
});

test("build-gate mode exits non-zero when the build fails", () => {
  const result = runGuardCli(["build-gate"], 1) as { status: number };
  expect(result.status).toBe(1);
});
