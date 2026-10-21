## 1. The control

- [x] 1.1 Add the 周起始 field to the settings popover as a native `<select>` with the two zh-CN
      options, committed on change
- [x] 1.2 Wire the prototype to it: the stored week start in, `commitWeekStart` out, and a state
      re-read after the commit so the matrix window follows the server's answer
- [x] 1.3 Add the zh-CN strings to `strings.settings` and the `.popover-field select` CSS rule that
      mirrors `.popover-field input`

## 2. Proof

- [x] 2.1 Pin the behavior: pick 周日 → the matrix window starts on the Sunday of the current week
      and runs Sunday→Saturday four times (the column ORDER, not one lucky date)
- [x] 2.2 Pin a refused commit: the inline error names the field, nothing is persisted, the control
      reverts, and the window does not move
- [x] 2.3 Pin that the settings dialog is absent on load (the locked 002 baseline's guard)
- [x] 2.4 Pin the 周一 control: it keeps the monday window
- [x] 2.5 Pin the control's own accessibility: a native select with an accessible name, in the tab
      order
- [x] 2.6 Axe scan with the popover open: no critical/serious findings
- [x] 2.7 Mutation proof: a control that renders but does not commit turns the window pin red while
      the 周一 control stays green
