"use client";

import { useEffect, useRef, useState } from "react";
import { formatDayZh } from "../lib/strings";

export interface PickerValue {
  /** ISO plain date, e.g. "2026-08-29". */
  date: string;
  /** "HH:mm" wall clock; null = 无开始时间. */
  startsAt: string | null;
  /** "HH:mm" wall clock ("24:00" allowed); null = 无结束时间. */
  endsAt: string | null;
}

export interface VariantProps {
  value: PickerValue;
  onChange: (patch: Partial<PickerValue>) => void;
}

/* ---------- shared helpers ---------- */

const pad = (n: number) => String(n).padStart(2, "0");
const toMinutes = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
};
const toClock = (mins: number) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;

function durationLabel(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `${h}小时${m}分`;
  if (h > 0) return `${h}小时`;
  return `${m}分`;
}

const DAY_MS = 86400000;
const parseIso = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => toIso(new Date(parseIso(iso).getTime() + n * DAY_MS));

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function weekStartMonday(iso: string) {
  const dow = (parseIso(iso).getUTCDay() + 6) % 7; // Monday = 0
  return addDays(iso, -dow);
}

const WEEKDAY_CHARS = ["一", "二", "三", "四", "五", "六", "日"];

/** Compact month grid: 7 columns, zh-CN weekday headers, prev/next month. */
function MonthGrid({ value, onPick }: { value: string; onPick: (iso: string) => void }) {
  const [cursor, setCursor] = useState(value.slice(0, 7)); // "YYYY-MM"
  const [y = 1970, m = 1] = cursor.split("-").map(Number);
  const first = Date.UTC(y, m - 1, 1);
  const lead = (new Date(first).getUTCDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, i) =>
    toIso(new Date(first + (i - lead) * DAY_MS)),
  );
  const today = todayIso();

  function shiftMonth(delta: number) {
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    setCursor(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`);
  }

  return (
    <div className="picker-month">
      <div className="picker-month-nav">
        <button type="button" aria-label="上个月" onClick={() => shiftMonth(-1)}>
          ‹
        </button>
        <span className="picker-month-title">{`${y}年${m}月`}</span>
        <button type="button" aria-label="下个月" onClick={() => shiftMonth(1)}>
          ›
        </button>
      </div>
      <div className="picker-month-weekdays">
        {WEEKDAY_CHARS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="picker-month-grid">
        {cells.map((iso) => {
          const inMonth = iso.slice(5, 7) === pad(m);
          const cls = [
            "picker-day",
            inMonth ? "" : "picker-day-out",
            iso === today ? "picker-day-today" : "",
            iso === value ? "picker-day-selected" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              key={iso}
              type="button"
              className={cls}
              aria-pressed={iso === value}
              onClick={() => onPick(iso)}
            >
              {Number(iso.slice(8, 10))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Anchored popover: closes on outside pointerdown / Escape. */
function PickerPopover({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function onDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);
  return (
    <div className="picker-popover" ref={ref}>
      {children}
    </div>
  );
}

/* ---------- Variant A: 分段字段 (segmented field) ---------- */

function SegmentedTime({
  value,
  onChange,
  ariaLabel,
}: {
  value: string;
  onChange: (t: string) => void;
  ariaLabel: string;
}) {
  const [active, setActive] = useState<0 | 1>(0);
  const [typed, setTyped] = useState("");
  const mins = toMinutes(value);
  const hh = Math.floor(mins / 60);
  const mm = mins % 60;

  function emit(nh: number, nm: number) {
    nh = Math.min(23, Math.max(0, nh));
    nm = Math.min(59, Math.max(0, nm));
    onChange(`${pad(nh)}:${pad(nm)}`);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      setActive(e.key === "ArrowLeft" ? 0 : 1);
      setTyped("");
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const delta = e.key === "ArrowUp" ? 1 : -1;
      if (active === 0) emit((hh + delta + 24) % 24, mm);
      else emit(hh, (mm + delta + 60) % 60);
    } else if (e.key === "Tab") {
      // Tab moves between segments; at the trailing edge it leaves the field.
      if (!e.shiftKey && active === 0) {
        e.preventDefault();
        setActive(1);
        setTyped("");
      } else if (e.shiftKey && active === 1) {
        e.preventDefault();
        setActive(0);
        setTyped("");
      }
    } else if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      const max = active === 0 ? 23 : 59;
      const advanceAbove = active === 0 ? 2 : 5;
      let buf = typed + e.key;
      let n = parseInt(buf, 10);
      if (n > max) {
        // Restart the segment with the new digit (e.g. "2" then "5" → 05).
        buf = e.key;
        n = parseInt(buf, 10);
      }
      if (active === 0) emit(n, mm);
      else emit(hh, n);
      if (buf.length >= 2 || n > advanceAbove) {
        if (active === 0) setActive(1);
        setTyped("");
      } else {
        setTyped(buf);
      }
    } else if (e.key === "Backspace") {
      e.preventDefault();
      if (active === 0) emit(0, mm);
      else emit(hh, 0);
      setTyped("");
    }
  }

  return (
    <div
      className="seg-field"
      role="group"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onBlur={() => setTyped("")}
    >
      <span
        className={`seg-segment${active === 0 ? " seg-active" : ""}`}
        onClick={() => {
          setActive(0);
          setTyped("");
        }}
      >
        {pad(hh)}
      </span>
      <span className="seg-sep">:</span>
      <span
        className={`seg-segment${active === 1 ? " seg-active" : ""}`}
        onClick={() => {
          setActive(1);
          setTyped("");
        }}
      >
        {pad(mm)}
      </span>
    </div>
  );
}

function SegmentedDate({
  value,
  onChange,
}: {
  value: string;
  onChange: (iso: string) => void;
}) {
  const [active, setActive] = useState<0 | 1 | 2>(0);
  const [typed, setTyped] = useState("");
  const [calOpen, setCalOpen] = useState(false);
  const [y = 1970, m = 1, d = 1] = value.split("-").map(Number);
  const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();

  function emit(ny: number, nm: number, nd: number) {
    ny = Math.min(2100, Math.max(1970, ny));
    nm = Math.min(12, Math.max(1, nm));
    const maxDay = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
    nd = Math.min(maxDay, Math.max(1, nd));
    onChange(`${ny}-${pad(nm)}-${pad(nd)}`);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      setActive((a) =>
        ((a + (e.key === "ArrowRight" ? 1 : -1) + 3) % 3) as 0 | 1 | 2,
      );
      setTyped("");
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const delta = e.key === "ArrowUp" ? 1 : -1;
      if (active === 0) emit(y + delta, m, d);
      else if (active === 1) emit(y, ((m - 1 + delta + 12) % 12) + 1, d);
      else emit(y, m, ((d - 1 + delta + dim) % dim) + 1);
    } else if (e.key === "Tab") {
      if (!e.shiftKey && active < 2) {
        e.preventDefault();
        setActive((a) => (a + 1) as 0 | 1 | 2);
        setTyped("");
      } else if (e.shiftKey && active > 0) {
        e.preventDefault();
        setActive((a) => (a - 1) as 0 | 1 | 2);
        setTyped("");
      }
    } else if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      const maxDigits = active === 0 ? 4 : 2;
      const max = active === 0 ? 2100 : active === 1 ? 12 : 31;
      const advanceAbove = active === 0 ? Infinity : active === 1 ? 1 : 3;
      let buf = typed + e.key;
      let n = parseInt(buf, 10);
      if (n > max) {
        buf = e.key;
        n = parseInt(buf, 10);
      }
      if (active === 0) emit(n, m, d);
      else if (active === 1) emit(y, n, d);
      else emit(y, m, n);
      if (buf.length >= maxDigits || n > advanceAbove) {
        if (active < 2) setActive((a) => (a + 1) as 0 | 1 | 2);
        setTyped("");
      } else {
        setTyped(buf);
      }
    } else if (e.key === "Backspace") {
      e.preventDefault();
      if (active === 1) emit(y, 1, d);
      else if (active === 2) emit(y, m, 1);
      setTyped("");
    }
  }

  function seg(i: 0 | 1 | 2, text: string) {
    return (
      <span
        className={`seg-segment${active === i ? " seg-active" : ""}`}
        onClick={() => {
          setActive(i);
          setTyped("");
        }}
      >
        {text}
      </span>
    );
  }

  return (
    <div className="seg-date-row">
      <div
        className="seg-field"
        role="group"
        aria-label="日期"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onBlur={() => setTyped("")}
      >
        {seg(0, String(y))}
        <span className="seg-sep">/</span>
        {seg(1, pad(m))}
        <span className="seg-sep">/</span>
        {seg(2, pad(d))}
      </div>
      <div className="picker-anchor">
        <button
          type="button"
          className="picker-icon-btn"
          aria-label="打开日历"
          aria-expanded={calOpen}
          onClick={() => setCalOpen((o) => !o)}
        >
          📅
        </button>
        {calOpen ? (
          <PickerPopover onClose={() => setCalOpen(false)}>
            <MonthGrid
              value={value}
              onPick={(iso) => {
                onChange(iso);
                setCalOpen(false);
              }}
            />
          </PickerPopover>
        ) : null}
      </div>
    </div>
  );
}

export function VariantA({ value, onChange }: VariantProps) {
  const start = value.startsAt ?? "09:00";
  const end = value.endsAt ?? start;
  const dur = toMinutes(end) - toMinutes(start);
  return (
    <div className="picker-variant">
      <span className="picker-label">日期</span>
      <SegmentedDate value={value.date} onChange={(date) => onChange({ date })} />
      <span className="picker-label">开始时间</span>
      <SegmentedTime
        value={start}
        onChange={(t) => onChange({ startsAt: t })}
        ariaLabel="开始时间"
      />
      <p className={`picker-duration${dur <= 0 ? " picker-duration-invalid" : ""}`}>
        {dur > 0 ? `时长 ${durationLabel(dur)}` : "结束时间必须晚于开始时间"}
      </p>
      <span className="picker-label">结束时间</span>
      <SegmentedTime
        value={end}
        onChange={(t) => onChange({ endsAt: t })}
        ariaLabel="结束时间"
      />
    </div>
  );
}
Object.defineProperty(VariantA, "name", { value: "A — 分段字段" });

/* ---------- Variant B: 下拉时刻表 (dropdown time list) ---------- */

function TimeListField({
  value,
  onChange,
  ariaLabel,
  allowEnd24,
  durationsFrom,
}: {
  value: string;
  onChange: (t: string) => void;
  ariaLabel: string;
  /** 结束时间列表包含 24:00（日界）。 */
  allowEnd24?: boolean;
  /** 相对起点显示时长标注（分钟）。 */
  durationsFrom?: number | null;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(value);
  const [highlight, setHighlight] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const times: number[] = [];
  for (let t = 360; t < 1440; t += 30) times.push(t);
  if (allowEnd24) times.push(1440);

  const digits = text.replace(/\D/g, "");
  const filtered = digits
    ? times.filter((t) => toClock(t).replace(":", "").startsWith(digits))
    : times;

  useEffect(() => {
    if (!open) setText(value);
  }, [value, open]);

  useEffect(() => {
    if (open)
      listRef.current
        ?.querySelector(`[data-index="${highlight}"]`)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, highlight]);

  useEffect(() => {
    if (!open) return;
    function onDown(e: PointerEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function openList() {
    const cur = toMinutes(value);
    const idx = filtered.findIndex((t) => t >= cur);
    setHighlight(idx >= 0 ? idx : 0);
    setOpen(true);
  }

  function commit(t: number) {
    onChange(toClock(t));
    setText(toClock(t));
    setOpen(false);
  }

  /** 自由输入解析："9" → 09:00，"930" → 09:30，"0930"/"09:30" → 09:30。 */
  function parseTyped(): number | null {
    if (!digits) return null;
    let h: number;
    let m: number;
    if (digits.length <= 2) {
      h = parseInt(digits, 10);
      m = 0;
    } else if (digits.length === 3) {
      h = parseInt(digits.slice(0, 1), 10);
      m = parseInt(digits.slice(1), 10);
    } else {
      h = parseInt(digits.slice(0, 2), 10);
      m = parseInt(digits.slice(2, 4), 10);
    }
    if (m > 59) return null;
    if (h > 23 && !(allowEnd24 && h === 24 && m === 0)) return null;
    return h * 60 + m;
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) openList();
      else setHighlight((h) => Math.min(h + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) openList();
      else setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && filtered[highlight] != null) commit(filtered[highlight]);
      else {
        const parsed = parseTyped();
        if (parsed != null) commit(parsed);
      }
    } else if (e.key === "Escape") {
      setText(value);
      setOpen(false);
    }
  }

  return (
    <div className="picker-anchor" ref={wrapRef}>
      <input
        className="picker-time-input"
        aria-label={ariaLabel}
        role="combobox"
        aria-expanded={open}
        value={text}
        inputMode="numeric"
        placeholder="09:00"
        onFocus={openList}
        onChange={(e) => {
          setText(e.target.value);
          setHighlight(0);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          if (!wrapRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
        }}
      />
      {open ? (
        <ul className="picker-timelist" role="listbox" ref={listRef}>
          {filtered.length === 0 ? (
            <li className="picker-timelist-empty">无匹配时间</li>
          ) : (
            filtered.map((t, i) => (
              <li key={t}>
                <button
                  type="button"
                  role="option"
                  aria-selected={toClock(t) === value}
                  data-index={i}
                  className={`picker-timelist-item${
                    i === highlight ? " picker-timelist-active" : ""
                  }${toClock(t) === value ? " picker-timelist-current" : ""}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commit(t);
                  }}
                  onMouseEnter={() => setHighlight(i)}
                >
                  {toClock(t)}
                  {durationsFrom != null && t > durationsFrom
                    ? ` · ${durationLabel(t - durationsFrom)}`
                    : ""}
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}

/** 日期按钮 + 紧凑月格弹层（Variant B/D 共用）。 */
function DateButtonField({
  value,
  onPick,
}: {
  value: string;
  onPick: (iso: string) => void;
}) {
  const [calOpen, setCalOpen] = useState(false);
  return (
    <div className="picker-anchor">
      <button
        type="button"
        className="picker-date-btn"
        aria-expanded={calOpen}
        onClick={() => setCalOpen((o) => !o)}
      >
        {formatDayZh(value)}
        <span className="picker-date-btn-caret">▾</span>
      </button>
      {calOpen ? (
        <PickerPopover onClose={() => setCalOpen(false)}>
          <MonthGrid
            value={value}
            onPick={(iso) => {
              onPick(iso);
              setCalOpen(false);
            }}
          />
        </PickerPopover>
      ) : null}
    </div>
  );
}

export function VariantB({ value, onChange }: VariantProps) {
  const start = value.startsAt ?? "09:00";
  return (
    <div className="picker-variant">
      <span className="picker-label">日期</span>
      <DateButtonField value={value.date} onPick={(date) => onChange({ date })} />
      <span className="picker-label">开始时间</span>
      <TimeListField
        value={start}
        onChange={(t) => onChange({ startsAt: t })}
        ariaLabel="开始时间"
      />
      <span className="picker-label">结束时间</span>
      <TimeListField
        value={value.endsAt ?? start}
        onChange={(t) => onChange({ endsAt: t })}
        ariaLabel="结束时间"
        allowEnd24
        durationsFrom={toMinutes(start)}
      />
    </div>
  );
}
Object.defineProperty(VariantB, "name", { value: "B — 下拉时刻表" });

/* ---------- Variant C: 时间轴滑轨 (mini timeline range slider) ---------- */

const TRACK0 = 360; // 06:00
const TRACK1 = 1440; // 24:00
const SNAP = 15;
const pct = (mins: number) => ((mins - TRACK0) / (TRACK1 - TRACK0)) * 100;

/** 06:00–24:00 时段滑轨：起止手柄拖拽（15 分吸附）、方向键微调（Variant C/D 共用）。 */
function TimeRangeTrack({
  start,
  end,
  onChange,
}: {
  /** 分钟数（0–1440）。 */
  start: number;
  /** null = 仅开始时间，单手柄。 */
  end: number | null;
  onChange: (patch: { startsAt?: string; endsAt?: string }) => void;
}) {
  const [dragging, setDragging] = useState<"start" | "end" | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  function minutesFromClientX(x: number) {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return start;
    const ratio = Math.min(1, Math.max(0, (x - rect.left) / rect.width));
    return Math.round((TRACK0 + ratio * (TRACK1 - TRACK0)) / SNAP) * SNAP;
  }

  function applyHandle(which: "start" | "end", mins: number) {
    if (which === "start") {
      const upper = end != null ? end - SNAP : TRACK1 - SNAP;
      const clamped = Math.max(TRACK0, Math.min(mins, upper));
      onChange({ startsAt: toClock(clamped) });
    } else {
      const clamped = Math.min(TRACK1, Math.max(mins, start + SNAP));
      onChange({ endsAt: toClock(clamped) });
    }
  }

  function handleProps(which: "start" | "end", mins: number) {
    return {
      type: "button" as const,
      className: `picker-handle${dragging === which ? " picker-handle-dragging" : ""}`,
      style: { left: `${pct(mins)}%` },
      "aria-label": which === "start" ? "开始时间" : "结束时间",
      "aria-valuetext": toClock(mins),
      onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(which);
      },
      onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
        if (dragging === which) applyHandle(which, minutesFromClientX(e.clientX));
      },
      onPointerUp: () => setDragging(null),
      onPointerCancel: () => setDragging(null),
      onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
        const step = e.shiftKey ? 60 : SNAP;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          applyHandle(which, mins - step);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          applyHandle(which, mins + step);
        }
      },
    };
  }

  return (
    <>
      <div className="picker-track" ref={trackRef}>
        <div className="picker-track-rail" />
        {end != null ? (
          <div
            className="picker-track-fill"
            style={{
              left: `${pct(start)}%`,
              width: `${Math.max(0, pct(end) - pct(start))}%`,
            }}
          />
        ) : null}
        <button {...handleProps("start", start)}>
          <span className="picker-handle-label">{toClock(start)}</span>
        </button>
        {end != null ? (
          <button {...handleProps("end", end)}>
            <span className="picker-handle-label">{toClock(end)}</span>
          </button>
        ) : null}
      </div>
      <div className="picker-ticks" aria-hidden="true">
        {["06", "09", "12", "15", "18", "21", "24"].map((h) => (
          <span key={h}>{h}:00</span>
        ))}
      </div>
    </>
  );
}

export function VariantC({ value, onChange }: VariantProps) {
  const [mode, setMode] = useState<"range" | "startOnly">(
    value.endsAt ? "range" : "startOnly",
  );
  const [calOpen, setCalOpen] = useState(false);

  const start = value.startsAt ? toMinutes(value.startsAt) : 540;
  const end = mode === "range" ? (value.endsAt ? toMinutes(value.endsAt) : start + 60) : null;

  const weekStart = weekStartMonday(value.date);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const today = todayIso();

  return (
    <div className="picker-variant">
      <span className="picker-label">日期</span>
      <div className="picker-week-nav">
        <button
          type="button"
          className="picker-icon-btn"
          aria-label="上一周"
          onClick={() => onChange({ date: addDays(value.date, -7) })}
        >
          ‹
        </button>
        <div className="picker-week-strip" role="group" aria-label="本周">
          {weekDays.map((iso, i) => {
            const cls = [
              "picker-week-day",
              iso === today ? "picker-week-day-today" : "",
              iso === value.date ? "picker-week-day-selected" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                key={iso}
                type="button"
                className={cls}
                aria-pressed={iso === value.date}
                aria-label={formatDayZh(iso)}
                onClick={() => onChange({ date: iso })}
              >
                <span className="picker-week-day-char">{WEEKDAY_CHARS[i] ?? ""}</span>
                <span className="picker-week-day-num">{Number(iso.slice(8, 10))}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="picker-icon-btn"
          aria-label="下一周"
          onClick={() => onChange({ date: addDays(value.date, 7) })}
        >
          ›
        </button>
        <div className="picker-anchor">
          <button
            type="button"
            className="picker-icon-btn"
            aria-label="跳转到月份"
            aria-expanded={calOpen}
            onClick={() => setCalOpen((o) => !o)}
          >
            📅
          </button>
          {calOpen ? (
            <PickerPopover onClose={() => setCalOpen(false)}>
              <MonthGrid
                value={value.date}
                onPick={(iso) => {
                  onChange({ date: iso });
                  setCalOpen(false);
                }}
              />
            </PickerPopover>
          ) : null}
        </div>
      </div>

      <div className="picker-track-head">
        <span className="picker-label">时间</span>
        <div className="picker-mode-toggle" role="group" aria-label="时间模式">
          <button
            type="button"
            aria-pressed={mode === "range"}
            onClick={() => {
              setMode("range");
              if (!value.endsAt)
                onChange({ endsAt: toClock(Math.min(start + 60, TRACK1)) });
            }}
          >
            时间段
          </button>
          <button
            type="button"
            aria-pressed={mode === "startOnly"}
            onClick={() => {
              setMode("startOnly");
              onChange({ endsAt: null });
            }}
          >
            仅开始
          </button>
        </div>
      </div>

      <TimeRangeTrack start={start} end={end} onChange={onChange} />
      {end != null ? (
        <p className="picker-duration">{`时长 ${durationLabel(end - start)}`}</p>
      ) : (
        <p className="picker-duration">仅开始时间，无结束</p>
      )}
    </div>
  );
}
Object.defineProperty(VariantC, "name", { value: "C — 时间轴滑轨" });

/* ---------- Variant D: 月历弹层 + 滑轨 (B 的日期 + C 的时段滑轨) ---------- */

export function VariantD({ value, onChange }: VariantProps) {
  const start = value.startsAt ? toMinutes(value.startsAt) : 540;
  const end = value.endsAt ? toMinutes(value.endsAt) : null;
  return (
    <div className="picker-variant">
      <span className="picker-label">日期</span>
      <DateButtonField value={value.date} onPick={(date) => onChange({ date })} />
      <span className="picker-label">时间</span>
      <TimeRangeTrack start={start} end={end} onChange={onChange} />
      {end != null ? (
        <p className="picker-duration">{`时长 ${durationLabel(end - start)}`}</p>
      ) : (
        <p className="picker-duration">仅开始时间，无结束</p>
      )}
    </div>
  );
}
Object.defineProperty(VariantD, "name", { value: "D — 月历弹层 + 滑轨" });
