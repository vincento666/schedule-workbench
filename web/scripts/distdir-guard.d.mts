// Types for the distDir build guard.
//
// The guard is plain `.mjs` because `web/playwright.config.ts` runs it as a bare
// `node scripts/distdir-guard.mjs serve` before any build step exists to compile
// TypeScript. This declaration file is what lets the root typecheck see it from
// `tests/harness/` without weakening that constraint.

export declare const RESTORED_FILES: readonly string[];

/** distDir per CLI mode. */
export declare const DIST_DIRS: Readonly<Record<"serve" | "build-gate", string>>;

/** Capture the current contents of RESTORED_FILES under rootDir. Idempotent. */
export declare function snapshot(rootDir: string): void;

/** Write the captured contents back. A no-op when nothing was captured. */
export declare function restore(rootDir: string): void;

/**
 * Snapshot, run the build, then restore on every outcome including a throw.
 * Returns whatever runBuild returned (the build exit status).
 */
export declare function buildThenRestore<T>(rootDir: string, runBuild: () => T): T;

export interface GateParts {
  webDir: string;
  /** Returns the build exit status; a non-zero value skips `serve`. */
  build: () => number;
  serve: () => void;
}

/**
 * Build under the isolated distDir, restore, then serve. The restore happens
 * BEFORE `serve` is called, so nothing depends on how the server is torn down.
 * Returns the build exit status (0 when the server was started).
 */
export declare function runGate(parts: GateParts): number;
