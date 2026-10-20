## Context

`weekStart` has been part of the workspace schema since the domain model was written
(`packages/core/src/domain/workspace.ts`), and two of the three week-shaped views honored it:
`month-calendar.tsx` computes its grid's leading days from the value, and `week-agenda.tsx` computes
its week anchor from it. The timeline did not — `weekDates(anchor)` hardcoded
`mondayOfWeek(anchorIso)` and took no week-start argument, so a workspace with
`weekStart: "sunday"` produced three views that disagreed about the first day of the week.

The field is latent by design: there is no write path (`web/app/api/state/route.ts` and
`web/app/api/seed-fixtures/route.ts` both write `"monday"`, and no settings control exists), so
today only a directly edited workspace file or an import can set `"sunday"`. The unit therefore
closed the *view-consistency* gap without adding a settings UI.

## Goals / Non-Goals

**Goals:**

- One rule decides the first day of a week, and every view that shows a week uses it.
- The 007 span-geometry rules hold on either week start, not just on Monday.

**Non-Goals:**

- No settings UI, no write path for `weekStart`, no change to the workspace schema.
- The matrix's four-week data range stays Monday-anchored: it is a date range, not a week view.
- No refactoring of the duplicated `"monday" | "sunday"` unions (registered as follow-up debt).

## Decisions

**A `WeekStart` type and a `startOfWeek` helper in `timeline-layout.ts`, rather than a second
predicate at the call site.** The week boundary is day math, and `timeline-layout.ts` is already the
module that owns day math for the calendar surfaces. [Alternative considered: a `weekStart`
parameter on `weekDates` only, with the Sunday case inlined — rejected, because the "a Sunday is
the first day of its own week" rule deserves a name and a test of its own.]

**`weekDates(anchorIso, weekStart = "monday")` keeps a default.** The default is not a
convenience for the new caller; it is what keeps the existing callers and the 007 pins on Monday
without touching them, which the accepted contract requires ("do not weaken an existing assertion
to make the new case pass"). [Alternative considered: making the parameter required everywhere —
rejected, it would have forced a change to every existing call site for no behavioral gain.]

**`TimelineView` takes `weekStart` as a REQUIRED prop.** A default there would let a future call
site silently render a Monday week again — the exact defect this unit removes. The workspace
already passes the same expression to the other two views.

**The e2e sets the week start through the public import seam** (`GET /api/export` → mutate →
`POST /api/import`) rather than by writing `workspace.json` from the test. The import endpoint is
the only public way a workspace file enters the system, so the test uses the same door a user
would.

**The geometry pins anchor on COLUMN COUNT, not only on a date.** A bar whose left edge lands "on
Wednesday" is the same whether the week starts on Monday or on Sunday — the cells are located by
`data-date`. What distinguishes the two is how many columns precede that edge (3 on a Sunday week,
2 on a Monday week), so that is what the pins assert.

## Risks / Trade-offs

- [The timeline's week anchor is the browser-local today, not the workspace's reference date] →
  the e2e computes the same local week, and the existing timeline specs already follow this
  convention.
- [A geometry assertion located only by date passes under either week start] → the pins assert
  column counts, and the mutation proof (`startOfWeek` ignoring its argument) was re-run after
  that change to confirm the new assertions fail for the right reason.
- [The matrix remains Monday-anchored under a Sunday workspace] → recorded in the slice evidence
  and surfaced for the Goal Gate rather than silently widening this unit.
