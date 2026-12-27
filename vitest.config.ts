import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "web") } },
  test: {
    include: ["tests/**/*.test.ts"],
    exclude: ["node_modules/**", "web/**"],
  },
});
