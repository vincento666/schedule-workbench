## 1. Week-start rule

- [x] 1.1 Add `WeekStart` and `startOfWeek(iso, weekStart)` to `web/app/lib/timeline-layout.ts`
- [x] 1.2 Give `weekDates` a `weekStart` parameter that defaults to `monday`

## 2. Threading the value to the view

- [x] 2.1 Add a required `weekStart` prop to `TimelineView`
- [x] 2.2 Pass `state.workspace.weekStart ?? "monday"` from `web/app/prototype/workspace.tsx`

## 3. Pins

- [x] 3.1 Unit pin: `weekDates(anchor, "sunday")` starts on Sunday
- [x] 3.2 Unit pins: Sunday counterparts of the 007 span-geometry rules
- [x] 3.3 e2e pin: month grid, week agenda and timeline all start on Sunday under a Sunday workspace
- [x] 3.4 e2e pin: the Monday default path is unchanged
- [x] 3.5 e2e pin: the 007 span geometry on the Sunday week, anchored on column count
- [x] 3.6 Mutation proof: `startOfWeek` ignoring its argument turns the pins red while the Monday control stays green
