# Research: Pomodoro/Focus-Timer Settings + Date/Time Control Design (2026-08)

Referenced files: loop/repowiki/README.md (page contract)
Scope: external product/standard research feeding spec 005 (execution layer). Not code-derived; all claims cite first-party or official sources where reachable.
Summary: Mainstream focus timers converge on configurable soft-overtime cycles with free pausing; only Structured binds a countdown to a scheduled block's remaining time. Time entry in calendar apps converges on segmented fields + suggestion dropdowns + natural-language parsing, with the ARIA APG grid pattern governing calendar popups.

---

## A. Pomodoro / focus-timer products

### Forest
- Leaving the app during a strict session kills the tree; "Deep Focus Mode" shows a full-screen warning and the tree only dies if you give up — [Forest FAQ: "Trees don't die when I use other apps"](https://faq.seekrtech.com/Forest/articles/115); homepage: "Use other apps and your tree dies" — [forestapp.cc](https://forestapp.cc/).
- Pause exists but is paid and capped: "You can pause when you need to (each pause lasts up to 5 minutes), and your tree is safe during a pause" (Pro/Plus only) — [forestapp.cc FAQ](https://forestapp.cc/).
- "Wither the tree when Forest is closed" keeps trees growing through accidental kills — [Forest FAQ 408](https://faq.seekrtech.com/Forest/articles/408).
- Progress UX: a tree grows in real time as the countdown runs; session length and species chosen up front — [forestapp.cc](https://forestapp.cc/).

### TickTick
- Pomo defaults to 25 min; duration editable without entering settings via long-press scroll or tap — [TickTick official blog, "20 lesser-known features"](https://blog.ticktick.com/2020/12/08/20-lesser-known-ticktick-features/).
- Settings expose focus duration, short break, long break, and Daily Pomo Goals — [iDownloadBlog walkthrough](https://www.idownloadblog.com/2018/07/19/ticktick-pomo-timer-iphone-mac/) (third-party; TickTick's own help center requires JS login).
- Estimated-vs-actual per task: task detail → Start Focus → Estimation sets an estimated pomo count or duration; actual time spent shows beside the estimate after completion — [TickTick blog](https://blog.ticktick.com/2020/12/08/20-lesser-known-ticktick-features/).
- Pause stance: "Pausing can cause interruptions... Only pause in emergencies" — guidance, not a hard block — [ticktick.com Pomodoro guide](https://ticktick.com/resources/article/7310136858346782720/pomodoro-technique).
- Smart Recognition parses typed dates/times out of task titles (tap keyword to revert) — [TickTick blog](https://blog.ticktick.com/2020/12/08/20-lesser-known-ticktick-features/).

### Toggl Track
- Pomodoro available on desktop (Preferences → General), mobile (Pomodoro tab, enabled by default on Android), and browser extension; focus/break lengths and sound notifications customizable — [Toggl support](https://support.toggl.com/en/articles/4934283-how-to-enable-the-pomodoro-timer), [Android timer doc](https://support.toggl.com/en/articles/2417167-toggl-track-timer-for-android).
- Core timer is a count-up stopwatch tied to time entries; reports aggregate actual time — [toggl.com pomodoro page](https://toggl.com/track/pomodoro-timer-toggl/). No per-task estimate-vs-actual feature (inference from docs scope).

### Session (stayinsession.com)
- Timer end enters an explicit "overflow" phase: take a break or continue working — the anti-rigid-Pomodoro design is the product's stated pitch — [Session getting-started guide](https://www.stayinsession.com/learn/getting-started-with-session-pomodoro-app).
- Progress saved even for sessions shorter than the target; session/short-break/long-break durations customizable; duration set by rotating a dial — same source.
- Blocks distracting apps/websites during focus — [stayinsession.com](https://www.stayinsession.com/).

### Flow (flow.app)
- Focus/break interval timer with app and web blockers; 4.0 added cross-device timer sync (iOS/macOS/visionOS/watchOS) — [flow.app](https://www.flow.app/), [flow.app/changelog](https://www.flow.app/changelog).

### Be Focused (XwaveSoft)
- Start/pause/skip intervals freely; customizable work interval, short break, long break, intervals-between-long-breaks, daily target count; optional auto-start of next timer — [xwavesoft.com product page](https://xwavesoft.com/be-focused-pro-for-iphone-ipad-mac-os-x.html).

### Focus To-Do
- Pomodoro timer fused with task lists; per-task execution time; daily/weekly/monthly time-spent statistics per project — [focustodo.cn](https://www.focustodo.cn/).

### Structured (time-blocking planner — the A.2 counter-example)
- "Focus Now" only activates on an *ongoing* task; the timer counts down to the end of that task and ends automatically when block time is up (or on task completion) — [Structured help: Focus Timer](https://help.structured.app/en/articles/331010).
- Interval mode (Pomodoro needs ≥45 min remaining, Deep Focus ≥90 min) recalculates intervals from the block's remaining time; skipping a phase re-splits what is left — same source.

### A-section synthesis
1. Timer UX: progress ring/dial + countdown is universal. At overtime the mainstream answer is soft continue or prompt (Session overflow; TickTick break prompt); Forest's punishment is the outlier and is itself monetized. Mid-session duration editing is pre-start only (TickTick long-press); nobody edits a running countdown's target (inference).
2. Starting behavior: pomodoro apps always run the configured duration from "now" and ignore calendar blocks; only Structured-style planners bind the countdown to remaining block time.
3. Cycle config: focus length, short break, long break, long-break cadence (every N), daily goal are the standard knobs; defaults 25/5/15-30, 4 cycles.
4. Estimates vs actual: TickTick (pomo count or duration vs actual, side by side) and Focus To-Do (time-spent reports) do it; Toggl reports actuals only.
5. Pause: free and unpunished everywhere except Forest (paid, 5-min cap).

## B. Date/time picker control design

### Interaction patterns for time-point entry
- **Segmented field**: each unit (hour/minute/AM-PM) is an individually focusable segment, editable by typing or arrow keys; locale drives order, hour cycle, leading zeros — [React Aria TimeField](https://react-spectrum.adobe.com/react-aria/TimeField.html), [DatePicker](https://react-spectrum.adobe.com/react-aria/DatePicker.html). React Aria explicitly positions this against `<input type="time">` as "limited in functionality, lacking in internationalization, inconsistent between browsers, and difficult to style" (same source).
- **Native `<input type="datetime-local">`**: UI varies by browser; display format follows OS locale while value is `YYYY-MM-DDTHH:mm`; `step` defaults to 60 s; no timezone support; Safari clamps instead of rejecting — [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/datetime-local).
- **Suggestion dropdown + type-to-override**: Google Calendar's event editor lists times in 30-min increments while accepting typed arbitrary times, and events are created by clicking a grid slot (drag for duration) — [Google Workspace Learning Center](https://support.google.com/a/users/answer/9302892) (official page fetched; the 30-min increment detail is observed product behavior, not doc-verified). Same dropdown-with-typed-override pattern documented by third parties, e.g. [The Events Calendar KB](https://theeventscalendar.com/knowledgebase/changing-time-intervals-in-the-events-calendar/).
- **Natural-language parse**: Todoist quick-add parses "tomorrow at 2pm" inline — [Todoist help: natural language dates](https://todoist.com/help/articles/use-natural-language-dates-and-recurring-due-dates-YthVB9MM) (URL official; page fetch returned shell only). Notion: `@remind tomorrow` / `@remind 7pm` / `@remind Wednesday at 1pm` — [notion.com/help/reminders](https://www.notion.com/help/reminders). Linear's date suggestion picker accepts "tomorrow", "on Friday", "in 3 hours", "next week" — [Linear changelog](https://linear.app/changelog/page/11).

### Time-range entry
- Linked start/end fields where editing one adjusts the other (duration preserved) is the calendar-app norm (Google Calendar editor, behavior-level observation).
- React Aria `DateRangePicker` = two linked segmented DateFields + one shared range calendar popover — [react-spectrum.adobe.com/react-aria/DateRangePicker.html](https://react-spectrum.adobe.com/react-aria/DateRangePicker.html).
- Drag-on-grid creates/resizes ranges in grid calendars (Google Calendar, TickTick calendar).
- Structured recalculates interval splits from remaining block time — scheduling apps treat duration as derived, not separately entered — [help.structured.app/en/articles/331010](https://help.structured.app/en/articles/331010).

### ARIA APG accessibility contract (verified from example source)
From the [Date Picker Dialog example](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) ([source](https://raw.githubusercontent.com/w3c/aria-practices/main/content/patterns/dialog-modal/examples/datepicker-dialog.html)):
- Calendar is a `role="grid"` `<table>`; roving tabindex — exactly one cell in the Tab order.
- `aria-selected="true"` only on the cell matching the input's value.
- Arrow keys move by day/week; Home/End to week start/end; PageUp/PageDown by month; Shift+PageUp/PageDown by year.
- Month/year heading is `aria-live="polite"`; dialog has `role="dialog"`, `aria-modal="true"`, accessible name.
- Opening focuses the selected date (else today); Space/Enter selects, closes, and returns focus to the trigger button whose name updates to "Change Date, DATE".

### React Aria: what you get, and cost
- `useDatePicker`/`useTimeField`/`DateRangePicker`: segmented editing, locale-aware format/parse, `granularity`, `hourCycle`, `minValue`/`maxValue`, `validate`, `placeholderValue`, timezone-aware `ZonedDateTime`, form integration, full APG-grade keyboard/screen-reader behavior — [TimeField doc](https://react-spectrum.adobe.com/react-aria/TimeField.html).
- Depends on `@internationalized/date` for locale calendars/timezones — same doc.
- Bundle cost: full `react-aria-components` main import ≈ 966 KB minified / 271 KB gzip, 7 deps (incl. react-aria, react-stately, @internationalized/date ≈77 KB) — measured via [bundlephobia API](https://bundlephobia.com/api/size?package=react-aria-components) 2026-08-29. Modular installs are small: `@react-aria/datepicker@3.17.1` unpacked 23 KB, `@internationalized/date@3.12.3` unpacked 1.19 MB (locale data, tree-shaken at bundle time) — npm registry metadata.
- Radix UI ships no date picker/calendar primitive (component list on [radix-ui.com/primitives](https://www.radix-ui.com/primitives/docs/overview/introduction) contains none; third-party comparison confirms "Date Picker: Not included" — [pkgpulse.com comparison](https://www.pkgpulse.com/blog/react-aria-vs-radix-primitives-2026)); shadcn/ui fills the gap with react-day-picker.

### Recommendations for a zh-CN dark/light themed local-first scheduling app
- Use segmented time fields (React Aria pattern) as the precise control; layer a 30-min suggestion list and a free-text parse path on top, in that order of implementation effort.
- Default `hourCycle=24` for zh-CN; parser must accept `15:30`, `3:30pm`, `下午3点`.
- Never rely on native `<input type="date/time">` for styled dark themes: per-browser UI and styling limits (React Aria + MDN sources above).
- If a calendar popup is added, follow the APG grid keyboard contract verbatim, or adopt React Aria `DateRangePicker` via the modular `@react-aria/datepicker` package, not the full `react-aria-components` barrel.

## Implications for schedule-workbench 005
1. Keep soft-continue overtime (Session "overflow" model); no hard stop, no punishment — Forest-style punishment is the monetized outlier.
2. Pause is free, unlimited, unpunished in every mainstream product except Forest; keep 005's pause unpenalized.
3. Starting a timer on a mid-block/ended block: default the countdown to the block's remaining time (Structured model), with an explicit "run full duration" override (TickTick/pomodoro model).
4. Add per-task estimate-vs-actual (TickTick Estimation: N pomos or minutes vs actual time) — cheap in local-first schema, high planning value.
5. Progress ring/bar + remaining-time text is table stakes; derive countdown from wall clock (matches the 005.UAT R1 fix).
6. Time entry: segmented field + 30-min suggestion list + free-text parse for power users; zh-CN defaults to 24-hour cycle and `下午3点`-style parsing.
7. Calendar popup: APG grid contract (roving tabindex, aria-selected, PageUp/Down month/year) or React Aria; link start/end fields so editing one adjusts the other.
8. Dependency discipline: import `@react-aria/datepicker` (modular) rather than the full `react-aria-components` (~271 KB gzip) barrel.

Source labels: all claims above are contract/doc-level external sources; "inference" marked inline where used.

## Verification caveats
- Google Calendar's 30-min dropdown and linked start/end auto-adjust are observed behavior — Google's help pages 404'd on fetch; no official doc found stating the increments.
- Todoist's NL-parsing help URL is official but content didn't extract (shell page); full phrase list not re-verified.
- TickTick's settings-detail citation for breaks/daily goals is third-party (iDownloadBlog) because help.ticktick.com requires login; estimation and pause claims are from TickTick's own blog/guide.
