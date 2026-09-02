import { useEffect, useState } from "react";
import type { ActiveTimer, TimerMode } from "@schedule-workbench/core";
import type { ScheduleAdapter, WorkspaceState } from "../actions";

/**
 * Focus-timer state/handlers, extracted from workspace.tsx (006.4a — pure
 * code motion; state, effects, and handler logic are unchanged).
 */
export function useFocusTimer({
  activeTimer,
  adapter,
  loadState,
  showNotice,
}: {
  /** `state?.activeTimer` — undefined until the first load lands. */
  activeTimer: ActiveTimer | null | undefined;
  adapter: ScheduleAdapter;
  loadState: () => Promise<WorkspaceState>;
  showNotice: (message: string) => void;
}) {
  // 005.4: one shared 1s wall-clock tick while a session is active. The timer
  // bar, the inspector progress line, and the week-agenda live line all derive
  // their figures from startedAt + this `now`, so a single interval serves
  // every ticking surface (figures never accumulate interval drift).
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!activeTimer) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeTimer]);

  // Focus-timer ops (005.3): session writes are time facts — no undo entry.
  // The API owns single-timer transfer and actualMinutes credit; the UI just
  // refetches state (loadState re-reads activeTimer and the credited items).
  async function handleStartTimer(itemId: string, mode: TimerMode) {
    const result = await adapter.startTimer(itemId, mode);
    if (!result.ok) {
      showNotice(result.error);
      return;
    }
    await loadState();
  }

  async function handlePauseTimer() {
    const result = await adapter.pauseTimer();
    if (result.ok) await loadState();
  }

  async function handleResumeTimer() {
    const result = await adapter.resumeTimer();
    if (result.ok) await loadState();
  }

  async function handleStopTimer() {
    const result = await adapter.stopTimer();
    if (result.ok) await loadState();
  }

  return { now, handleStartTimer, handlePauseTimer, handleResumeTimer, handleStopTimer };
}
