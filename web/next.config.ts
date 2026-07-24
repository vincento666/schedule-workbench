import type { NextConfig } from "next";

const config: NextConfig = {
  // Keep dev-server captures (UAT screenshots) free of dev-tools chrome.
  devIndicators: false,
};

export default config;
