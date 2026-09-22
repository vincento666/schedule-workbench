import { useMemo, useState } from "react";
import type { Stage } from "@schedule-workbench/core";
import { statusGlyph, type FixtureNode } from "../fixtures";
import { formatMinutesAdaptive } from "../lib/format-minutes";
import { formatDateRangeZh, strings } from "../lib/strings";
import { isOverEstimate } from "../lib/timer-math";
import {
  EMPTY_TABLE_FILTERS,
  filterTableRows,
  nextTableSort,
  sortTableRows,
  type TableFilters,
  type TableSort,
  type TableSortColumn,
} from "../lib/table-view";

const COLUMN_ORDER: TableSortColumn[] = [
  "status",
  "title",
  "kind",
  "stage",
  "project",
  "date",
  "time",
  "actual",
  "estimate",
];

const STATUS_VALUES: FixtureNode["status"][] = ["planned", "in_progress", "done"];
const KIND_VALUES: FixtureNode["kind"][] = ["milestone", "task", "time_block"];

/**
 * 006.1 table view: a read-only grid over EVERY item (dated + inbox). All
 * row decisions live in lib/table-view.ts; this component owns only the UI
 * state (search text, active chips, current sort) and rendering. Row click
 * routes through the shared selection seam — editing stays in the inspector.
 */
export function TableView({
  nodes,
  projects,
  stages,
  selectedNodeId,
  onSelectNode,
}: {
  nodes: FixtureNode[];
  projects: { id: string; title: string }[];
  stages: Stage[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<TableFilters>(EMPTY_TABLE_FILTERS);
  const [sort, setSort] = useState<TableSort | null>(null);

  const context = useMemo(() => ({ projects, stages }), [projects, stages]);
  const rows = useMemo(
    () => sortTableRows(filterTableRows(nodes, { search, filters }), sort, context),
    [nodes, search, filters, sort, context],
  );

  function toggleFilter(group: keyof TableFilters, value: string) {
    setFilters((prev) => {
      const list = prev[group];
      const next = list.includes(value)
        ? list.filter((entry) => entry !== value)
        : [...list, value];
      return { ...prev, [group]: next };
    });
  }

  function chip(group: keyof TableFilters, value: string, label: string) {
    return (
      <button
        key={value}
        type="button"
        className="table-chip"
        aria-pressed={filters[group].includes(value)}
        onClick={() => toggleFilter(group, value)}
      >
        {label}
      </button>
    );
  }

  const dash = strings.tableView.dash;
  const stageOf = (node: FixtureNode): Stage | null =>
    node.stageId ? (stages.find((s) => s.id === node.stageId) ?? null) : null;

  return (
    <section role="region" aria-label={strings.tableView.regionLabel} className="table-view">
      {/* 006.UAT R2: the project filter is elevated to a primary tab row above
          the filter bar — same multi-select toggle chips, same group label. */}
      <div
        role="group"
        aria-label={strings.tableView.filterGroups.project}
        className="table-project-tabs"
      >
        {projects.map((project) => chip("projectIds", project.id, project.title))}
      </div>
      <div className="table-filter-bar">
        <input
          type="search"
          className="table-search"
          aria-label={strings.tableView.searchLabel}
          placeholder={strings.tableView.searchPlaceholder}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div
          role="group"
          aria-label={strings.tableView.filterGroups.status}
          className="table-filter-group"
        >
          {STATUS_VALUES.map((status) =>
            chip("statuses", status, strings.inspector.statusNames[status]),
          )}
        </div>
        {stages.length > 0 ? (
          <div
            role="group"
            aria-label={strings.tableView.filterGroups.stage}
            className="table-filter-group"
          >
            {stages.map((stage) => chip("stageIds", stage.id, stage.title))}
          </div>
        ) : null}
        <div
          role="group"
          aria-label={strings.tableView.filterGroups.kind}
          className="table-filter-group"
        >
          {KIND_VALUES.map((kind) => chip("kinds", kind, strings.inspector.kindNames[kind]))}
        </div>
      </div>
      {nodes.length === 0 ? (
        <div className="table-empty">
          <h2>{strings.tableView.emptyAll}</h2>
          <p>{strings.tableView.emptyAllHint}</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="table-empty">
          <p>{strings.tableView.emptyFiltered}</p>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="table-grid">
            <thead>
              <tr>
                {COLUMN_ORDER.map((column) => (
                  <th
                    key={column}
                    aria-sort={
                      sort?.column === column
                        ? sort.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      className="table-sort"
                      onClick={() => setSort((prev) => nextTableSort(prev, column))}
                    >
                      {strings.tableView.columns[column]}
                      {sort?.column === column ? (
                        <span aria-hidden="true">{sort.direction === "asc" ? " ↑" : " ↓"}</span>
                      ) : null}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((node) => {
                const stage = stageOf(node);
                const project = projects.find((p) => p.id === node.projectId);
                const actual = Number(node.actualMinutes ?? 0);
                // 006.3: over-estimate (actual strictly > estimated) warns in
                // the 实际 cell — the table's only estimate-warning surface.
                const overEstimate = isOverEstimate(actual, node.estimatedMinutes);
                return (
                  <tr
                    key={node.id}
                    data-testid="table-row"
                    className={node.id === selectedNodeId ? "table-row-selected" : undefined}
                    tabIndex={0}
                    onClick={() => onSelectNode(node.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onSelectNode(node.id);
                      }
                    }}
                  >
                    <td className="table-cell-status">
                      <span className="node-status" aria-hidden="true">
                        {statusGlyph[node.status]}
                      </span>{" "}
                      {strings.inspector.statusNames[node.status]}
                    </td>
                    <td className="table-cell-title">{node.title}</td>
                    <td className="table-cell-kind">{strings.inspector.kindNames[node.kind]}</td>
                    <td className="table-cell-stage">
                      {stage ? (
                        <>
                          <span
                            className="table-stage-dot"
                            style={{ background: `var(--stage-${stage.colorToken})` }}
                          />
                          {stage.title}
                        </>
                      ) : (
                        dash
                      )}
                    </td>
                    <td className="table-cell-project">{project?.title ?? dash}</td>
                    <td className="table-cell-date">
                      {/* 007.3: 跨天段渲染 M/D–M/D;单日不变。排序键仍是开始日期。 */}
                      {node.date ? formatDateRangeZh(node.date, node.endsDate) : dash}
                    </td>
                    <td className="table-cell-time">
                      {node.startsAt && node.endsAt
                        ? `${node.startsAt}–${node.endsAt}`
                        : dash}
                    </td>
                    <td
                      className={
                        overEstimate ? "table-cell-actual estimate-warning" : "table-cell-actual"
                      }
                    >
                      {/* 006.UAT R2: adaptive units; dash semantics unchanged
                          (0/unset actual → dash, unset estimate → dash). */}
                      {actual > 0
                        ? formatMinutesAdaptive(actual, strings.tableView.durationUnits)
                        : dash}
                    </td>
                    <td className="table-cell-estimate">
                      {node.estimatedMinutes !== undefined
                        ? formatMinutesAdaptive(
                            node.estimatedMinutes,
                            strings.tableView.durationUnits,
                          )
                        : dash}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
