import { getLocalDateKey } from "@/lib/time";
import { DEFAULT_SETTINGS, getModeDurationMs, useTimerStore } from "@/stores/timerStore";
import { useTodoStore } from "@/stores/todoStore";
import type { PomodoroSession, TimerSettings, TodoItem } from "@/types/pomodoro";

export const BACKUP_VERSION = 1;

export interface PomodoroBackup {
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  todos: TodoItem[];
  activeTodoId: string | null;
  settings: TimerSettings;
  sessions: PomodoroSession[];
  completedFocusInCycle: number;
}

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function isTodo(value: unknown): value is TodoItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<TodoItem>;
  return typeof item.id === "string" && typeof item.title === "string";
}

function isSession(value: unknown): value is PomodoroSession {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<PomodoroSession>;
  return (
    typeof item.id === "string" &&
    typeof item.endedAt === "string" &&
    typeof item.durationMinutes === "number"
  );
}

export function exportBackup() {
  const todos = useTodoStore.getState();
  const timer = useTimerStore.getState();
  const backup: PomodoroBackup = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    todos: todos.todos,
    activeTodoId: todos.activeTodoId,
    settings: timer.settings,
    sessions: timer.sessions,
    completedFocusInCycle: timer.completedFocusInCycle,
  };
  downloadText(
    `pomodoro-backup-${getLocalDateKey()}.json`,
    JSON.stringify(backup, null, 2),
    "application/json",
  );
}

export function parseBackup(raw: string): PomodoroBackup {
  const data = JSON.parse(raw) as Partial<PomodoroBackup>;
  if (data.version !== BACKUP_VERSION) {
    throw new Error("无法识别的备份版本");
  }
  if (!Array.isArray(data.todos) || !data.todos.every(isTodo)) {
    throw new Error("待办数据无效");
  }
  if (!Array.isArray(data.sessions) || !data.sessions.every(isSession)) {
    throw new Error("专注记录无效");
  }
  if (!data.settings || typeof data.settings !== "object") {
    throw new Error("计时设置无效");
  }
  return {
    version: BACKUP_VERSION,
    exportedAt: typeof data.exportedAt === "string" ? data.exportedAt : new Date().toISOString(),
    todos: data.todos,
    activeTodoId: typeof data.activeTodoId === "string" ? data.activeTodoId : null,
    settings: { ...DEFAULT_SETTINGS, ...data.settings },
    sessions: data.sessions,
    completedFocusInCycle:
      typeof data.completedFocusInCycle === "number" ? data.completedFocusInCycle : 0,
  };
}

export function applyBackup(backup: PomodoroBackup) {
  const activeExists = backup.todos.some((item) => item.id === backup.activeTodoId);
  useTodoStore.setState({
    todos: backup.todos,
    activeTodoId: activeExists ? backup.activeTodoId : null,
  });
  useTimerStore.setState({
    settings: backup.settings,
    sessions: backup.sessions,
    completedFocusInCycle: backup.completedFocusInCycle,
    mode: "focus",
    status: "idle",
    endsAt: null,
    remainingMs: getModeDurationMs("focus", backup.settings),
    startedAt: null,
  });
}

function csvCell(value: string | number | null | undefined): string {
  const text = value == null ? "" : String(value);
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function exportSessionsCsv() {
  const sessions = useTimerStore.getState().sessions;
  const header = ["id", "todoTitle", "tag", "startedAt", "endedAt", "durationMinutes"];
  const rows = sessions.map((item) =>
    [
      item.id,
      item.todoTitle,
      item.tag ?? "",
      item.startedAt,
      item.endedAt,
      item.durationMinutes,
    ]
      .map(csvCell)
      .join(","),
  );
  const csv = [header.join(","), ...rows].join("\n");
  downloadText(
    `pomodoro-sessions-${getLocalDateKey()}.csv`,
    `\uFEFF${csv}`,
    "text/csv;charset=utf-8",
  );
}
