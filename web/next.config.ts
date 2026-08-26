import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  // A stray lockfile in a parent directory above the repo makes Next 16 infer
  // the workspace root as that directory, which breaks `next build` (TS
  // resolution fails and the build worker crashes). Pin the root to the
  // repo so build and dev resolve identically regardless of what lives
  // above it.
  turbopack: { root: path.resolve(import.meta.dirname, "..") },
  // Transpile the local monorepo core package so Next can import its TS source.
  transpilePackages: ["@schedule-workbench/core"],
  // Keep dev-server captures (UAT screenshots) free of dev-tools chrome.
  devIndicators: false,
  // The e2e gate builds+serves a production bundle while a dev server may be
  // running for manual UAT; a shared distDir pollutes the dev cache and makes
  // the dev server serve stale chunks (R4 incident: "fixes not visible").
  // Playwright's webServer sets SCHEDULE_WORKBENCH_NEXT_DIST_DIR to isolate
  // its build output; dev/default stays on ".next".
  distDir: process.env.SCHEDULE_WORKBENCH_NEXT_DIST_DIR ?? ".next",
};

export default config;
