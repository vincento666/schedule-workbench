import type { NextConfig } from "next";

const config: NextConfig = {
  // Transpile the local monorepo core package so Next can import its TS source.
  transpilePackages: ["@schedule-workbench/core"],
  // Keep dev-server captures (UAT screenshots) free of dev-tools chrome.
  devIndicators: false,
};

export default config;
