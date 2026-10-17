// Types for the e2e webServer wrapper.
//
// The wrapper is plain `.mjs` because `web/playwright.config.ts` runs it as a
// bare `node scripts/e2e-webserver.mjs` before any build step exists to compile
// TypeScript. This declaration file is what lets the root typecheck see it from
// `tests/harness/` without weakening that constraint.

export declare const RESTORED_FILES: readonly string[];

/** Capture the current contents of RESTORED_FILES under rootDir. Idempotent. */
export declare function snapshot(rootDir: string): void;

/** Write the captured contents back. A no-op when nothing was captured. */
export declare function restore(rootDir: string): void;

/**
 * Snapshot, run the build, then restore on every outcome including a throw.
 * Returns whatever runBuild returned (the build exit status).
 */
export declare function buildThenRestore<T>(rootDir: string, runBuild: () => T): T;
