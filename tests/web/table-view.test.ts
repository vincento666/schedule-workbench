import { expect, test } from "vitest";

import type { FixtureNode } from "../../web/app/fixtures.js";
import {
  EMPTY_TABLE_FILTERS,
  filterTableRows,
  nextTableSort,
  sortTableRows,
  type TableContext,
} from "../../web/app/lib/table-view.js";

function node(overrides: Partial<FixtureNode> & { id: string }): FixtureNode {
  return {
    projectId: "alpha",
    title: overrides.id,
    kind: "task",
    status: "planned",
    date: "2026-07-22",
    ...overrides,
  };
}

const context: TableContext = {
  projects: [
    { id: "alpha", title: "Alpha" },
    { id: "beta", title: "Beta" },
  ],
  stages: [
    { id: "st1", title: "草稿" },
    { id: "st2", title: "发布" },
  ],
};

const ids = (rows: FixtureNode[]) => rows.map((row) => row.id);

test("default order: date asc, then startsAt asc, undated (inbox) rows last", () => {
  const rows = [
    node({ id: "inbox", date: "" }),
    node({ id: "late", date: "2026-07-30" }),
    node({ id: "timed-b", date: "2026-07-22", startsAt: "10:00", endsAt: "11:00", kind: "time_block" }),
    node({ id: "timed-a", date: "2026-07-22", startsAt: "09:00", endsAt: "10:00", kind: "time_block" }),
    node({ id: "date-level", date: "2026-07-22" }),
  ];

  expect(ids(sortTableRows(rows, null, context))).toEqual([
    "date-level",
    "timed-a",
    "timed-b",
    "late",
    "inbox",
  ]);
});

test("default order: ties break by id so the output never depends on input order", () => {
  const a = node({ id: "a-same", date: "2026-07-22" });
  const b = node({ id: "b-same", date: "2026-07-22" });
  expect(ids(sortTableRows([b, a], null, context))).toEqual(["a-same", "b-same"]);
  expect(ids(sortTableRows([a, b], null, context))).toEqual(["a-same", "b-same"]);
});

test("nextTableSort: a new column starts ascending; the same column toggles", () => {
  expect(nextTableSort(null, "title")).toEqual({ column: "title", direction: "asc" });
  expect(nextTableSort({ column: "title", direction: "asc" }, "title")).toEqual({
    column: "title",
    direction: "desc",
  });
  expect(nextTableSort({ column: "title", direction: "desc" }, "title")).toEqual({
    column: "title",
    direction: "asc",
  });
  expect(nextTableSort({ column: "date", direction: "desc" }, "title")).toEqual({
    column: "title",
    direction: "asc",
  });
});

test("column sort: title orders both directions", () => {
  const rows = [
    node({ id: "n1", title: "Beta work", date: "2026-07-22" }),
    node({ id: "n2", title: "Alpha work", date: "2026-07-23" }),
  ];
  expect(ids(sortTableRows(rows, { column: "title", direction: "asc" }, context))).toEqual([
    "n2",
    "n1",
  ]);
  expect(ids(sortTableRows(rows, { column: "title", direction: "desc" }, context))).toEqual([
    "n1",
    "n2",
  ]);
});

test("column sort: date desc still pins undated rows last (nulls last both directions)", () => {
  const rows = [
    node({ id: "inbox", date: "" }),
    node({ id: "early", date: "2026-07-22" }),
    node({ id: "late", date: "2026-07-30" }),
  ];
  expect(ids(sortTableRows(rows, { column: "date", direction: "asc" }, context))).toEqual([
    "early",
    "late",
    "inbox",
  ]);
  expect(ids(sortTableRows(rows, { column: "date", direction: "desc" }, context))).toEqual([
    "late",
    "early",
    "inbox",
  ]);
});

test("column sort: actual minutes numeric, empty values last in both directions", () => {
  const rows = [
    node({ id: "none", date: "2026-07-22" }),
    node({ id: "zero", date: "2026-07-23", actualMinutes: 0 }),
    node({ id: "big", date: "2026-07-24", actualMinutes: 90 }),
    node({ id: "small", date: "2026-07-25", actualMinutes: 25 }),
  ];
  expect(ids(sortTableRows(rows, { column: "actual", direction: "asc" }, context))).toEqual([
    "small",
    "big",
    "none",
    "zero",
  ]);
  expect(ids(sortTableRows(rows, { column: "actual", direction: "desc" }, context))).toEqual([
    "big",
    "small",
    "none",
    "zero",
  ]);
});

test("column sort: estimated minutes numeric, unset values last in both directions (006.3)", () => {
  const rows = [
    node({ id: "unset", date: "2026-07-22" }),
    node({ id: "zero", date: "2026-07-23", estimatedMinutes: 0 }),
    node({ id: "big", date: "2026-07-24", estimatedMinutes: 90 }),
    node({ id: "small", date: "2026-07-25", estimatedMinutes: 25 }),
  ];
  // Unlike actualMinutes, an explicit 0 estimate is a real value, not empty.
  expect(ids(sortTableRows(rows, { column: "estimate", direction: "asc" }, context))).toEqual([
    "zero",
    "small",
    "big",
    "unset",
  ]);
  expect(ids(sortTableRows(rows, { column: "estimate", direction: "desc" }, context))).toEqual([
    "big",
    "small",
    "zero",
    "unset",
  ]);
});

test("column sort: stage orders by stage title, items without a stage last both directions", () => {  const rows = [
    node({ id: "no-stage", date: "2026-07-22" }),
    node({ id: "publish", date: "2026-07-23", stageId: "st2" }),
    node({ id: "draft", date: "2026-07-24", stageId: "st1" }),
  ];
  // 草稿 sorts before 发布 under zh-CN collation.
  expect(ids(sortTableRows(rows, { column: "stage", direction: "asc" }, context))).toEqual([
    "draft",
    "publish",
    "no-stage",
  ]);
  expect(ids(sortTableRows(rows, { column: "stage", direction: "desc" }, context))).toEqual([
    "publish",
    "draft",
    "no-stage",
  ]);
});

test("column sort: time orders by startsAt, untimed rows last both directions", () => {
  const rows = [
    node({ id: "all-day", date: "2026-07-22" }),
    node({ id: "pm", date: "2026-07-22", startsAt: "14:00", endsAt: "15:00", kind: "time_block" }),
    node({ id: "am", date: "2026-07-23", startsAt: "09:00", endsAt: "10:00", kind: "time_block" }),
  ];
  expect(ids(sortTableRows(rows, { column: "time", direction: "asc" }, context))).toEqual([
    "am",
    "pm",
    "all-day",
  ]);
  expect(ids(sortTableRows(rows, { column: "time", direction: "desc" }, context))).toEqual([
    "pm",
    "am",
    "all-day",
  ]);
});

test("column sort: status follows planned → in_progress → done", () => {
  const rows = [
    node({ id: "done", status: "done" }),
    node({ id: "planned", status: "planned" }),
    node({ id: "doing", status: "in_progress" }),
  ];
  expect(ids(sortTableRows(rows, { column: "status", direction: "asc" }, context))).toEqual([
    "planned",
    "doing",
    "done",
  ]);
  expect(ids(sortTableRows(rows, { column: "status", direction: "desc" }, context))).toEqual([
    "done",
    "doing",
    "planned",
  ]);
});

test("column sort: project orders by project title; kind follows the enum order", () => {
  const rows = [
    node({ id: "b", projectId: "beta", kind: "milestone" }),
    node({ id: "a", projectId: "alpha", kind: "task" }),
  ];
  expect(ids(sortTableRows(rows, { column: "project", direction: "asc" }, context))).toEqual([
    "a",
    "b",
  ]);
  expect(ids(sortTableRows(rows, { column: "project", direction: "desc" }, context))).toEqual([
    "b",
    "a",
  ]);
  // Enum order milestone < task matches the zh-CN collation of the names.
  expect(ids(sortTableRows(rows, { column: "kind", direction: "asc" }, context))).toEqual([
    "b",
    "a",
  ]);
});

test("search: case-insensitive substring on the title only", () => {
  const rows = [
    node({ id: "n1", title: "Design review" }),
    node({ id: "n2", title: "Build matrix" }),
    // Project title contains the term but the item title does not: no match.
    node({ id: "n3", title: "unrelated", projectId: "beta" }),
  ];
  const query = { search: "design", filters: EMPTY_TABLE_FILTERS };
  expect(ids(filterTableRows(rows, query))).toEqual(["n1"]);
  expect(ids(filterTableRows(rows, { ...query, search: "DESIGN" }))).toEqual(["n1"]);
  expect(ids(filterTableRows(rows, { ...query, search: "Beta" }))).toEqual([]);
  expect(ids(filterTableRows(rows, { ...query, search: "  " }))).toEqual(["n1", "n2", "n3"]);
});

test("filters: OR within a group, AND across groups", () => {
  const rows = [
    node({ id: "n1", status: "done", kind: "milestone", projectId: "alpha" }),
    node({ id: "n2", status: "done", kind: "task", projectId: "beta" }),
    node({ id: "n3", status: "planned", kind: "milestone", projectId: "beta" }),
  ];
  // OR within the status group.
  expect(
    ids(
      filterTableRows(rows, {
        search: "",
        filters: { ...EMPTY_TABLE_FILTERS, statuses: ["done", "planned"] },
      }),
    ),
  ).toEqual(["n1", "n2", "n3"]);
  // AND across groups: done AND milestone.
  expect(
    ids(
      filterTableRows(rows, {
        search: "",
        filters: { ...EMPTY_TABLE_FILTERS, statuses: ["done"], kinds: ["milestone"] },
      }),
    ),
  ).toEqual(["n1"]);
  // Project group combines the same way.
  expect(
    ids(
      filterTableRows(rows, {
        search: "",
        filters: { ...EMPTY_TABLE_FILTERS, statuses: ["done"], projectIds: ["beta"] },
      }),
    ),
  ).toEqual(["n2"]);
});

test("filters: stage group matches stageId; search ANDs with filters", () => {
  const rows = [
    node({ id: "n1", title: "Write draft", stageId: "st1" }),
    node({ id: "n2", title: "Write outline", stageId: "st2" }),
    node({ id: "n3", title: "Write final" }),
  ];
  expect(
    ids(
      filterTableRows(rows, {
        search: "",
        filters: { ...EMPTY_TABLE_FILTERS, stageIds: ["st1"] },
      }),
    ),
  ).toEqual(["n1"]);
  expect(
    ids(
      filterTableRows(rows, {
        search: "draft",
        filters: { ...EMPTY_TABLE_FILTERS, stageIds: ["st1", "st2"] },
      }),
    ),
  ).toEqual(["n1"]);
  expect(
    ids(
      filterTableRows(rows, {
        search: "write",
        filters: { ...EMPTY_TABLE_FILTERS, stageIds: ["st1", "st2"] },
      }),
    ),
  ).toEqual(["n1", "n2"]);
});
