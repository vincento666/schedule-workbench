import { defineConfig } from "@playwright/test";

import base from "./playwright.config";

// 013.1 (DECIDED-2): the board's OWN capture entry point.
//
// This is the ONLY way to refresh `specs/013-board-view/screenshots/`. It
// shares the base harness verbatim — same port 3211, same throwaway data
// root, same isolated `.next-e2e` distDir — and differs only in which spec it
// selects.
//
// It is NOT the 002 capture config (`playwright.capture.config.ts`), and it
// never writes into `specs/002-interaction-prototype/screenshots/`.
//
// Never add this config to a gate, a hook, or CI. Rewriting a closed slice's
// baseline requires a person to mean it.
export default defineConfig({
  ...base,
  testIgnore: [],
  testMatch: /board-screenshots\.spec\.ts/,
});
