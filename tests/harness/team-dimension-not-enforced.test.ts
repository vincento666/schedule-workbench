import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

// 012.1 acceptance item 7 — NOTHING is enforced — and item 1's "no migration
// step anywhere in the repository".
//
// The claim is NEGATIVE, so it is pinned by a SOURCE-TEXT SCAN over the
// product source: `role` and `agent` are STORED and never CONSULTED, and there
// is no login, no session, no auth middleware and no cross-device sync.
//
// WHY THE SCAN IS PRECISE (the loose forms all false-positive on this
// repository, and a scan that cries wolf is not a pin):
//   - COMMENTS ARE STRIPPED before the scan. The product source says in prose
//     that there is "no login", "no session", "no auth middleware" and "no
//     cross-device sync" — a comment is not behaviour, and a scan that reads
//     it as a violation is a scan that cannot be written.
//   - `/session/i` matches the FOCUS TIMER's prose ("a paused session"), so
//     the scan names the AUTH identifiers instead (`useSession`,
//     `sessionToken`, …).
//   - `/token/i` matches `colorToken` / `ProjectColorToken`. Nothing here
//     scans for tokens.
//   - `/migrat/i` matches prose. The scan looks for a migration MODULE (a
//     file whose path says so) and for a migration CALL, never for the word.
//   - `/role/i` matches the DOM's `role="grid"` attributes and
//     `aria-roledescription`. The scan matches a READ of a member's role —
//     and never the `role:` of a schema or a payload, which is the STORING
//     side.
//
// THE CONSULT FORMS THE SCAN CATCHES. Round 2's scan matched `/\.role\b/`
// only, so a DESTRUCTURING consult (`const { role } = member;`) slipped past
// it entirely — and T3, the Agent identity, is exactly where that form will
// appear. The scan therefore forbids FOUR ways of naming the field:
//   1. a dot read      — `member.role`, `member["role"]` is the bracket form
//   2. a bracket read  — `member["role"]`
//   3. a destructure   — `const { role } = member;`, `const { role: r } = …`
//   4. a parameter     — `function f({ role }: Member)`
//
// HOW A STORE SITE IS DISTINGUISHED FROM A CONSULT SITE. A store site reads
// the value it PERSISTS; a consult site reads a value it DECIDES by. The
// boundary is the member-INPUT: the values the caller hands to `addMember`.
// The one symbol on that boundary is allow-listed BY NAME, with its reason,
// and the list's LENGTH and CONTENTS are pinned below — so it cannot grow
// silently. A read from a STORED member is never on the list.
//
// THE NAME IS NOT ENOUGH — THE BOUNDARY IS. The Checker's round-2 experiment
// found the hole in the name-only rule: a binding that merely SHARES the
// allow-listed symbol's NAME reads `.role` for free. It reproduced it against
// this very scan — a local `const memberInput = …` followed by
// `memberInput.role` PASSED (5 passed, the consult not caught), and so did
// `const { role } = memberInput`. (`memberInput?.role` WAS caught, because the
// optional chaining breaks the identifier capture — so the hole was not
// uniform.) `memberInput` is now a product symbol, and T3, the Agent identity,
// is exactly the unit that will read `agent`.
//
// So the allow-list is no longer name-only: a read of the allow-listed symbol
// is suppressed ONLY when it lies INSIDE the member-INPUT BOUNDARY — the
// declaration span of the function whose parameter IS that symbol. A second
// binding with the same name is, by definition, outside that span, so its
// read is a hit and the scan reds AT THE ASSERTION. The boundary is computed
// from the source itself and is pinned to be UNIQUE: one declaration, in one
// file, and every occurrence of the symbol in the WHOLE product source lies
// inside it.

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/**
 * The product source — the only place the claim is about. `src/` is the
 * repository's THIRD detected source root (the CLI), and it writes the
 * workspace and its items through the same core funnel, so item 7's "no
 * behaviour anywhere in the app" has to cover it too.
 */
const PRODUCT_ROOTS = ["packages/core/src", "src", "web/app"];

/**
 * The member-INPUT boundary: the symbols a STORE site may read a role or an
 * agent flag from. Each entry is named, with the reason it is allowed, and a
 * named entry is allowed ONLY from INSIDE the boundary's span.
 *
 * `memberInput` — the parameter of `addMember`. It carries the values the
 * CALLER wants PERSISTED, so reading a field from it IS the store side. A
 * read from a STORED member would be a consult, and is not on this list.
 */
const ALLOWED_MEMBER_INPUT_SYMBOLS: readonly string[] = ["memberInput"];

function walk(root: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(path.join(repoRoot, root))) {
    // Repository-relative file names are posix-spelled so the scan reports the
    // same set on every platform: `path.join` would hand back backslashes on
    // Windows and red the non-vacuity and boundary checks on a separator alone.
    const full = path.posix.join(root, entry);
    if (statSync(path.join(repoRoot, full)).isDirectory()) {
      out.push(...walk(full));
    } else if (/\.(ts|tsx)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

/**
 * The source with its COMMENTS removed. The line count is preserved (a block
 * comment becomes spaces, keeping its newlines), so a reported line number
 * still points at the offending line.
 */
function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
}

const productFiles = PRODUCT_ROOTS.flatMap((root) => walk(root)).sort();

// ---------------------------------------------------------------------------
// The member-INPUT BOUNDARY in the source.
// ---------------------------------------------------------------------------

/**
 * The function whose parameter IS the allow-listed symbol — the member-INPUT
 * boundary the allow-list refers to.
 */
const MEMBER_INPUT_FUNCTION = "addMember";

interface Boundary {
  /** The product file that declares the boundary function. */
  file: string;
  /** 1-based and inclusive: the declaration line through the closing brace. */
  startLine: number;
  endLine: number;
}

/**
 * The boundary's span, computed FROM THE SOURCE: the declaration line of the
 * boundary function through the line that closes its body. The body is
 * indented, so the first following line that is exactly `}` is its closing
 * brace. The boundary must be UNIQUE — one declaration, in one file — or the
 * allow-list would be ambiguous.
 */
function computeBoundary(): Boundary | undefined {
  const declaration = new RegExp(`\\bfunction\\s+${MEMBER_INPUT_FUNCTION}\\s*\\(`);
  const found: Boundary[] = [];
  for (const file of productFiles) {
    const lines = stripComments(readFileSync(path.join(repoRoot, file), "utf8")).split("\n");
    lines.forEach((line, index) => {
      if (!declaration.test(line)) return;
      let end = index;
      for (let i = index + 1; i < lines.length; i += 1) {
        if (lines[i]?.trim() === "}") {
          end = i;
          break;
        }
      }
      found.push({ file, startLine: index + 1, endLine: end + 1 });
    });
  }
  return found.length === 1 ? found[0] : undefined;
}

let cachedBoundary: Boundary | undefined | null = null;

/** The member-INPUT boundary, computed once from the source. */
function memberInputBoundary(): Boundary | undefined {
  if (cachedBoundary === null) cachedBoundary = computeBoundary();
  return cachedBoundary;
}

/** Is this line inside the member-INPUT boundary? */
function insideBoundary(file: string, line: number): boolean {
  const boundary = memberInputBoundary();
  return (
    boundary !== undefined &&
    boundary.file === file &&
    line >= boundary.startLine &&
    line <= boundary.endLine
  );
}

/** A destructured list mentions `role`/`agent` as a NAME (not as `roleName`). */
function destructuresRoleOrAgent(names: string): boolean {
  return names
    .split(",")
    .map((part) => part.trim())
    .some((part) => /^(role|agent)\b/.test(part));
}

interface Rule {
  id: string;
  pattern: RegExp;
  why: string;
  /** The SOURCE symbol of the read, or undefined when it cannot be named. */
  symbol?: (match: RegExpMatchArray) => string | undefined;
  /** The destructured names, when the rule matches a destructuring. */
  destructured?: (match: RegExpMatchArray) => string | undefined;
}

const FORBIDDEN: Rule[] = [
  {
    id: "role-dot-read",
    pattern: /(?:([A-Za-z_$][\w$]*)\s*)?\.\s*role\b/g,
    why: "a member's role is stored and never consulted",
    symbol: (match) => match[1],
  },
  {
    id: "agent-dot-read",
    pattern: /(?:([A-Za-z_$][\w$]*)\s*)?\.\s*agent\b/g,
    why: "the agent flag is stored and never consulted",
    symbol: (match) => match[1],
  },
  {
    id: "role-bracket-read",
    pattern: /\[\s*['"`]role['"`]\s*\]/g,
    why: "a member's role is stored and never consulted",
  },
  {
    id: "agent-bracket-read",
    pattern: /\[\s*['"`]agent['"`]\s*\]/g,
    why: "the agent flag is stored and never consulted",
  },
  {
    id: "role-destructure",
    pattern: /\b(?:const|let|var)\s*\{([^}]*)\}\s*=\s*([A-Za-z_$][\w$]*)?/g,
    why: "a member's role is stored and never consulted",
    symbol: (match) => match[2],
    destructured: (match) => match[1],
  },
  {
    id: "agent-destructure",
    pattern: /\b(?:const|let|var)\s*\{([^}]*)\}\s*=\s*([A-Za-z_$][\w$]*)?/g,
    why: "the agent flag is stored and never consulted",
    symbol: (match) => match[2],
    destructured: (match) => match[1],
  },
  {
    id: "role-parameter",
    pattern: /\(\s*\{([^}]*)\}\s*:/g,
    why: "a member's role is stored and never consulted",
    destructured: (match) => match[1],
  },
  {
    id: "agent-parameter",
    pattern: /\(\s*\{([^}]*)\}\s*:/g,
    why: "the agent flag is stored and never consulted",
    destructured: (match) => match[1],
  },
  {
    id: "auth-middleware",
    pattern: /\bmiddleware\b|\bnext-?auth\b|\bauthenticate\b|\bauthorization\b/gi,
    why: "there is no auth middleware",
  },
  {
    id: "auth-login",
    pattern: /\b(signIn|signOut|logIn|logOut|login|logout|passwo?rds?|credentials?)\b/gi,
    why: "there is no login",
  },
  {
    id: "auth-session",
    pattern: /\b(useSession|getSession|authSession|sessionToken|refreshToken|accessToken|idToken)\b/g,
    why: "there is no session",
  },
  {
    id: "cross-device-sync",
    pattern: /\bcross[-_ ]?device\b|\b(syncWorkspace|remoteWorkspace|cloudSync|pushWorkspace)\b/gi,
    why: "there is no cross-device sync",
  },
  {
    id: "migration-call",
    pattern: /\bmigrat(e|ed|es|ing)\s*\(/gi,
    why: "no migration step exists for the new fields",
  },
];

/** A hit's source line, for the report. */
function lineAt(source: string, index: number): number {
  return source.slice(0, index).split("\n").length;
}

test("012.1 the negative scan covers every product source root", () => {
  // Non-vacuity: the scan must actually read the product source — and ALL of
  // it, including the repository's third detected source root.
  expect(productFiles.length).toBeGreaterThan(20);
  expect(productFiles.some((file) => file.startsWith("packages/core/src"))).toBe(true);
  expect(productFiles.some((file) => file.startsWith("src/"))).toBe(true);
  expect(productFiles.some((file) => file.startsWith("web/app"))).toBe(true);
});

test("012.1 the scan's member-input allow-list is exactly the one named symbol", () => {
  // The allow-list is the scan's ONLY exception, so its size and its contents
  // are pinned: growing it is a deliberate act with a stated reason, never a
  // silent edit.
  expect(ALLOWED_MEMBER_INPUT_SYMBOLS.length).toBe(1);
  expect([...ALLOWED_MEMBER_INPUT_SYMBOLS]).toEqual(["memberInput"]);
});

test("012.1 the member-input boundary is unique and holds every read of its symbol", () => {
  const boundary = memberInputBoundary();
  // The boundary is computed FROM THE SOURCE and must be UNIQUE — one
  // declaration, in one file. Two boundaries would make the allow-list
  // ambiguous, and a missing one would make it suppress nothing.
  expect(boundary).toBeDefined();
  if (!boundary) return;

  // The boundary really is the allow-listed symbol's binding site.
  const boundarySource = stripComments(
    readFileSync(path.join(repoRoot, boundary.file), "utf8"),
  ).split("\n");
  for (const symbol of ALLOWED_MEMBER_INPUT_SYMBOLS) {
    const pattern = new RegExp(`\\b${symbol}\\b`);
    const inside = boundarySource
      .slice(boundary.startLine - 1, boundary.endLine)
      .some((line) => pattern.test(line));
    expect(inside).toBe(true);
  }

  // EVERY occurrence of an allow-listed symbol in the WHOLE product source
  // lies inside the boundary. A binding that merely SHARES the name — the
  // hole the Checker found against the name-only rule — would be outside it,
  // and this pin would red at the assertion.
  const outside: string[] = [];
  for (const file of productFiles) {
    const source = stripComments(readFileSync(path.join(repoRoot, file), "utf8"));
    source.split("\n").forEach((line, index) => {
      for (const symbol of ALLOWED_MEMBER_INPUT_SYMBOLS) {
        if (!new RegExp(`\\b${symbol}\\b`).test(line)) continue;
        if (insideBoundary(file, index + 1)) continue;
        outside.push(`${file}:${index + 1} ${line.trim()}`);
      }
    });
  }
  expect(outside).toEqual([]);
});

test("012.1 the scan's target exists: the workspace schema carries the member role", () => {
  // Without this, every scan below would pass on a tree that has no member
  // model at all — a vacuous green. The schema is read WITHOUT its comments,
  // so the match is the field itself and not the prose around it.
  const workspaceSource = stripComments(
    readFileSync(path.join(repoRoot, "packages/core/src/domain/workspace.ts"), "utf8"),
  );
  expect(workspaceSource).toMatch(/\brole\s*:/);
  expect(workspaceSource).toContain("admin");
  expect(workspaceSource).toContain("guest");
});

test("012.1 nothing is enforced: role and agent are stored and never consulted", () => {
  const hits: string[] = [];
  for (const file of productFiles) {
    const source = stripComments(readFileSync(path.join(repoRoot, file), "utf8"));
    for (const rule of FORBIDDEN) {
      for (const match of source.matchAll(rule.pattern)) {
        const names = rule.destructured?.(match);
        if (names !== undefined && !destructuresRoleOrAgent(names)) {
          continue;
        }
        const symbol = rule.symbol?.(match);
        const line = lineAt(source, match.index ?? 0);
        // The ONLY exception: a read from the member-INPUT boundary — and only
        // a read that lies INSIDE that boundary's own span, in the file that
        // declares it. A binding that merely SHARES the name is outside the
        // span, so its read is a hit.
        if (
          symbol !== undefined &&
          ALLOWED_MEMBER_INPUT_SYMBOLS.includes(symbol) &&
          insideBoundary(file, line)
        ) {
          continue;
        }
        hits.push(
          `${file}:${line} [${rule.id}] ` +
            `${source.split("\n")[line - 1]?.trim() ?? ""} — ${rule.why}`,
        );
      }
    }
  }
  expect(hits).toEqual([]);
});

test("012.1 no migration module exists for the new fields", () => {
  const migrations = productFiles.filter((file) => /migrat/i.test(file));
  expect(migrations).toEqual([]);
});
