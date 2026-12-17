import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PomodoroSession, TimerMode, TimerSettings, TimerStatus } from "@/types/pomodoro";

export const DEFAULT_SETTINGS: TimerSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartBreak: false,
  autoStartFocus: false,
  soundVolume: 0.7,
};

export function getModeDurationMs(mode: TimerMode, settings: TimerSettings): number {
  if (mode === "focus") return settings.focusMinutes * 60_000;
  if (mode === "shortBreak") return settings.shortBreakMinutes * 60_000;
  return settings.longBreakMinutes * 60_000;
}

interface CompleteContext {
  todoId: string | null;
  todoTitle: string;
  tag?: string;
}

interface TimerState {
  mode: TimerMode;
  status: TimerStatus;
  endsAt: number | null;
  remainingMs: number;
  startedAt: string | null;
  completedFocusInCycle: number;
  settings: TimerSettings;
  sessions: PomodoroSession[];

  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  switchMode: (mode: TimerMode) => void;
  skip: () => void;
  completeCurrentCycle: (ctx: CompleteContext) => { finishedMode: TimerMode };
  updateSettings: (patch: Partial<TimerSettings>) => void;
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      mode: "focus",
      status: "idle",
      endsAt: null,
      remainingMs: getModeDurationMs("focus", DEFAULT_SETTINGS),
      startedAt: null,
      completedFocusInCycle: 0,
      settings: DEFAULT_SETTINGS,
      sessions: [],

      start: () => {
        const { mode, settings } = get();
        const durationMs = getModeDurationMs(mode, settings);
        const now = Date.now();
        set({
          status: "running",
          endsAt: now + durationMs,
          remainingMs: durationMs,
          startedAt: new Date(now).toISOString(),
        });
      },

      pause: () => {
        const { status, endsAt } = get();
        if (status !== "running" || !endsAt) return;
        const remainingMs = Math.max(0, endsAt - Date.now());
        set({
          status: "paused",
          endsAt: null,
          remainingMs,
        });
      },

      resume: () => {
        const { status, remainingMs } = get();
        if (status !== "paused") return;
        const now = Date.now();
        set({
          status: "running",
          endsAt: now + remainingMs,
        });
      },

      reset: () => {
        const { mode, settings } = get();
        set({
          status: "idle",
          endsAt: null,
          remainingMs: getModeDurationMs(mode, settings),
          startedAt: null,
        });
      },

      switchMode: (mode) => {
        const { settings } = get();
        set({
          mode,
          status: "idle",
          endsAt: null,
          remainingMs: getModeDurationMs(mode, settings),
          startedAt: null,
        });
      },

      skip: () => {
        const { mode, completedFocusInCycle, settings } = get();
        const nextMode: TimerMode =
          mode === "focus"
            ? (completedFocusInCycle + 1) % settings.longBreakInterval === 0
              ? "longBreak"
              : "shortBreak"
            : "focus";
        set({
          mode: nextMode,
          status: "idle",
          endsAt: null,
          remainingMs: getModeDurationMs(nextMode, settings),
          startedAt: null,
        });
      },

      completeCurrentCycle: (ctx) => {
        const { mode, completedFocusInCycle, settings, sessions, startedAt } = get();
        const now = Date.now();
        const endedAt = new Date(now).toISOString();

        if (mode === "focus") {
          const nextCount = completedFocusInCycle + 1;
          const isLongBreak = nextCount % settings.longBreakInterval === 0;
          const nextMode: TimerMode = isLongBreak ? "longBreak" : "shortBreak";
          const nextDurationMs = getModeDurationMs(nextMode, settings);

          const newSession: PomodoroSession = {
            id: crypto.randomUUID(),
            todoId: ctx.todoId,
            todoTitle: ctx.todoTitle,
            tag: ctx.tag,
            startedAt: startedAt ?? new Date(now - settings.focusMinutes * 60_000).toISOString(),
            endedAt,
            durationMinutes: settings.focusMinutes,
          };

          const shouldAutoStart = settings.autoStartBreak;
          set({
            mode: nextMode,
            status: shouldAutoStart ? "running" : "idle",
            endsAt: shouldAutoStart ? now + nextDurationMs : null,
            remainingMs: nextDurationMs,
            startedAt: shouldAutoStart ? endedAt : null,
            completedFocusInCycle: nextCount,
            sessions: [...sessions, newSession],
          });
          return { finishedMode: "focus" };
        }

        // 休息结束 -> 回到专注
        const nextDurationMs = getModeDurationMs("focus", settings);
        const shouldAutoStart = settings.autoStartFocus;
        set({
          mode: "focus",
          status: shouldAutoStart ? "running" : "idle",
          endsAt: shouldAutoStart ? now + nextDurationMs : null,
          remainingMs: nextDurationMs,
          startedAt: shouldAutoStart ? endedAt : null,
        });
        return { finishedMode: mode };
      },

      updateSettings: (patch) => {
        const { settings, mode, status } = get();
        const nextSettings: TimerSettings = {
          ...settings,
          ...patch,
          focusMinutes: Math.max(1, patch.focusMinutes ?? settings.focusMinutes),
          shortBreakMinutes: Math.max(1, patch.shortBreakMinutes ?? settings.shortBreakMinutes),
          longBreakMinutes: Math.max(1, patch.longBreakMinutes ?? settings.longBreakMinutes),
          longBreakInterval: Math.max(1, patch.longBreakInterval ?? settings.longBreakInterval),
          soundVolume: Math.min(1, Math.max(0, patch.soundVolume ?? settings.soundVolume)),
        };
        set({
          settings: nextSettings,
          // 空闲时修改时长，立刻同步显示
          remainingMs: status === "idle" ? getModeDurationMs(mode, nextSettings) : get().remainingMs,
        });
      },
    }),
    { name: "pomodoro-timer" },
  ),
);
