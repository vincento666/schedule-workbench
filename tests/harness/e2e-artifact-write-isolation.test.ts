import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, expect, test } from "vitest";

// 008.1 gate write-isolation.
//
// The e2e harness isolates itself on three axes: port 3211, the `.local-data/
// e2e-workspace` data root, and the `.next-e2e` distDir. Those three axes do NOT
// bound where a spec may *write*. `screenshots.spec.ts` captured into the tracked,
// locked `specs/002-interaction-prototype/screenshots/` baseline, so one full gate
// run silently replaced a closed slice's UAT evidence with a later slice's UI
// (observed 2026-10-15 at the 007 close-out).
//
// The seam here is the CLI, not the config object: what a default `playwright test`
// invocation actually collects. Asserting on config internals would break on any
// refactor that keeps the behavior; asserting on the collected set does not.
//
// Workspace fixture-data writes (the 9 `writeFile` call sites across 7 specs,
// all resolving through `SCHEDULE_WORKBENCH_ROOT` to the sandboxed
// `.local-data/e2e-workspace` tree) are a different axis and are already guarded
// — `web/e2e/a11y.spec.ts` throws when `SCHEDULE_WORKBENCH_ROOT` is unset. This
// test covers the unguarded one: artifact writes that escape the repository.

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const webDir = path.join(repoRoot, "web");

/** Paths an e2e artifact write may legitimately land in. */
const ALLOWED_WRITE_ROOTS = [
  // The harness's own throwaway workspace (gitignored, wiped freely).
  path.join(repoRoot, ".local-data", "e2e-workspace"),
  // Playwright's own run output (traces, screenshots on failure) — gitignored.
  path.join(webDir, "test-results"),
  // The harness's isolated build output — gitignored.
  path.join(webDir, ".next-e2e"),
];

function isInside(parent: string, child: string): boolean {
  const rel = path.relative(parent, child);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

/**
 * Resolve the simple `const NAME = "literal"` bindings a spec uses to build its
 * artifact paths. Deliberately minimal: it handles the real shape (a top-level
 * string const interpolated into a template literal) and refuses to guess at
 * anything more dynamic, so an unresolvable path fails the test loudly instead
 * of silently passing.
 */
function constBindings(source: string): Map<string, string> {
  const bindings = new Map<string, string>();
  for (const match of source.matchAll(/^const\s+([A-Za-z_$][\w$]*)\s*=\s*"([^"]*)"\s*;?$/gm)) {
    bindings.set(match[1]!, match[2]!);
  }
  return bindings;
}

/** Artifact paths a spec would write, as written (bindings still interpolated). */
function artifactPathsIn(source: string): string[] {
  const bindings = constBindings(source);
  const found: string[] = [];
  // `path:` is the last option in every call here, so capture to the closing
  // `,`/`)` on the same line. A `}`-delimited capture would truncate on the
  // `}` inside a `${...}` interpolation.
  for (const match of source.matchAll(/\.screenshot\(\s*\{[^}]*?\bpath:\s*([^\n]+?)\s*[,)]/g)) {
    let expr = match[1]!.trim();
    // Substitute `${NAME}` from the file's own string consts.
    expr = expr.replace(/\$\{\s*([A-Za-z_$][\w$]*)\s*\}/g, (whole, name: string) => {
      const value = bindings.get(name);
      if (value === undefined) {
        throw new Error(
          `unresolvable artifact path binding \${${name}} — extend constBindings() rather than ` +
            `letting this test skip the assertion`,
        );
      }
      return value;
    });
    // Trim the closing brace/paren of the options object and the literal's
    // backticks, so the failure message reads as the path a human wrote.
    found.push(expr.replace(/[`\s]+$/, "").replace(/[\s},]+$/, ""));
  }
  return found;
}

/**
 * Spec files a default `playwright test` run collects. `--list` prints paths
 * relative to `testDir` (`web/e2e`), while a spec's own artifact paths are
 * relative to the runner's cwd (`web/`), so the two need different bases.
 *
 * The CLI is invoked with the running Node binary rather than `pnpm exec`:
 * on Windows `pnpm` is a `.cmd` shim, and `execFileSync` without a shell cannot
 * start it (EINVAL/ENOENT). Node + the resolved CLI entry runs the exact same
 * program with the same cwd, without a shell or a platform-specific shim.
 */
const playwrightCli = createRequire(path.join(webDir, "package.json")).resolve(
  "@playwright/test/cli",
);

function defaultCollectedSpecs(): string[] {
  const out = execFileSync(process.execPath, [playwrightCli, "test", "--list"], {
    cwd: webDir,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  const specs = new Set<string>();
  for (const line of out.split("\n")) {
    const match = line.match(/\[chromium]\s+›\s+(\S+\.spec\.ts)/);
    if (match) {
      specs.add(match[1]!);
    }
  }
  return [...specs].sort();
}

let collected: string[] = [];

beforeAll(() => {
  collected = defaultCollectedSpecs();
}, 60_000);

test("the default Playwright config collects specs", () => {
  // Guards the parser above: if `--list` output shape changes and we extract
  // zero specs, every assertion below would vacuously pass.
  expect(collected.length).toBeGreaterThan(20);
});

test("no spec in the default gate writes artifacts outside the sandbox", () => {
  const escapes: string[] = [];

  for (const spec of collected) {
    const source = readFileSync(path.join(webDir, "e2e", spec), "utf8");
    for (const raw of artifactPathsIn(source)) {
      const resolved = path.resolve(webDir, raw.replace(/`/g, ""));
      if (!ALLOWED_WRITE_ROOTS.some((root) => isInside(root, resolved))) {
        escapes.push(`${spec} → ${raw} (resolves to ${path.relative(repoRoot, resolved)})`);
      }
    }
  }

  expect(escapes).toEqual([]);
});
