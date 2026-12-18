import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

// 013.2 acceptance item 1's second half and item 3's last clause — both are
// NEGATIVE claims about the repository, so both are pinned by a SOURCE-TEXT
// SCAN rather than by a behaviour run:
//
//   1. "the write goes through the EXISTING item route, and no second
//      item-write path exists anywhere in the repository";
//   2. "the drop is never keyed off dnd-kit's `over`".
//
// HOW THE SCAN AVOIDS FALSE GREENS. Each claim is pinned as an EXACT SET, not
// as an absence: the set of files that call `putItem`, the set of core files
// that write the items directory, and the set of files that name the item HTTP
// surface are each compared to a recorded list. A new path — a new caller, a
// new route, a new client — CHANGES the set and reds the pin. An absence-only
// scan would pass on a tree that grew a second path with a different spelling.
//
// …AND FALSE REDS. Comments are stripped before every search, so prose that
// names the funnel is not a hit. The board's own files may legitimately
// MENTION the route in a comment; what they must not do is name it in code.

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const PRODUCT_ROOTS = ["packages/core/src", "src", "web/app"];

function walk(root: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(path.join(repoRoot, root))) {
    // The scan's file names are REPOSITORY-RELATIVE and are compared to the
    // posix-spelled expectations below, so they are joined with posix rules on
    // every platform. `path.join` would return backslashes on Windows and every
    // expectation would red on a separator, not on a change of behaviour.
    const full = path.posix.join(root, entry);
    if (statSync(path.join(repoRoot, full)).isDirectory()) {
      out.push(...walk(full));
    } else if (/\.(ts|tsx)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

/** The source with its COMMENTS removed, line count preserved. */
function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
}

const productFiles = PRODUCT_ROOTS.flatMap((root) => walk(root)).sort();

function source(file: string): string {
  return stripComments(readFileSync(path.join(repoRoot, file), "utf8"));
}

function filesMatching(predicate: (file: string, source: string) => boolean): string[] {
  return productFiles.filter((file) => predicate(file, source(file)));
}

// ---------------------------------------------------------------------------
// Non-vacuity.
// ---------------------------------------------------------------------------

test("013.2 the write-path scan covers every product source root", () => {
  expect(productFiles.length).toBeGreaterThan(20);
  expect(productFiles.some((file) => file.startsWith("packages/core/src"))).toBe(true);
  expect(productFiles.some((file) => file.startsWith("src/"))).toBe(true);
  expect(productFiles.some((file) => file.startsWith("web/app"))).toBe(true);
  // The board's two files really are in scope — a scan that misses them pins
  // nothing about the drop.
  expect(productFiles).toContain("web/app/components/board-view.tsx");
  expect(productFiles).toContain("web/app/lib/board-view.ts");
});

// ---------------------------------------------------------------------------
// Item 1 — ONE item-write funnel, and no second path.
// ---------------------------------------------------------------------------

test("013.2 every item write goes through the ONE putItem funnel", () => {
  // The callers of the funnel, as an EXACT set. A second item-write path would
  // either bypass `putItem` (caught by the items-directory scan below) or add
  // a caller here — and this pin would red.
  const callers = filesMatching((_file, text) => /\bputItem\s*\(/.test(text));
  expect(callers).toEqual([
    "packages/core/src/application/schedule-service.ts",
    "src/cli/main.ts",
    "web/app/api/items/[id]/route.ts",
    "web/app/api/items/route.ts",
    "web/app/api/seed-fixtures/route.ts",
  ]);
  // The def-side is core's: the funnel is DEFINED once.
  const definitions = filesMatching((_file, text) =>
    /\bexport async function putItem\s*\(/.test(text),
  );
  expect(definitions).toEqual(["packages/core/src/application/schedule-service.ts"]);
});

test("013.2 no second file writes the items directory", () => {
  // Every core file that names an items path AND performs a write or a delete.
  // `json-files.ts` names the directory for CREATION only, not for a write.
  const writers = filesMatching(
    (file, text) =>
      file.startsWith("packages/core/src") &&
      /join\(root, "items"/.test(text) &&
      /writeJsonAtomic\(|writeJson\(|\bunlink\(/.test(text),
  );
  expect(writers).toEqual([
    "packages/core/src/application/schedule-service.ts",
    "packages/core/src/application/transfer.ts",
  ]);
});

test("013.2 the item HTTP surface is named in exactly one client module", () => {
  const clients = filesMatching((_file, text) => /\/api\/items/.test(text));
  expect(clients).toEqual(["web/app/adapters/http-adapter.ts"]);

  // The adapter's item writes are the EXISTING route, method and path — the
  // move rides `updateNode`'s PUT, there is no second shape.
  const adapter = source("web/app/adapters/http-adapter.ts");
  expect(adapter).toMatch(/fetch\(`\/api\/items\/\$\{itemId\}`, \{\s*method: "PUT"/);
  expect(adapter).toContain("async updateNode(");
});

// ---------------------------------------------------------------------------
// Item 3 — the board resolves its own landing; dnd-kit's `over` cannot reach it.
// ---------------------------------------------------------------------------

test("013.2 the board consults no dnd-kit and no HTTP write surface", () => {
  for (const file of ["web/app/components/board-view.tsx", "web/app/lib/board-view.ts"]) {
    const text = source(file);
    // `over` is dnd-kit's stale drop state; the board never imports the kit.
    expect(text).not.toMatch(/@dnd-kit/);
    expect(text).not.toMatch(/\buseDraggable\b|\buseDroppable\b|\bDndContext\b/);
    // …and the view itself opens no write path: it never talks to a route.
    expect(text).not.toMatch(/\bfetch\s*\(/);
    expect(text).not.toMatch(/\/api\//);
  }
});

test("013.2 the board's landing resolution is ONE function shared by the preview and the drop", () => {
  // The pin is the SHAPE of the seam: one exported resolution working on the
  // live DOM's own column boxes, called from the one component for BOTH the
  // preview and the drop — and NO geometry in the component itself, so a
  // second hit-test has nowhere to live. It catches drift (a second resolver,
  // or a resolver that stops being called) — not duplication inside a single
  // implementation.
  const lib = source("web/app/lib/board-view.ts");
  expect(lib).toMatch(/export function resolveBoardLanding\s*\(/);
  expect(lib).toMatch(/export function boardColumnBoxes\s*\(/);
  // The live-DOM read lives with the resolution, never in the view.
  expect(lib).toMatch(/getBoundingClientRect/);

  const view = source("web/app/components/board-view.tsx");
  const calls = view.match(/resolveBoardLanding\s*\(/g) ?? [];
  // At least TWO call sites — the preview and the drop — and no third resolver.
  expect(calls.length).toBeGreaterThanOrEqual(2);
  expect(view).toMatch(/resolveBoardLanding\(\s*\{\s*kind: "pointer"/);
  expect(view).toMatch(/resolveBoardLanding\(\s*\{\s*kind: "step"/);
  // The DOM read that feeds it is the shared one, and the component does no
  // geometry of its own.
  expect(view).toMatch(/boardColumnBoxes\s*\(/);
  expect(view).not.toMatch(/getBoundingClientRect/);
  // The column boxes come from markup the board itself renders.
  expect(view).toMatch(/data-board-column-target/);
});
