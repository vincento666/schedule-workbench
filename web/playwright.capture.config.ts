import { defineConfig } from "@playwright/test";

import base from "./playwright.config";

// 008.1: explicit capture entry point.
//
// This is the ONLY way to refresh `specs/002-interaction-prototype/screenshots/`.
// It shares the base harness verbatim — same port 3211, same throwaway data root,
// same isolated `.next-e2e` distDir — and differs only in which specs it selects.
//
// Never add this config to a gate, a hook, or CI. The whole point is that
// rewriting a closed slice's locked UAT baseline requires a person to mean it.
export default defineConfig({
  ...base,
  testIgnore: [],
  testMatch: /screenshots\.spec\.ts/,
});
