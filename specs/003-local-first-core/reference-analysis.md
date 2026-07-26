# Reference Analysis: Notion-like Database (内容进度表) vs schedule-workbench

date: 2026-07-26
source: 4 screenshots of a Notion-style database product (表格/看板/日历/时间轴 views)
purpose: planning input for Slice 2 Product Re-entry

## Extracted Features

- Multi-view database: Table / Kanban (status-grouped, status-colored cards, per-column quick add,
  counts) / Calendar (month, hover "+", today marker, stacked pills) / Timeline (date-RANGE bars
  with left/right resize handles, month headers, weekend shading, "undated (13)" bucket).
- View settings panel: layout, property visibility, filter, sort, group, subgroup, conditional
  colors, copy-view-link; data-source settings: edit properties, automation, AI autofill, lock.
- Custom status sets with colors (大纲/进行中/完成), table view with status pills, hover row
  actions, Chinese-localized dates, assignee column (multi-user).

## Already Adopted Here

Hover "+" quick create, today highlight, weekend shading, hover actions, anchored popovers with
caret, non-color status + kind colors, inline delete confirm (red block, light check).

## Candidate Directions (ranked)

1. Timeline range bars with edge-resize handles (◁|▷) — when time_block gains startsAt/endsAt
   (Slice 2). Drag middle = move, drag edges = resize range.
2. Undated inbox + drag-from-inbox (PRD §6.1 step 1) — "collect first, schedule later" loop.
3. Custom status/stage sets with colors (大纲→脚本→初稿→封面→发布) — corroborated by both
   references; the user's real domain is content production.
4. Chinese localization of UI chrome (current UI is English).
5. Filter/sort/search panel (Slice 2's planned 搜索筛选).
6. Table view (batch management) and month-calendar view (low-density alternative) — lower
   priority than the timeline view.
7. AI autofill/automation — covered by Slice 3's stricter ChangeSet preview flow.
8. Sharing/view links, locks, assignees — out of single-user scope (Slice 4+).

## Explicitly Deferred (not dropped)

Assignees/multi-user, database locks/permissions, sharing/view links — these are collaboration
semantics and belong to a **future multi-user collaboration PRD** (after the single-user board is
feature-complete), not rejected forever.

## Scope Direction Confirmed By User (2026-07-26)

- First complete the **single-user full board**: including **main view switching** (table /
  kanban / calendar / timeline equivalents) — the date matrix remains the primary view.
- The calendar view should offer a **sub-view whose vertical axis is a detailed time schedule**
  (day/week agenda with time slots).
- Collaboration features come only after the single-user surface is complete.
