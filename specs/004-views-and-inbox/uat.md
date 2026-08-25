# 004 Human UAT

status: pending
performed: TBD, desktop, by Vincento against http://localhost:3210/prototype
(workspace: `.local-data/default-workspace/`)

## Leg Verdicts

| Leg | Verdict | Notes |
| --- | --- | --- |
| View switching (矩阵/日历, 月/周, refresh persistence) | TBD | |
| Month calendar (chips, +N 更多, click-create, day-drag, today) | TBD | |
| Week agenda (06:00–24:00, all-day strip, block geometry, overlap, drag move/resize/create, Alt snap) | TBD | |
| Inbox (count, quick-add, 先放入收件箱, drag out/in, collapse) | TBD | |
| Stages (management UI, chip recolor, delete cascade, undo) | TBD | |
| Inspector editing (all fields, inline validation, cross-view select) | TBD | |
| Project rename/delete (inline confirm, cascade, undo) | TBD | |
| Localization (zh-CN chrome, date formats) | TBD | |
| Undo coverage (all mutation kinds, capacity 10) | TBD | |
| Keyboard-only walkthrough (known gap: week-agenda drag has no keyboard path) | TBD | |
| Visual / feel | TBD | |

## Correction History (all verified by e2e before delivery)

(to be filled during UAT)

## Deferred Observations (accepted into follow-up queues)

Carried from automated review (already recorded, do not re-report unless behavior surprises):

- Week-agenda drag/resize has no keyboard equivalent (pointer-only).
- Collapsed inbox rail is not a drop target.
- API error JSON messages stay English (UI chrome is fully zh-CN).
- Optimistic-update failure paths have no user-facing error notice (silent rollback).
- New surfaces (month/week/inbox/stage manager) have no axe scan yet.
- `localhost:3210` note: Playwright's webServer occupies 3210 during e2e runs; for manual UAT
  stop background test runs first.
