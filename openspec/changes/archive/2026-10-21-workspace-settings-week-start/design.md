## Context

The settings surface already exists — `SettingsPopover` (005.6), opened from the 设置 button, with
one field: 每日容量. 010.1 added the write path (`setWeekStart`, `PATCH /api/workspace`, the adapter
method, `commitWeekStart`) but deliberately no UI, so the path was usable from the API alone.

Two facts shaped this change:

- The matrix's 28-day window is computed **server-side** — `/api/state` returns `rangeStart` /
  `rangeEnd` from `matrixRange(today, workspace.weekStart)` — and the month grid, week agenda and
  timeline read `state.workspace.weekStart`. So a client that only updated its local state would
  move the month/week/timeline but NOT the matrix. The client re-reads the state after the commit.
- The popover's CSS styles `.popover-field input` specifically, so a native `<select>` without a
  matching rule renders unstyled.

## Goals / Non-Goals

**Goals**
- A user can set the week start to 周日 from the settings popover, and every week-shaped view
  follows it.
- The field is a native, labelled, keyboard-reachable control with a zh-CN name, and the popover
  with it open has no critical/serious axe findings.
- The default captured view does not change.

**Non-Goals**
- No new settings surface, no new view, no new dependency, no schema change.
- No CLI flag, no change to the fresh-workspace defaults, no exposure of `aiWritePolicy` or
  `defaultTimeZone`.
- No change to the 28-day window's length, the weekend styling, or the week-start day math.

## Decisions

- **A native `<select>`, not a custom control.** It is the repo's existing pattern for a two-option
  choice (six instances in `inspector.tsx` and `new-node-popover.tsx`), it needs no dependency, and
  the axe scans already cover that pattern.
- **The control is controlled by the prop, not by local state.** The value on screen is always the
  stored one, so a refused commit reverts the control without extra code — the same rule the
  capacity field follows ("reverts to the last committed value without persisting").
- **The client re-reads the state instead of assuming the value.** The contract asks for the app to
  take the week start from the server's answer, and the matrix window cannot move any other way.
  The adapter's `updateWeekStart` therefore keeps its 010.1 signature; the re-read is the
  prototype's `loadState()`.
- **One `role="alert"` line for both fields.** The popover already has a single alert element, and
  the 005.6 e2e resolves it with `getByRole("alert")` — a second element would break that locator in
  strict mode.
- **The value-change-by-keyboard interaction is not pinned.** In headless Chromium on macOS a
  closed native select opens its OS popup instead of moving the selection, and no key changes the
  value (probed: ArrowDown, ArrowRight, Alt+ArrowDown, End, ArrowUp). Pinning it would be a
  platform-dependent pin; the control's native-ness, accessible name and tab-order position are
  pinned instead, and the repo's other native selects carry no keyboard pin either.

## Risks / Trade-offs

- **The re-read replaces the client's whole state.** A pending optimistic edit elsewhere could be
  replaced by the server's state. The same trade-off already exists on the timer path, which also
  re-reads the state after a write.
- **The error message is per-field.** A week-start failure names the week start; the capacity
  failure still names the capacity. One alert line carries whichever error is current.
