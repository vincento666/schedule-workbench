# 003 Human UAT

status: pass
performed: 2026-07-25 to 2026-07-26, desktop, by Vincento against http://localhost:3210/prototype
(workspace: `.local-data/default-workspace/`)

## Leg Verdicts

| Leg | Verdict | Notes |
| --- | --- | --- |
| Desktop pointer | PASS | 1:1 drag, 8px hysteresis, spring settle; drops only count on the cell under the pointer; invalid drop is a no-op; inspector follows |
| Keyboard-only | PASS | Single tab stop with fallback, arrow nav with edge clamp, Space grab/commit, Escape cancel, Ctrl/Cmd+Z undo, Enter creates from any cell |
| Short drag recording | PASS | Lift + settle clean; in-cell insertion shows a dashed placeholder while existing chips yield space |
| Visual / feel | PASS (after 11 correction rounds) | See correction history below |

## Correction History (all verified by e2e before delivery)

1. Node creation undiscoverable (dblclick-only) → single-click create on any cell, hover "+"
   affordance, Enter keyboard path; empty project rows show a persistent "+ New node" hint.
2. Day columns 150px too wide → 96px; later tuned 96 → 120 → 140px for visible title characters;
   chip type kept at 13px.
3. Weekend columns shaded; today highlighted.
4. Keyboard grab latched via Space disabled all create paths → pointer click cancels grab.
5. Matrix rows stretched to fill viewport, hiding the popover below the fold → natural row height;
   popover flips above the anchor when needed (caret flips).
6. Hover "+" repositioned below existing content; cells stack chips vertically.
7. Chip width stretched on hover → fixed 20px status/delete slot; delete confirm settled as a red
   block with a light-weight check.
8. In-cell nodes only appended → pointer-geometric collision detection; dashed drop placeholder at
   the insertion index; drop splices at that index.
9. Chip density vs readability → final: 13px font, 140px columns, truncation with title tooltip +
   inspector detail (mainstream pattern).
10. Inspector collapse/expand (slim rail, localStorage persistence); popovers gained carets;
    inspector follows selection (click chip or focus cell).
11. Cells still narrow → 140px; node titles became editable inline (double-click, Enter/blur
    commit, Escape cancel, undoable, persisted); selecting a node auto-expands a collapsed
    inspector.

## Deferred Observations (accepted into follow-up queues)

- Editing kind/status, keyboard edit shortcut (F2), editable inspector form, project rename/delete:
  Slice 2 candidates.
- Chinese project titles crash project creation (empty slug): high-priority follow-up.
- Delete-confirm active while clicking another cell opens create popover: minor, accepted.
- No aria-live move announcer beyond inspector notice: accepted for now.
