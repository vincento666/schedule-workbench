import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { expect, test } from "vitest";

import { readTextNormalized, toPosixPath } from "./cross-platform.js";

test("Windows-style repository paths normalize to POSIX spellings", () => {
  const windowsPath = path.win32.join("web", "app", "adapters", "http-adapter.ts");
  expect(windowsPath).toContain("\\");
  expect(toPosixPath(windowsPath)).toBe("web/app/adapters/http-adapter.ts");
  expect(toPosixPath("packages/core/src/application/schedule-service.ts")).toBe(
    "packages/core/src/application/schedule-service.ts",
  );
  expect(toPosixPath(path.win32.join("packages", "core", "src", "a.ts"))).toMatch(
    /^packages\/core\/src\//,
  );
});

test("CRLF-normalized reads compare equal to LF-transcribed blocks", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "crlf-normalize-"));
  try {
    const file = path.join(dir, "spec.md");
    writeFileSync(file, "### Requirement: x\r\n\r\n- **THEN** y\r\n");
    expect(readTextNormalized(file)).toBe("### Requirement: x\n\n- **THEN** y\n");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
