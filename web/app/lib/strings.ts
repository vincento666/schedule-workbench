/**
 * Central Chinese UI copy. Schema-internal enum values stay English; only
 * display strings live here. All chrome copy was migrated in 004.9 — new UI
 * text belongs in this file, not inline in components.
 */
export const strings = {
  viewSwitcher: {
    label: "视图切换",
    matrix: "矩阵",
    calendar: "日历",
    table: "表格",
    // 013.1: the board is the FOURTH view — a tab beside 矩阵 / 日历 / 表格 in
    // the SAME tablist, persisted through the SAME `sw.view` key.
    board: "看板",
  },
  calendarMode: {
    label: "日历模式",
    month: "月",
    week: "周",
    timeline: "时间线",
  },
  toolbar: {
    undo: "撤销",
    import: "导入",
    export: "导出",
    newProject: "新建项目",
    themeToggle: "切换主题",
  },
  workspace: {
    loading: "正在加载工作区…",
    loadFailed: "无法加载工作区",
    emptyTitle: "还没有项目",
    emptyHint: "点击工具栏的「新建项目」开始排期。",
  },
  notices: {
    undoMove: "已撤销移动",
    undoCreate: "已撤销创建",
    undoEdit: "已撤销编辑",
    undoDelete: "已撤销删除",
    imported: "已导入工作区",
    // 006.4b: an optimistic mutation whose server round-trip failed rolled back.
    updateFailed: "保存失败，已还原更改",
  },
  monthCalendar: {
    regionLabel: "月日历",
    prevMonth: "上个月",
    nextMonth: "下个月",
    today: "今天",
    moreSuffix: "更多",
    newNode: "新建节点",
    dayPopoverTitle: (month: number, day: number) => `${month}月${day}日`,
    monthTitle: (year: number, month: number) => `${year}年${month}月`,
  },
  weekdays: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
  projectField: "项目",
  project: {
    renameLabel: "重命名项目",
    deleteLabel: "删除项目",
    confirmDeleteLabel: "确认删除项目",
    titleField: "项目名",
    renamed: "已重命名项目",
    deleted: "已删除项目",
    undo: "已撤销项目操作",
  },
  matrix: {
    regionLabel: "日程矩阵",
    projectColumn: "项目",
    createHint: "+ 新建节点",
    editTitleLabel: (title: string) => `编辑标题 ${title}`,
    deleteLabel: (title: string) => `删除 ${title}`,
    confirmDeleteLabel: (title: string) => `确认删除 ${title}`,
  },
  inspector: {
    panelLabel: "检查器",
    expand: "展开检查器",
    collapse: "折叠检查器",
    empty: "拖动节点以移动它；新位置会显示在这里。",
    title: "标题",
    kindLabel: "类型",
    statusLabel: "状态",
    dateLabel: "日期",
    updated: "已更新",
    undo: "已撤销",
    progress: (actual: number, planned: number) => `实际 ${actual} 分钟 / 计划 ${planned} 分钟`,
    // 006.3: estimate line replaces the planned line when an estimate exists.
    progressEstimate: (actual: number, estimated: number) =>
      `实际 ${actual} 分钟 / 预估 ${estimated} 分钟`,
    estimateLabel: "预估分钟",
    estimateInvalid: "预估分钟必须是非负整数",
    // 007.3: optional span end; invalid ranges revert with role=alert.
    endsDateLabel: "结束日期",
    endsDateInvalid: "结束日期不能早于开始日期",
    fillFromBlock: "按块时长填入",
    titleRequired: "标题不能为空",
    kindNames: {
      milestone: "里程碑",
      task: "任务",
      time_block: "时间块",
    },
    statusNames: {
      planned: "计划中",
      in_progress: "进行中",
      done: "已完成",
    },
  },
  newNode: {
    dialogLabel: "新建节点",
    titleField: "标题",
    titlePlaceholder: "新节点",
    kindLabel: "类型",
    create: "创建",
    titleRequired: "标题不能为空",
    titleTooLong: "标题不能超过 80 个字符",
    noTargetCell: "没有目标单元格",
    noProject: "没有目标项目",
  },
  newProject: {
    dialogLabel: "新建项目",
    titleField: "标题",
    titlePlaceholder: "项目名",
    create: "创建",
    titleRequired: "标题不能为空",
    titleTooLong: "标题不能超过 40 个字符",
    duplicate: (title: string) => `已存在名为“${title}”的项目`,
  },
  importWorkspace: {
    dialogLabel: "导入工作区",
    confirm: "导入",
    description: "导入将替换当前工作区。写入前会自动创建带时间戳的备份。",
    invalidFile: "无效的工作区文件：不是合法的 JSON",
    failed: "导入失败：工作区文件无效",
  },
  inbox: {
    title: "收件箱",
    collapse: "折叠收件箱",
    expand: "展开收件箱",
    quickAdd: "新建",
    addToInbox: "先放入收件箱",
    scheduled: "已排期",
    unscheduled: "已取消排期",
  },
  rollover: {
    dialogLabel: "过期事项处理",
    description: "以下事项已过期，请逐项处理；「暂不处理」将在下次打开时再次询问。",
    toToday: "改期今天",
    toTomorrow: "改期明天",
    markDone: "标记完成",
    toInbox: "收回收件箱",
    dismiss: "暂不处理",
  },
  weekAgenda: {
    regionLabel: "周议程",
    prevWeek: "上周",
    nextWeek: "下周",
    today: "今天",
    allDay: "全天",
    undo: "已撤销",
    startTime: "开始时间",
    endTime: "结束时间",
  },
  // 005.UAT R2: inspector date popover (DateField) and time-range track
  // (TimeRangeTrack); R3 reuses the track in the create popover. Handle
  // aria-labels reuse weekAgenda.startTime/endTime.
  datePicker: {
    dialogLabel: "选择日期",
    // 007.3: the inspector 结束日期 field reuses DateField with its own dialog name.
    endsDialogLabel: "选择结束日期",
    placeholder: "选择日期",
    prevMonth: "上个月",
    nextMonth: "下个月",
    clear: "清除日期",
    monthTitle: (year: number, month: number) => `${year}年${month}月`,
    weekdaysShort: ["一", "二", "三", "四", "五", "六", "日"],
  },
  timeTrack: {
    label: "时间",
    setStart: "设置开始时间",
    setStartHint: "点击轨道设置开始时间",
    setEnd: "设置结束时间",
  },
  stageManager: {
    open: "阶段",
    title: "阶段管理",
    empty: "还没有阶段",
    addPlaceholder: "新阶段标题",
    add: "新增阶段",
    renameLabel: "重命名阶段",
    moveUp: "上移",
    moveDown: "下移",
    delete: "删除",
    colorLabel: "阶段颜色",
    color: "颜色",
    none: "无",
    selectLabel: "阶段",
    // 013.2: the ONE optional per-stage field. An empty field means no limit.
    wipLimitLabel: "上限",
    wipLimitPlaceholder: "不限",
  },
  stageNotice: {
    added: "已新增阶段",
    renamed: "已重命名阶段",
    recolored: "已修改阶段颜色",
    moved: "已移动阶段",
    deleted: "已删除阶段",
    undo: "已撤销阶段操作",
  },
  timer: {
    startFocus: "开始专注",
    modeLabel: "专注模式",
    modes: {
      countdown: "倒计时",
      countup: "正计时",
      pomodoro: "番茄钟",
    },
    start: "开始",
    activeHint: "进行中：该事项的专注会话未结束",
    endedHint: "已过结束时间，无法计时",
    barLabel: "专注计时",
    pause: "暂停",
    resume: "继续",
    stop: "停止",
    pausedHint: "已暂停",
    pomodoroCount: (n: number) => `第 ${n} 个番茄`,
    break: "休息",
    overtime: "超时",
    liveRemaining: (clock: string) => `剩 ${clock}`,
    liveElapsed: (clock: string) => `已用 ${clock}`,
  },
  settings: {
    open: "设置",
    title: "设置",
    capacityLabel: "每日容量（分钟）",
    capacityInvalid: "每日容量必须是正整数",
    // 010.2: the week start is the second workspace setting. It is a two-option
    // choice, so the options are named here the way `inspector.kindNames` names
    // the node kinds — the value is the union member, the label is zh-CN.
    weekStartLabel: "周起始",
    weekStartNames: {
      monday: "周一",
      sunday: "周日",
    },
    // 010.2: a refused commit shows the inline error and keeps the last
    // committed value — the popover's existing role=alert pattern.
    weekStartFailed: "周起始保存失败",
    // 012.1: the team dimension's ONE explicit action on this surface. The
    // name the human types becomes the first member's name; 我 is the
    // pre-filled default and the server's own fallback, so the copy lives in
    // exactly one place.
    teamMemberNameLabel: "成员名称",
    teamMemberDefaultName: "我",
    teamEnable: "开启团队维度",
    teamEnabled: "团队维度已开启",
    teamEnableFailed: "开启团队维度失败",
    teamNameRequired: "成员名称不能为空",
  },
  capacityWarning: {
    tooltip: (scheduled: number, capacity: number) =>
      `已排 ${scheduled} 分钟 / 容量 ${capacity} 分钟`,
  },
  // 006.1 table view: read-only grid with search/filter/sort chrome.
  tableView: {
    regionLabel: "表格视图",
    searchLabel: "搜索标题",
    searchPlaceholder: "按标题搜索",
    filterGroups: {
      status: "状态",
      stage: "阶段",
      kind: "类型",
      project: "项目",
    },
    columns: {
      status: "状态",
      title: "标题",
      kind: "类型",
      stage: "阶段",
      project: "项目",
      date: "日期",
      time: "时间",
      actual: "实际时间",
      estimate: "预估时间",
    },
    // 006.UAT R2: adaptive duration units for the 实际/预估 cells
    // (formatMinutesAdaptive picks the unit by magnitude).
    durationUnits: {
      minute: "分钟",
      hour: "小时",
      day: "天",
      week: "周",
    },
    dash: "—",
    emptyAll: "还没有事项",
    emptyAllHint: "在矩阵或收件箱中创建节点后，这里会列出全部事项。",
    emptyFiltered: "没有匹配的事项",
  },
  // 006.2 timeline view: week Gantt over the week's dated items.
  timelineView: {
    regionLabel: "时间线视图",
    prevWeek: "上周",
    nextWeek: "下周",
    today: "今天",
    empty: "本周没有已排期的事项",
    // 011.1: the tick tiers. The tier is the snapping grid AND the zoom;
    // the grid is deliberately not drawn, so these are the control's labels.
    tierLabel: "时间刻度",
    tierNames: {
      "1h": "1小时",
      "30min": "30分钟",
      "15min": "15分钟",
    },
  },
  // 013.1 board view: a READ-ONLY board over the workspace's stages (columns)
  // and members (swimlanes). Everything here is CHROME: the stage titles, the
  // member names and the item titles are USER data and stay as entered.
  boardView: {
    regionLabel: "看板视图",
    gridLabel: "看板网格",
    laneHeader: "泳道",
    // The catch-all column and lane — the places an item lands when its
    // stage or its assignee does not resolve.
    unclassifiedColumn: "未归类",
    unassignedLane: "未分配",
    // A value that names something the workspace no longer has is NOT 「无」:
    // the card must not claim an item has no stage when it names one.
    unknownStage: "未知阶段",
    unknownAssignee: "未知负责人",
    none: "无",
    noProject: "无项目",
    minutes: "分钟",
    cardLabels: {
      stage: "阶段",
      assignee: "负责人",
      due: "截止日",
      estimate: "估算-实际",
    },
    // The column header's WIP hint: the column's item count.
    itemCount: (count: number) => `${count} 项`,
    // 013.2: the WIP limit. A stage WITHOUT the optional field renders exactly
    // as 013.1 rendered — the count alone; the limit and the emphasis are
    // additive and only appear when the field exists.
    wipLimit: (limit: number) => `上限 ${limit}`,
    overWipLimit: "超出上限",
    // 013.2: the move's own copy. The board announces where a card would land
    // while a gesture is in flight, and every card carries the hint in its
    // accessible name.
    moveStatus: (column: string) => `移动到 ${column}，空格放下，Esc 取消`,
    cardMoveHint: "按空格键移动",
    emptyTitle: "还没有阶段",
    emptyHint:
      "在工具栏的「阶段」中新建阶段，这里会按阶段分列；没有阶段的事项列在「未归类」。",
  },
  stageColors: {
    blue: "蓝",
    green: "绿",
    purple: "紫",
    orange: "橙",
    pink: "粉",
    teal: "青",
    red: "红",
    yellow: "黄",
  },
} as const;

/** zh-CN display date for an ISO day (e.g. 2026-07-22 → 7月22日). */
export function formatDayZh(iso: string): string {
  // zh-CN "numeric" month renders as M/D; "long" renders as M月D日.
  return new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** zh-CN short M/D for an ISO day (e.g. 2026-07-22 → 7/22). */
export function formatDayShortZh(iso: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** 007.3 表格日期列:跨天段渲染 M/D–M/D;单日(含 endsDate == date)保持长格式。 */
export function formatDateRangeZh(date: string, endsDate?: string): string {
  if (!endsDate || endsDate <= date) return formatDayZh(date);
  return `${formatDayShortZh(date)}–${formatDayShortZh(endsDate)}`;
}
