import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";

import { buildThenRestore, RESTORED_FILES, restore, snapshot } from "../../web/scripts/e2e-webserver.mjs";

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
