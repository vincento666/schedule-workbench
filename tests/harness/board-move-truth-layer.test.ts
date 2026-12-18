import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

// 013.2 acceptance item 7 — the truth layer carries this unit ONCE.
//
// The claim has four parts, and each needs its own falsifier:
//   1. this unit's requirements are in the SAME `board-view` capability, and in
//      no other spec source;
//   2. they land through EXACTLY ONE archived change proposal;
//   3. nothing is weakened: every requirement block this unit does NOT touch is
//      still present BYTE FOR BYTE, and so is every SCENARIO of the two
//      requirements it renames EXCEPT the one clause a limit falsifies — the
//      count scenario's "the header carries nothing else", which now attaches
//      to a stage WITHOUT a limit (see the SUBSTRING below, which pins the
//      count claim itself);
//   4. the two headings that changed are gone under their OLD names, so the
//      capability cannot carry two contradictory requirements side by side.
//
// THE PRE-CHANGE BLOCKS BELOW ARE TRANSCRIBED FROM THE TRUTH FILE THIS UNIT
// FOUND (\`openspec/specs/board-view/spec.md\`, md5 5e994e1425e1676352994ef5128ea214,
// 7105 bytes, as left by 013.1's archived change), by a script that reads that
// exact content — so they are the falsifier, not a paraphrase of it.

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const TRUTH_DIR = path.join(repoRoot, "openspec", "specs");
const ARCHIVE_DIR = path.join(repoRoot, "openspec", "changes", "archive");

/** The capability both units of contract 013 carry. */
const CAPABILITY = "board-view";

/** This unit's markers — one per requirement the capability gained. */
const MOVE_REQUIREMENT = "### Requirement: A card moves through the existing item route, writing only its stage";
const STAGE_ORDER_REQUIREMENT = "### Requirement: Column order changes only through the existing stage reorder";
const WIP_REQUIREMENT = "### Requirement: The WIP limit is one optional stage field";
const RENAMED_VIEW_REQUIREMENT = "### Requirement: The board is a first-class view, and reading it opens no write path";
const RENAMED_COUNT_REQUIREMENT = "### Requirement: The column header shows the count, and the board enforces nothing";

/** The two headings this unit RENAMES — gone under their old names. */
const RETIRED_HEADINGS: string[] = [
  "### Requirement: The board is a first-class view and it opens no write path",
  "### Requirement: The column header shows the count, and nothing is enforced",
];

/**
 * The claims that survive but could not survive as a whole BLOCK, because the
 * clause around them is what the unit changed. Each is pinned as a substring:
 * dropping or rewording the claim reds this list.
 */
const SURVIVING_CLAIMS: string[] = [
  // The count is still the header's own fact …
  "- **THEN** each column header carries that column's item count",
  // … the no-write claim for READING the board is still there …
  "- **THEN** no file under the workspace root changes",
  "- **AND** the workspace's version does not move",
  // … and the board still carries ONE persistence key.
  "- **AND** no second persistence key is introduced",
];

/** The pre-change blocks that must survive byte for byte. */
const PRE_CHANGE_BLOCKS: string[] = [
  "### Requirement: The columns are the workspace's stages, in the workspace's order\n\nThe board's columns SHALL be the workspace's EXISTING `stages` array in its existing order, and the\nboard SHALL introduce no second stage list and no ordering mechanism of its own.\n\n#### Scenario: The columns follow the stage list\n- **WHEN** the workspace carries stages\n- **THEN** the board shows one column per stage, in the workspace's own order\n- **AND** a stage renamed, recoloured or reordered through the EXISTING stage surface changes the\n  board's column accordingly\n\n#### Scenario: An item with no stage is still visible\n- **WHEN** an item carries no `stageId`\n- **THEN** the board shows it in the catch-all column 未归类\n- **AND** the board never hides an item\n\n#### Scenario: An item whose stage no longer exists is still visible\n- **WHEN** an item carries a `stageId` that names a stage the workspace no longer has\n- **THEN** the board shows it in the catch-all column 未归类\n- **AND** the card renders that stage as 未知阶段 rather than as a missing value",
  "### Requirement: The swimlanes are the workspace's members, with the degradation\n\nThe board's swimlanes SHALL be the workspace's `members`, and a workspace with NO members SHALL\ndegrade to 任务类型 (`kind`) / 项目 (`projectId`) lanes. An item with no assignee SHALL have an\nexplicit lane of its own.\n\n#### Scenario: A workspace with members lanes by member\n- **WHEN** the workspace carries members\n- **THEN** the board shows one lane per member, in the workspace's own order\n\n#### Scenario: An item with no assignee has its own lane\n- **WHEN** an item carries no `assigneeId`, or names an assignee that is not a member\n- **THEN** the board shows it in the lane 未分配\n- **AND** a dangling assignee renders as 未知负责人 rather than as a missing value\n\n#### Scenario: A workspace without members degrades to 任务类型 / 项目 lanes\n- **WHEN** the workspace carries no members\n- **THEN** the board's lanes are the task types and the projects of its items\n- **AND** no lane is a member's name",
  "### Requirement: The card shows the five facts and never lies about a missing one\n\nA card SHALL show 标题 / 阶段 / 负责人 / 截止日 / 估算-实际, each rendered from the canonical record.\nAn absent value SHALL render as the Chinese 无, and a value that names something the workspace no\nlonger has SHALL render as 未知阶段 or 未知负责人.\n\n#### Scenario: The five facts render from the record\n- **WHEN** an item carries a stage, an assignee, a date, an estimate and actual minutes\n- **THEN** the card shows all five\n- **AND** a multi-day span shows the span, not only its first day\n\n#### Scenario: An absent value is 无\n- **WHEN** an item carries no stage, no assignee, no date or no minutes\n- **THEN** the card renders that fact as 无\n- **AND** the card is never blank and never an error\n\n#### Scenario: The cards in a column are ordered by a derived rule\n- **WHEN** a column holds more than one card\n- **THEN** the cards are ordered by `plainDate` ascending with absent dates last, then by title, then\n  by id\n- **AND** no card order is persisted for the board",
  "### Requirement: The board is usable when empty and when narrow\n\nA workspace with no stages SHALL show a Chinese empty state, and a narrow viewport SHALL keep the\nboard readable and operable.\n\n#### Scenario: A workspace with no stages shows a Chinese empty state\n- **WHEN** the workspace carries no stages and the board is shown\n- **THEN** the board shows a Chinese empty state\n- **AND** the items are still visible in the catch-all column 未归类\n\n#### Scenario: A narrow viewport keeps the board usable\n- **WHEN** the viewport is narrow\n- **THEN** the board's columns and cards keep a real size and are reachable by scrolling",
  "### Requirement: The board's visual baseline is its own\n\nThe board's visual baseline SHALL live under `specs/013-board-view/screenshots/` and be reached\nthrough its OWN capture path. The locked baseline under `specs/002-interaction-prototype/screenshots/`\nSHALL be neither re-captured nor modified.\n\n#### Scenario: The board's captures live in their own directory\n- **WHEN** the board's own capture path runs\n- **THEN** it writes into `specs/013-board-view/screenshots/`\n- **AND** the default gate ignores that capture, so a gate run writes no artifact\n\n#### Scenario: The locked 002 baseline is untouched\n- **WHEN** the board's own capture path runs\n- **THEN** the PNGs under `specs/002-interaction-prototype/screenshots/` are byte-identical to their\n  committed content",
  "#### Scenario: The board is a tab in the existing switcher\n- **WHEN** the app opens\n- **THEN** the view switcher offers a 看板 tab beside 矩阵 / 日历 / 表格\n- **AND** its selection is stored under the EXISTING `sw.view` key\n- **AND** no second persistence key is introduced",
  "#### Scenario: The other views are absent while the board is selected\n- **WHEN** the 看板 tab is selected\n- **THEN** the matrix, the calendar and the table DOM are all absent",
  "#### Scenario: Reading the board writes nothing\n- **WHEN** a user opens the board or switches to it\n- **THEN** no file under the workspace root changes\n- **AND** the workspace's version does not move",
  "#### Scenario: A member's role and agent flag are never consulted\n- **WHEN** two workspaces differ only in their members' roles\n- **THEN** their boards are the same\n- **AND** the product reads neither field, in any form"
];

/**
 * Spec text with its line endings normalised to `\n`. A Windows checkout
 * writes CRLF, while the pre-change blocks below are transcribed with `\n`;
 * comparing the raw bytes would red every block on Windows for the checkout's
 * line ending alone rather than for a changed requirement.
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
    if (!existsSync(specsDir) || !statSync(specsDir).isDirectory()) continue;
    for (const capability of readdirSync(specsDir)) {
      const file = path.join(specsDir, capability, "spec.md");
      if (!existsSync(file)) continue;
      out.push({ archive, file: path.relative(repoRoot, file), source: specText(file) });
    }
  }
  return out;
}

test("013.2 the move and the WIP limit live in the board-view capability", () => {
  const truth = truthFile(CAPABILITY);
  for (const marker of [
    MOVE_REQUIREMENT,
    STAGE_ORDER_REQUIREMENT,
    WIP_REQUIREMENT,
    RENAMED_VIEW_REQUIREMENT,
    RENAMED_COUNT_REQUIREMENT,
  ]) {
    expect(truth).toContain(marker);
  }
});

test("013.2 the move and the WIP limit are in no other spec source", () => {
  const carriers = truthCapabilities().filter((capability) =>
    truthFile(capability).includes(WIP_REQUIREMENT),
  );
  expect(carriers).toEqual([CAPABILITY]);
});

test("013.2 exactly one archived change proposal carries this unit", () => {
  const carriers = archivedDeltas().filter((delta) => delta.source.includes(WIP_REQUIREMENT));
  expect(carriers).toHaveLength(1);
  // The one carrier is THIS unit's archived proposal.
  expect(carriers[0]?.archive.endsWith("board-view-move-and-wip-limit")).toBe(true);
  expect(carriers[0]?.file).toBe(
    path.join(
      "openspec",
      "changes",
      "archive",
      carriers[0]?.archive ?? "",
      "specs",
      CAPABILITY,
      "spec.md",
    ),
  );
  // …and it is the ONLY archived proposal that touches the board's write path.
  const writeCarriers = archivedDeltas().filter((delta) =>
    delta.source.includes(MOVE_REQUIREMENT),
  );
  expect(writeCarriers).toHaveLength(1);
});

test("013.2 no existing requirement block was weakened or deleted", () => {
  const truth = truthFile(CAPABILITY);
  const missing = PRE_CHANGE_BLOCKS.filter((blockText) => !truth.includes(blockText));
  expect(missing).toEqual([]);
});

test("013.2 the claims that survive a renamed requirement are still stated", () => {
  const truth = truthFile(CAPABILITY);
  const missing = SURVIVING_CLAIMS.filter((claim) => !truth.includes(claim));
  expect(missing).toEqual([]);
});

test("013.2 the two renamed headings are gone under their old names", () => {
  const truth = truthFile(CAPABILITY);
  for (const retired of RETIRED_HEADINGS) {
    expect(truth).not.toContain(retired);
  }
});

test("013.2 the archived proposal is the one the truth file was written from", () => {
  // The archive route writes the truth file FROM the delta, so the delta's
  // requirement names and the truth file's must agree exactly: an archived
  // proposal whose markers are not in the truth file is a proposal that was
  // never applied.
  const delta = archivedDeltas().find((entry) =>
    entry.archive.endsWith("board-view-move-and-wip-limit"),
  );
  expect(delta).toBeDefined();
  const truth = truthFile(CAPABILITY);
  for (const marker of [MOVE_REQUIREMENT, WIP_REQUIREMENT]) {
    expect(delta?.source).toContain(marker);
    expect(truth).toContain(marker);
  }
});
