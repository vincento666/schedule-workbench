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
};

export default config;
