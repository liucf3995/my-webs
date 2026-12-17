export type TimerMode = "focus" | "shortBreak" | "longBreak";
export type TimerStatus = "idle" | "running" | "paused";
export type TodoPriority = "low" | "medium" | "high";

export interface TodoItem {
  id: string;
  title: string;
  completed: boolean;
  priority: TodoPriority;
  tag?: string;
  estimatedPomodoros: number;
  completedPomodoros: number;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface PomodoroSession {
  id: string;
  todoId: string | null;
  todoTitle: string;
  tag?: string;
  startedAt: string; // ISO UTC
  endedAt: string;   // ISO UTC
  durationMinutes: number;
}

export interface TimerSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartBreak: boolean;
  autoStartFocus: boolean;
  soundVolume: number; // 0 ~ 1
}
