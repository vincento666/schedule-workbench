import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

// 012.1 acceptance item 8 — the truth layer carries the team dimension ONCE.
//
// The claim has three parts and each needs its own falsifier:
//   1. the team dimension lands in the EXISTING `workspace-settings` capability
//      and in NO other spec source;
//   2. it lands through EXACTLY ONE archived change proposal;
//   3. no existing scenario is weakened or deleted.
//
// Part 3 is pinned by the PRE-CHANGE requirement blocks below, transcribed
// verbatim from the truth file as it stood before this unit: every one of
// them must still be present, byte for byte, in the file this unit leaves
// behind. A block that was weakened, reworded or dropped fails the pin.

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const TRUTH_DIR = path.join(repoRoot, "openspec", "specs");
const ARCHIVE_DIR = path.join(repoRoot, "openspec", "changes", "archive");

/** The capability that carries the team dimension. */
const CAPABILITY = "workspace-settings";

/** The requirement this unit ADDS — the marker of the team dimension. */
const TEAM_REQUIREMENT = "### Requirement: The team dimension is modelled, not enforced";

/** The requirement blocks as they stood BEFORE this unit, verbatim. */
const PRE_CHANGE_REQUIREMENTS: string[] = [
  `### Requirement: The settings surface edits workspace configuration

The app SHALL provide a settings surface that edits workspace-level configuration, and a change to
it SHALL be persisted to the workspace.

#### Scenario: The settings surface is closed by default
- **WHEN** the app opens
- **THEN** the settings surface is not shown
- **AND** the default view is therefore unaffected by it

#### Scenario: A daily capacity change is persisted
- **WHEN** a user sets 每日容量 in the settings surface
- **THEN** the value is written to the workspace
- **AND** it survives a reload

#### Scenario: A week start change is persisted
- **WHEN** a user sets 周起始 in the settings surface
- **THEN** the chosen week start is written to the workspace
- **AND** it survives a reload
- **AND** the week-shaped views follow the server's answer, not the click

#### Scenario: An invalid value is rejected inline
- **WHEN** a user enters a 每日容量 that is not a positive integer
- **THEN** the surface shows an inline error
- **AND** the stored value is unchanged
- **AND** the error belongs to that field — a successful commit of another field does not clear it

#### Scenario: A refused week start change is rejected inline
- **WHEN** the server refuses the chosen week start
- **THEN** the surface shows an inline error naming the field
- **AND** the stored week start is unchanged
- **AND** the control shows the last committed value
- **AND** the error belongs to the week start field — a successful commit of another field does not
  clear it`,
  `### Requirement: Settings changes are not undoable

A settings change SHALL be a workspace configuration change, not an item mutation: it SHALL NOT be
pushed onto the undo stack.

#### Scenario: A settings change does not join the undo stack
- **WHEN** a user changes 每日容量 or 周起始
- **THEN** the undo affordance does not restore the previous value`,
  `### Requirement: The week start is honored by the views, and can be changed from the settings surface

The workspace's \`weekStart\` SHALL be honored by every week-shaped view, and the app SHALL offer a
way to change it from the settings surface.

#### Scenario: The week start is honored by every week-shaped view
- **WHEN** the workspace's \`weekStart\` is \`sunday\`
- **THEN** the month grid, the week agenda, the timeline and the matrix's 28-day window all start on
  Sunday

#### Scenario: The week start can be changed from the settings surface
- **WHEN** a user sets 周起始 to 周日 in the settings surface
- **THEN** the workspace's \`weekStart\` becomes \`sunday\`
- **AND** every week-shaped view starts on Sunday from then on
- **AND** a new workspace still starts on 周一 — the field changes a workspace, it does not change
  the default`,
];

/**
 * Spec text with its line endings normalised to `\n`. A Windows checkout
 * writes CRLF, while the pre-change requirements below are transcribed with
 * `\n`; comparing the raw bytes would red every block on Windows for the
 * checkout's line ending alone rather than for a weakened scenario.
 */
function specText(file: string): string {
  return readFileSync(file, "utf8").replace(/\r\n/g, "\n");
}

function truthFile(capability: string): string {
  return specText(path.join(TRUTH_DIR, capability, "spec.md"));
}

function truthCapabilities(): string[] {
  return readdirSync(TRUTH_DIR).filter((entry) =>
    statSync(path.join(TRUTH_DIR, entry)).isDirectory(),
  );
}

/** Every archived change proposal, as `<archive dir>/<delta file>`. */
function archivedDeltas(): { archive: string; file: string; source: string }[] {
  const out: { archive: string; file: string; source: string }[] = [];
  for (const archive of readdirSync(ARCHIVE_DIR)) {
    const specsDir = path.join(ARCHIVE_DIR, archive, "specs");
    // `.DS_Store` and any other stray file in the archive root are not
    // directories; skipping them keeps a missing archive an ASSERTION
    // failure instead of an ENOTDIR error.
    if (!existsSync(specsDir) || !statSync(specsDir).isDirectory()) continue;
    for (const capability of readdirSync(specsDir)) {
      const file = path.join(specsDir, capability, "spec.md");
      if (!existsSync(file)) continue;
      out.push({ archive, file: path.relative(repoRoot, file), source: specText(file) });
    }
  }
  return out;
}

test("012.1 the team dimension lives in the workspace-settings capability", () => {
  expect(truthFile(CAPABILITY)).toContain(TEAM_REQUIREMENT);
});

test("012.1 the team dimension is in no other spec source", () => {
  const carriers = truthCapabilities().filter((capability) =>
    truthFile(capability).includes(TEAM_REQUIREMENT),
  );
  expect(carriers).toEqual([CAPABILITY]);
});

test("012.1 exactly one archived change proposal carries the team dimension", () => {
  const carriers = archivedDeltas().filter((delta) => delta.source.includes(TEAM_REQUIREMENT));
  expect(carriers).toHaveLength(1);
  // The one carrier is the archived team-dimension proposal.
  expect(carriers[0]?.archive.endsWith("workspace-settings-team-dimension")).toBe(true);
  expect(carriers[0]?.file).toBe(
    path.join("openspec", "changes", "archive", carriers[0]?.archive ?? "", "specs", CAPABILITY, "spec.md"),
  );
});

test("012.1 no existing scenario was weakened or deleted", () => {
  const truth = truthFile(CAPABILITY);
  const missing = PRE_CHANGE_REQUIREMENTS.filter((block) => !truth.includes(block));
  expect(missing).toEqual([]);
});
