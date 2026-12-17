## 二、V1：核心产品闭环 + PWA（7 步）

### V1 第 1 步：初始化项目与基础工具链 ✅

要做的事：
1. 在 `demos/mini-webs` 下用 `pnpm create vite pomodoro-todo --template react-ts` 创建项目。
2. 锁定 React 18，安装 `zustand`、`lucide-react`、`@dnd-kit/core`、`@dnd-kit/sortable`、`@dnd-kit/utilities`。
3. 配好 Tailwind CSS v4、路径别名 `@/*`（TS7 不写 `baseUrl`、`vite.config.ts` 用 `import.meta.dirname`）和 shadcn/ui（`base-nova`，先加 `button`、`input`、`card`、`badge`）。
4. 搭好响应式双栏主布局（宽屏左计时器 + 右待办，窄屏上下单栏）与深色模式切换。

完成标准：`pnpm exec tsc --noEmit` 和 `pnpm dev` 通过，宽窄屏布局和深色模式切换正常。

#### 1. 创建项目并安装依赖

在 `demos/mini-webs` 下执行：

```bash
pnpm create vite pomodoro-todo --template react-ts
cd pomodoro-todo
pnpm add react@^18.3.1 react-dom@^18.3.1 zustand lucide-react @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
pnpm add -D @types/react@^18.3.12 @types/react-dom@^18.3.1 tailwindcss @tailwindcss/vite @types/node
```

第二行把页面会 `import` 的库装进 `dependencies`，并锁定 React 18。第三行是构建和类型检查用的开发依赖：Tailwind v4 与它的 Vite 插件、React 18 的类型（避免和 React 19 的类型声明对不上）、以及 `vite.config.ts` 里 `path` 和 `import.meta.dirname` 需要的 Node 类型。

#### 2. Tailwind v4 与路径别名

`src/index.css` 先换成这一行。后面执行 `shadcn init` 时它会在这个文件上继续追加，不要再整文件覆盖回去。

```css
@import "tailwindcss";
```

`tsconfig.json` 只加 `paths`，不要写 `baseUrl`：

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ],
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

`tsconfig.app.json` 的 `compilerOptions` 里同样加上：

```json
"paths": {
  "@/*": ["./src/*"]
}
```

`vite.config.ts`：

```ts
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
```

可以删掉脚手架自带的 `src/App.css`。

#### 3. shadcn/ui

```bash
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button input card badge
```

`init` 时组件库选 **Base UI**。如果下一步问样式，选 **Nova**；基础色选 **Neutral**。其余项回车用默认值。

#### 4. 深色模式

`src/stores/themeStore.ts`。shadcn 生成的 `index.css` 把深色变量写在 `.dark` 上，所以类名要加在 `<html>` 上。

```ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: "light",
      toggleTheme: () => {
        const theme = get().theme === "dark" ? "light" : "dark";
        applyTheme(theme);
        set({ theme });
      },
    }),
    {
      name: "pomodoro-theme",
      onRehydrateStorage: () => (state) => {
        if (state) applyTheme(state.theme);
      },
    },
  ),
);
```

#### 5. 双栏布局

`src/App.tsx`。宽屏左侧计时器、右侧待办；窄屏上下各占一行。这一步先放占位内容。

```tsx
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useThemeStore } from "@/stores/themeStore";

export default function App() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <h1 className="font-semibold">番茄钟</h1>
          <Button variant="outline" size="sm" onClick={toggleTheme}>
            {theme === "dark" ? "浅色" : "深色"}
          </Button>
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card>
          <CardHeader>
            <CardTitle>计时器</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            下一步接入倒计时。
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>待办</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            下一步接入任务列表。
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
```

`src/main.tsx` 保持脚手架的写法，确认它引入了 `./index.css` 并渲染 `<App />`。

#### 6. 验证

```bash
pnpm exec tsc --noEmit
pnpm dev
```

把浏览器拉宽，计时器在左、待办在右。拉窄后变成上下两块。点「深色」，背景和文字一起变暗；刷新后主题仍在。

---

### V1 第 2 步：定义类型与 Zustand Store（待办 + 计时器状态机） ✅

要做的事：
1. 在 `src/types/pomodoro.ts` 定义 `TodoItem`、`PomodoroSession`、`TimerSettings`、`TimerMode`、`TimerStatus`。
2. 在 `src/stores/todoStore.ts` 实现待办增删改、勾选完成、选中「当前专注待办」、拖拽排序 `reorderTodos`、以及 `incrementPomodoro(todoId)`，用 `persist` 持久化。
3. 在 `src/stores/timerStore.ts` 实现基于 `endsAt` 的状态机：`start`、`pause`、`resume`、`reset`、`skip`、`switchMode`、`completeCurrentCycle`、`updateSettings`，以及 `sessions` 持久化。

完成标准：通过 `tsc --noEmit`，状态机核心方法逻辑清晰且支持刷新恢复。


#### 1. `src/types/pomodoro.ts`

```ts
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
```

#### 2. `src/stores/todoStore.ts`

```ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TodoItem, TodoPriority } from "@/types/pomodoro";

interface AddTodoInput {
  title: string;
  priority?: TodoPriority;
  tag?: string;
  estimatedPomodoros?: number;
}

interface UpdateTodoInput {
  title?: string;
  priority?: TodoPriority;
  tag?: string;
  estimatedPomodoros?: number;
}

interface TodoState {
  todos: TodoItem[];
  activeTodoId: string | null;
  addTodo: (input: AddTodoInput) => void;
  updateTodo: (id: string, patch: UpdateTodoInput) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  setActiveTodo: (id: string | null) => void;
  reorderTodos: (activeId: string, overId: string) => void;
  incrementPomodoro: (todoId: string) => void;
}

export const useTodoStore = create<TodoState>()(
  persist(
    (set) => ({
      todos: [],
      activeTodoId: null,

      addTodo: (input) =>
        set((state) => {
          const title = input.title.trim();
          if (!title) return state;
          const now = new Date().toISOString();
          const next: TodoItem = {
            id: crypto.randomUUID(),
            title,
            completed: false,
            priority: input.priority ?? "medium",
            tag: input.tag?.trim() || undefined,
            estimatedPomodoros: Math.max(1, input.estimatedPomodoros ?? 1),
            completedPomodoros: 0,
            order: state.todos.length,
            createdAt: now,
            updatedAt: now,
          };
          const todos = [...state.todos, next];
          return {
            todos,
            activeTodoId: state.activeTodoId ?? next.id,
          };
        }),

      updateTodo: (id, patch) =>
        set((state) => ({
          todos: state.todos.map((item) =>
            item.id === id
              ? {
                  ...item,
                  ...patch,
                  title: patch.title !== undefined ? patch.title.trim() || item.title : item.title,
                  tag: patch.tag !== undefined ? patch.tag.trim() || undefined : item.tag,
                  estimatedPomodoros:
                    patch.estimatedPomodoros !== undefined
                      ? Math.max(1, patch.estimatedPomodoros)
                      : item.estimatedPomodoros,
                  updatedAt: new Date().toISOString(),
                }
              : item,
          ),
        })),

      toggleTodo: (id) =>
        set((state) => {
          const now = new Date().toISOString();
          const todos = state.todos.map((item) =>
            item.id === id ? { ...item, completed: !item.completed, updatedAt: now } : item,
          );
          const toggled = todos.find((item) => item.id === id);
          const nextActive =
            state.activeTodoId === id && toggled?.completed
              ? (todos.find((item) => !item.completed)?.id ?? null)
              : state.activeTodoId;
          return { todos, activeTodoId: nextActive };
        }),

      deleteTodo: (id) =>
        set((state) => {
          const todos = state.todos
            .filter((item) => item.id !== id)
            .map((item, index) => ({ ...item, order: index }));
          const activeTodoId =
            state.activeTodoId === id
              ? (todos.find((item) => !item.completed)?.id ?? null)
              : state.activeTodoId;
          return { todos, activeTodoId };
        }),

      setActiveTodo: (id) => set({ activeTodoId: id }),

      reorderTodos: (activeId, overId) =>
        set((state) => {
          const oldIndex = state.todos.findIndex((item) => item.id === activeId);
          const newIndex = state.todos.findIndex((item) => item.id === overId);
          if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return state;

          const next = [...state.todos];
          const [moved] = next.splice(oldIndex, 1);
          next.splice(newIndex, 0, moved);
          return {
            todos: next.map((item, index) => ({ ...item, order: index })),
          };
        }),

      incrementPomodoro: (todoId) =>
        set((state) => ({
          todos: state.todos.map((item) =>
            item.id === todoId
              ? {
                  ...item,
                  completedPomodoros: item.completedPomodoros + 1,
                  updatedAt: new Date().toISOString(),
                }
              : item,
          ),
        })),
    }),
    { name: "pomodoro-todos" },
  ),
);
```

#### 3. `src/stores/timerStore.ts`

```ts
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
```

#### 4. 验证

```bash
pnpm exec tsc --noEmit
```

无类型报错即可进入 V1 第 3 步。

---

### V1 第 3 步：番茄钟界面、环形进度条与精准倒计时 ✅

要做的事：
1. 写 `src/lib/time.ts`：格式化 `mm:ss`、获取设备本地日期 `YYYY-MM-DD`。
2. 写 `src/components/TimerCard.tsx`：
   - 顶部三模式切换（专注 / 短休息 / 长休息）
   - SVG 环形进度条 + 大号倒计时数字
   - 显示当前绑定的待办标题
   - 开始 / 暂停 / 继续 / 重置 / 跳过按钮
3. 用 `setInterval(..., 250)` 驱动 UI 刷新，剩余时间始终按 `endsAt - Date.now()` 计算；到 `0` 时调用 `completeCurrentCycle`。
4. 同步更新 `document.title`（如 `24:35 · 专注中`），并绑定快捷键 `Space`（在输入框聚焦时不触发）。

完成标准：开始计时后刷新页面或切走标签页 1 分钟再切回，剩余时间精准无漂移；标签页标题实时显示倒计时。


#### 1. `src/lib/time.ts`

```ts
export function formatMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
```

#### 2. `src/components/TimerCard.tsx`

```tsx
import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatMs } from "@/lib/time";
import { getModeDurationMs, useTimerStore } from "@/stores/timerStore";
import { useTodoStore } from "@/stores/todoStore";
import type { TimerMode } from "@/types/pomodoro";

const MODES: { value: TimerMode; label: string }[] = [
  { value: "focus", label: "专注" },
  { value: "shortBreak", label: "短休息" },
  { value: "longBreak", label: "长休息" },
];

const MODE_TITLE_MAP: Record<TimerMode, string> = {
  focus: "专注中",
  shortBreak: "短休息",
  longBreak: "长休息",
};

const RING_SIZE = 240;
const STROKE_WIDTH = 10;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function TimerCard() {
  const mode = useTimerStore((state) => state.mode);
  const status = useTimerStore((state) => state.status);
  const endsAt = useTimerStore((state) => state.endsAt);
  const remainingMs = useTimerStore((state) => state.remainingMs);
  const settings = useTimerStore((state) => state.settings);
  const start = useTimerStore((state) => state.start);
  const pause = useTimerStore((state) => state.pause);
  const resume = useTimerStore((state) => state.resume);
  const reset = useTimerStore((state) => state.reset);
  const skip = useTimerStore((state) => state.skip);
  const switchMode = useTimerStore((state) => state.switchMode);
  const completeCurrentCycle = useTimerStore((state) => state.completeCurrentCycle);

  const todos = useTodoStore((state) => state.todos);
  const activeTodoId = useTodoStore((state) => state.activeTodoId);
  const incrementPomodoro = useTodoStore((state) => state.incrementPomodoro);
  const activeTodo = todos.find((item) => item.id === activeTodoId) ?? null;

  const [now, setNow] = useState(() => Date.now());

  // 250ms 刷新一次 UI，并检查是否到点
  useEffect(() => {
    if (status !== "running" || !endsAt) return;

    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= endsAt) {
        const { finishedMode } = completeCurrentCycle({
          todoId: activeTodo?.id ?? null,
          todoTitle: activeTodo?.title ?? "自由专注",
          tag: activeTodo?.tag,
        });
        if (finishedMode === "focus" && activeTodo) {
          incrementPomodoro(activeTodo.id);
        }
      }
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [status, endsAt, activeTodo, completeCurrentCycle, incrementPomodoro]);

  const totalMs = getModeDurationMs(mode, settings);
  const displayMs =
    status === "running" && endsAt ? Math.max(0, endsAt - now) : remainingMs;
  const formatted = formatMs(displayMs);
  const progress = totalMs > 0 ? Math.min(1, Math.max(0, 1 - displayMs / totalMs)) : 0;
  const dashOffset = CIRCUMFERENCE * (1 - progress);

  // 同步浏览器标签页标题
  useEffect(() => {
    if (status === "running") {
      document.title = `${formatted} · ${MODE_TITLE_MAP[mode]}`;
    } else if (status === "paused") {
      document.title = `${formatted} · 已暂停`;
    } else {
      document.title = "番茄钟";
    }
    return () => {
      document.title = "番茄钟";
    };
  }, [status, mode, formatted]);

  // 空格快捷键：开始 / 暂停 / 继续
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space") return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      if (status === "idle") start();
      else if (status === "running") pause();
      else resume();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [status, start, pause, resume]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-center gap-2 pb-2">
        {MODES.map((item) => (
          <Button
            key={item.value}
            variant={mode === item.value ? "default" : "ghost"}
            size="sm"
            onClick={() => switchMode(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </CardHeader>

      <CardContent className="flex flex-col items-center gap-6 pt-4">
        <div className="relative flex items-center justify-center">
          <svg
            width={RING_SIZE}
            height={RING_SIZE}
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE_WIDTH}
              className="text-muted"
            />
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              className="text-primary transition-[stroke-dashoffset] duration-200"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-5xl font-semibold tracking-tight tabular-nums">
              {formatted}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              {MODE_TITLE_MAP[mode]}
            </span>
          </div>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          当前任务：
          <span className="font-medium text-foreground">
            {activeTodo ? activeTodo.title : "未选择（自由专注）"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={reset} aria-label="重置">
            <RotateCcw className="h-4 w-4" />
          </Button>

          {status === "running" ? (
            <Button size="lg" className="min-w-28" onClick={pause}>
              <Pause className="mr-2 h-4 w-4" />
              暂停
            </Button>
          ) : (
            <Button
              size="lg"
              className="min-w-28"
              onClick={status === "paused" ? resume : start}
            >
              <Play className="mr-2 h-4 w-4" />
              {status === "paused" ? "继续" : "开始"}
            </Button>
          )}

          <Button variant="outline" size="icon" onClick={skip} aria-label="跳过">
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          按 <kbd className="rounded border px-1.5 py-0.5 font-mono">Space</kbd> 快速开始 / 暂停
        </p>
      </CardContent>
    </Card>
  );
}
```

#### 3. 更新 `src/App.tsx`

把左侧占位卡片替换为 `<TimerCard />`：

```tsx
import { useEffect } from "react";
import { TimerCard } from "@/components/TimerCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useThemeStore } from "@/stores/themeStore";

export default function App() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <h1 className="font-semibold">番茄钟</h1>
          <Button variant="outline" size="sm" onClick={toggleTheme}>
            {theme === "dark" ? "浅色" : "深色"}
          </Button>
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <TimerCard />
        <Card>
          <CardHeader>
            <CardTitle>待办</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            下一步接入任务列表。
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
```

#### 4. 验证

```bash
pnpm exec tsc --noEmit
pnpm dev
```

检查：开始计时后刷新页面，倒计时自动续上；标签页标题实时显示 `mm:ss · 专注中`；按 `Space` 可切换开始/暂停。

### V1 第 4 步：待办列表、预估番茄数、预计完成时刻与拖拽排序 ✅

要做的事：
1. 写 `src/components/TodoPanel.tsx` 和 `src/components/TodoRow.tsx`：
   - 新增待办表单（标题、预估番茄数、优先级、可选标签）
   - 展示 `已完成 / 预估`（如 `1/4`），点击待办卡片设为当前专注任务
   - 支持编辑、勾选完成、删除、按「全部 / 未完成 / 已完成」筛选
2. 接入 `@dnd-kit` 实现未完成待办的拖拽排序。
3. 在待办列表底部计算并展示：**剩余总番茄数**与**预计完成时刻**（根据当前时间和未完成任务的剩余预估番茄数 + 休息时间推算）。

完成标准：新增带预估数的待办、拖拽排序、刷新后顺序和数据保留；选中待办完成一轮专注后，该待办番茄数自动 `+1`。

#### 1. `src/components/TodoRow.tsx`

```tsx
import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Check, GripVertical, Pencil, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { TodoItem, TodoPriority } from "@/types/pomodoro";

const PRIORITY_LABEL: Record<TodoPriority, string> = {
  low: "低",
  medium: "中",
  high: "高",
};

interface TodoRowProps {
  todo: TodoItem;
  isActive: boolean;
  draggable: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onDelete: () => void;
  onUpdate: (patch: {
    title?: string;
    estimatedPomodoros?: number;
    priority?: TodoPriority;
    tag?: string;
  }) => void;
}

export function TodoRow({
  todo,
  isActive,
  draggable,
  onSelect,
  onToggle,
  onDelete,
  onUpdate,
}: TodoRowProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const [estimated, setEstimated] = useState(String(todo.estimatedPomodoros));
  const [priority, setPriority] = useState<TodoPriority>(todo.priority);
  const [tag, setTag] = useState(todo.tag ?? "");

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: todo.id, disabled: !draggable });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) return;
    onUpdate({
      title: nextTitle,
      estimatedPomodoros: Math.max(1, Number(estimated) || 1),
      priority,
      tag: tag.trim() || undefined,
    });
    setEditing(false);
  };

  if (editing) {
    return (
      <form
        ref={setNodeRef}
        style={style}
        onSubmit={handleSave}
        className="space-y-2 rounded-lg border bg-card p-3"
      >
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="任务标题"
          autoFocus
        />
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="number"
            min={1}
            max={20}
            value={estimated}
            onChange={(e) => setEstimated(e.target.value)}
            className="w-20"
            aria-label="预估番茄数"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TodoPriority)}
            className="h-9 rounded-md border bg-background px-2 text-sm"
            aria-label="优先级"
          >
            <option value="low">低优先级</option>
            <option value="medium">中优先级</option>
            <option value="high">高优先级</option>
          </select>
          <Input
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="标签（可选）"
            className="min-w-24 flex-1"
          />
        </div>
        <div className="flex justify-end gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setEditing(false)}
          >
            <X className="mr-1 h-3.5 w-3.5" />
            取消
          </Button>
          <Button type="submit" size="sm">
            保存
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={cn(
        "group flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 transition-colors",
        isActive
          ? "border-primary bg-primary/5"
          : "border-border hover:bg-muted/50",
        isDragging && "opacity-50",
      )}
    >
      {draggable && (
        <button
          type="button"
          className="mt-0.5 cursor-grab touch-none text-muted-foreground hover:text-foreground active:cursor-grabbing"
          onClick={(e) => e.stopPropagation()}
          aria-label="拖拽排序"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>
      )}

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        aria-label={todo.completed ? "标为未完成" : "标为已完成"}
        className={cn(
          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors",
          todo.completed
            ? "border-primary bg-primary text-primary-foreground"
            : "border-muted-foreground/50 hover:border-primary",
        )}
      >
        {todo.completed && <Check className="h-3 w-3" />}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm font-medium",
            todo.completed && "text-muted-foreground line-through",
          )}
        >
          {todo.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span className="tabular-nums">
            {todo.completedPomodoros}/{todo.estimatedPomodoros} 番茄
          </span>
          <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
            {PRIORITY_LABEL[todo.priority]}
          </Badge>
          {todo.tag && (
            <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
              #{todo.tag}
            </Badge>
          )}
        </div>
      </div>

      <div
        className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100"
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => {
            setTitle(todo.title);
            setEstimated(String(todo.estimatedPomodoros));
            setPriority(todo.priority);
            setTag(todo.tag ?? "");
            setEditing(true);
          }}
          aria-label="编辑待办"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive hover:text-destructive"
          onClick={onDelete}
          aria-label="删除待办"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
```

#### 2. `src/components/TodoPanel.tsx`

```tsx
import { useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { TodoRow } from "@/components/TodoRow";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTimerStore } from "@/stores/timerStore";
import { useTodoStore } from "@/stores/todoStore";
import type { TodoPriority } from "@/types/pomodoro";

type FilterType = "all" | "active" | "completed";

const FILTERS: { value: FilterType; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "active", label: "未完成" },
  { value: "completed", label: "已完成" },
];

export function TodoPanel() {
  const todos = useTodoStore((state) => state.todos);
  const activeTodoId = useTodoStore((state) => state.activeTodoId);
  const addTodo = useTodoStore((state) => state.addTodo);
  const updateTodo = useTodoStore((state) => state.updateTodo);
  const toggleTodo = useTodoStore((state) => state.toggleTodo);
  const deleteTodo = useTodoStore((state) => state.deleteTodo);
  const setActiveTodo = useTodoStore((state) => state.setActiveTodo);
  const reorderTodos = useTodoStore((state) => state.reorderTodos);

  const settings = useTimerStore((state) => state.settings);
  const completedFocusInCycle = useTimerStore((state) => state.completedFocusInCycle);

  const [title, setTitle] = useState("");
  const [estimated, setEstimated] = useState("1");
  const [priority, setPriority] = useState<TodoPriority>("medium");
  const [tag, setTag] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const filteredTodos = useMemo(() => {
    if (filter === "active") return todos.filter((item) => !item.completed);
    if (filter === "completed") return todos.filter((item) => item.completed);
    return todos;
  }, [todos, filter]);

  // 推算剩余总番茄数与预计完成时刻
  const { remainingPomodoros, finishTimeLabel } = useMemo(() => {
    const remaining = todos
      .filter((item) => !item.completed)
      .reduce(
        (sum, item) => sum + Math.max(0, item.estimatedPomodoros - item.completedPomodoros),
        0,
      );

    if (remaining === 0) {
      return { remainingPomodoros: 0, finishTimeLabel: null };
    }

    let totalMinutes = remaining * settings.focusMinutes;
    for (let i = 1; i < remaining; i += 1) {
      const cycleIndex = completedFocusInCycle + i;
      totalMinutes +=
        cycleIndex % settings.longBreakInterval === 0
          ? settings.longBreakMinutes
          : settings.shortBreakMinutes;
    }

    const finishDate = new Date(Date.now() + totalMinutes * 60_000);
    const label = `${String(finishDate.getHours()).padStart(2, "0")}:${String(
      finishDate.getMinutes(),
    ).padStart(2, "0")}`;

    return { remainingPomodoros: remaining, finishTimeLabel: label };
  }, [todos, settings, completedFocusInCycle]);

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    addTodo({
      title,
      estimatedPomodoros: Math.max(1, Number(estimated) || 1),
      priority,
      tag: tag.trim() || undefined,
    });
    setTitle("");
    setEstimated("1");
    setTag("");
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderTodos(String(active.id), String(over.id));
    }
  };

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">待办清单</CardTitle>
          <div className="flex gap-1">
            {FILTERS.map((item) => (
              <Button
                key={item.value}
                variant={filter === item.value ? "secondary" : "ghost"}
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <form onSubmit={handleAdd} className="space-y-2">
          <div className="flex gap-2">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="添加新待办..."
            />
            <Button type="submit" size="icon" aria-label="添加待办">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              max={20}
              value={estimated}
              onChange={(e) => setEstimated(e.target.value)}
              className="h-8 w-20 text-xs"
              aria-label="预估番茄数"
              title="预估番茄数"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TodoPriority)}
              className="h-8 rounded-md border bg-background px-2 text-xs"
              aria-label="优先级"
            >
              <option value="low">低优先级</option>
              <option value="medium">中优先级</option>
              <option value="high">高优先级</option>
            </select>
            <Input
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="标签"
              className="h-8 flex-1 text-xs"
            />
          </div>
        </form>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={filteredTodos.map((item) => item.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {filteredTodos.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  暂无待办，先添加一个任务开始专注吧。
                </p>
              ) : (
                filteredTodos.map((todo) => (
                  <TodoRow
                    key={todo.id}
                    todo={todo}
                    isActive={todo.id === activeTodoId}
                    draggable={!todo.completed && filter !== "completed"}
                    onSelect={() => setActiveTodo(todo.id)}
                    onToggle={() => toggleTodo(todo.id)}
                    onDelete={() => deleteTodo(todo.id)}
                    onUpdate={(patch) => updateTodo(todo.id, patch)}
                  />
                ))
              )}
            </div>
          </SortableContext>
        </DndContext>

        <div className="mt-auto flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
          <span>
            剩余 <strong className="text-foreground">{remainingPomodoros}</strong> 个番茄
          </span>
          <span>
            预计完成{" "}
            <strong className="tabular-nums text-foreground">
              {finishTimeLabel ?? "--:--"}
            </strong>
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
```

#### 3. 更新 `src/App.tsx`

把右侧占位卡片替换为 `<TodoPanel />`：

```tsx
import { useEffect } from "react";
import { TimerCard } from "@/components/TimerCard";
import { TodoPanel } from "@/components/TodoPanel";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/themeStore";

export default function App() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <h1 className="font-semibold">番茄钟</h1>
          <Button variant="outline" size="sm" onClick={toggleTheme}>
            {theme === "dark" ? "浅色" : "深色"}
          </Button>
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <TimerCard />
        <TodoPanel />
      </main>
    </div>
  );
}
```

#### 4. 验证

```bash
pnpm exec tsc --noEmit
```

打开 `http://localhost:5173/` 检查：新增待办、点击切换当前专注任务、拖拽排序、刷新保留、底部剩余番茄数与预计完成时刻显示正常。

### V1 第 5 步：自定义设置、Web Audio 提示音与系统通知 ✅

要做的事：
1. 写 `src/lib/sound.ts`：使用浏览器原生 Web Audio API 合成清脆提示音（支持音量控制，无需外部音频文件），并在用户点击「开始」时解锁 `AudioContext`。
2. 写 `src/lib/notify.ts`：封装 `Notification.requestPermission()` 与到点通知发送（支持点击通知切回窗口）。
3. 写 `src/components/SettingsDialog.tsx`：修改专注/短休/长休时长、长休间隔、自动开始休息/下一轮开关、提示音量、开启通知权限按钮。
4. 在 `TodaySummary.tsx` 展示今日完成番茄数、今日专注分钟数与本轮进度（如 `第 2/4 轮`）。

完成标准：将专注时长临时改为 1 分钟（或加测试模式），倒计时归零时正常响铃、弹出系统通知、按设置自动进入休息并记录今日统计。


#### 1. `src/lib/sound.ts`

```ts
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  return audioCtx;
}

export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume();
  }
}

export function playBell(volume = 0.7): void {
  if (volume <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    void ctx.resume();
  }

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // C5 -> E5 -> G5

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.14;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume * 0.35), start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.46);
  });
}
```

#### 2. `src/lib/notify.ts`

```ts
export type NotifyPermission = NotificationPermission | "unsupported";

export function getNotificationPermission(): NotifyPermission {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotifyPermission> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.requestPermission();
}

export function sendTimerNotification(title: string, body: string): void {
  if (getNotificationPermission() !== "granted") return;
  const notification = new Notification(title, { body });
  notification.onclick = () => {
    window.focus();
    notification.close();
  };
}
```

#### 3. `src/components/SettingsDialog.tsx`

```tsx
import { useEffect, useState } from "react";
import { Bell, Settings, Volume2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getNotificationPermission,
  requestNotificationPermission,
  type NotifyPermission,
} from "@/lib/notify";
import { playBell, unlockAudio } from "@/lib/sound";
import { useTimerStore } from "@/stores/timerStore";

export function SettingsDialog() {
  const settings = useTimerStore((state) => state.settings);
  const updateSettings = useTimerStore((state) => state.updateSettings);

  const [open, setOpen] = useState(false);
  const [permission, setPermission] = useState<NotifyPermission>(() =>
    getNotificationPermission(),
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleRequestNotify = async () => {
    const next = await requestNotificationPermission();
    setPermission(next);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="打开设置"
      >
        <Settings className="mr-1.5 h-4 w-4" />
        设置
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border bg-background p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">计时器设置</h2>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setOpen(false)}
                aria-label="关闭设置"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="text-xs text-muted-foreground">专注（分钟）</span>
                  <Input
                    type="number"
                    min={1}
                    max={120}
                    value={settings.focusMinutes}
                    onChange={(e) =>
                      updateSettings({ focusMinutes: Number(e.target.value) || 1 })
                    }
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-muted-foreground">短休（分钟）</span>
                  <Input
                    type="number"
                    min={1}
                    max={60}
                    value={settings.shortBreakMinutes}
                    onChange={(e) =>
                      updateSettings({ shortBreakMinutes: Number(e.target.value) || 1 })
                    }
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-muted-foreground">长休（分钟）</span>
                  <Input
                    type="number"
                    min={1}
                    max={60}
                    value={settings.longBreakMinutes}
                    onChange={(e) =>
                      updateSettings({ longBreakMinutes: Number(e.target.value) || 1 })
                    }
                  />
                </label>
              </div>

              <label className="flex items-center justify-between gap-4">
                <span>长休息间隔（每 N 轮专注）</span>
                <Input
                  type="number"
                  min={2}
                  max={10}
                  value={settings.longBreakInterval}
                  onChange={(e) =>
                    updateSettings({ longBreakInterval: Number(e.target.value) || 4 })
                  }
                  className="w-20"
                />
              </label>

              <label className="flex items-center justify-between">
                <span>专注结束后自动开始休息</span>
                <input
                  type="checkbox"
                  checked={settings.autoStartBreak}
                  onChange={(e) => updateSettings({ autoStartBreak: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
              </label>

              <label className="flex items-center justify-between">
                <span>休息结束后自动开始专注</span>
                <input
                  type="checkbox"
                  checked={settings.autoStartFocus}
                  onChange={(e) => updateSettings({ autoStartFocus: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
              </label>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Volume2 className="h-4 w-4 text-muted-foreground" />
                    提示音量（{Math.round(settings.soundVolume * 100)}%）
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => {
                      unlockAudio();
                      playBell(settings.soundVolume);
                    }}
                  >
                    试听
                  </Button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.soundVolume}
                  onChange={(e) =>
                    updateSettings({ soundVolume: Number(e.target.value) })
                  }
                  className="w-full accent-primary"
                />
              </div>

              <div className="flex items-center justify-between border-t pt-3">
                <span className="flex items-center gap-1.5">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  系统桌面通知
                </span>
                {permission === "granted" ? (
                  <span className="text-xs text-muted-foreground">已开启</span>
                ) : permission === "unsupported" ? (
                  <span className="text-xs text-muted-foreground">浏览器不支持</span>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRequestNotify}
                  >
                    {permission === "denied" ? "已被拒绝" : "开启通知"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
```

#### 4. `src/components/TodaySummary.tsx`

```tsx
import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { getLocalDateKey } from "@/lib/time";
import { useTimerStore } from "@/stores/timerStore";

export function TodaySummary() {
  const sessions = useTimerStore((state) => state.sessions);
  const completedFocusInCycle = useTimerStore((state) => state.completedFocusInCycle);
  const longBreakInterval = useTimerStore((state) => state.settings.longBreakInterval);

  const { todayCount, todayMinutes } = useMemo(() => {
    const todayKey = getLocalDateKey();
    const todaySessions = sessions.filter(
      (item) => getLocalDateKey(new Date(item.endedAt)) === todayKey,
    );
    return {
      todayCount: todaySessions.length,
      todayMinutes: todaySessions.reduce((sum, item) => sum + item.durationMinutes, 0),
    };
  }, [sessions]);

  const currentRound = (completedFocusInCycle % longBreakInterval) + 1;

  return (
    <Card>
      <CardContent className="grid grid-cols-3 divide-x py-4 text-center">
        <div>
          <div className="text-2xl font-semibold tabular-nums">{todayCount}</div>
          <div className="text-xs text-muted-foreground">今日番茄</div>
        </div>
        <div>
          <div className="text-2xl font-semibold tabular-nums">{todayMinutes}</div>
          <div className="text-xs text-muted-foreground">专注分钟</div>
        </div>
        <div>
          <div className="text-2xl font-semibold tabular-nums">
            {currentRound}/{longBreakInterval}
          </div>
          <div className="text-xs text-muted-foreground">本轮进度</div>
        </div>
      </CardContent>
    </Card>
  );
}
```

#### 5. 在 `src/components/TimerCard.tsx` 接入提示音与通知

在 `src/components/TimerCard.tsx` 顶部新增导入：

```ts
import { sendTimerNotification } from "@/lib/notify";
import { playBell, unlockAudio } from "@/lib/sound";
```

在到点回调中触发响铃和系统通知：

```ts
      if (current >= endsAt) {
        const { finishedMode } = completeCurrentCycle({
          todoId: activeTodo?.id ?? null,
          todoTitle: activeTodo?.title ?? "自由专注",
          tag: activeTodo?.tag,
        });
        playBell(settings.soundVolume);
        if (finishedMode === "focus") {
          if (activeTodo) incrementPomodoro(activeTodo.id);
          sendTimerNotification("专注完成", `已完成「${activeTodo?.title ?? "自由专注"}」，休息一下吧。`);
        } else {
          sendTimerNotification("休息结束", "准备好开始下一轮专注了吗？");
        }
      }
```

在「开始 / 继续」按钮点击事件与 `Space` 快捷键调用 `start()` / `resume()` 前调用 `unlockAudio()`（把 `settings.soundVolume` 也加到 `tick` 的 `useEffect` 依赖数组里）。

#### 6. 更新 `src/App.tsx`

在顶栏加入 `<SettingsDialog />`，左侧栏把 `<TimerCard />` 和 `<TodaySummary />` 纵向排列：

```tsx
import { useEffect } from "react";
import { SettingsDialog } from "@/components/SettingsDialog";
import { TimerCard } from "@/components/TimerCard";
import { TodaySummary } from "@/components/TodaySummary";
import { TodoPanel } from "@/components/TodoPanel";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/themeStore";

export default function App() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <h1 className="font-semibold">番茄钟</h1>
          <div className="flex items-center gap-2">
            <SettingsDialog />
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              {theme === "dark" ? "浅色" : "深色"}
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <TimerCard />
          <TodaySummary />
        </div>
        <TodoPanel />
      </main>
    </div>
  );
}
```

#### 7. 验证

```bash
pnpm exec tsc --noEmit
```

在设置弹窗里把「专注时长」临时改为 `1` 分钟、点「试听」和「开启通知」，跑完一轮检查响铃、系统通知和「今日番茄 / 专注分钟」是否自动更新。

---

### V1 第 6 步：PWA 离线支持与移动端适配 ✅

要做的事：
1. 安装 `vite-plugin-pwa`，准备 `public/pwa-192x192.png`、`public/pwa-512x512.png`。
2. 在 `vite.config.ts` 配置 `VitePWA`（`registerType: "autoUpdate"`、`display: "standalone"`、预缓存静态资源）。
3. 检查手机窄屏下的按钮大小、触摸区域与滚动体验（支持在手机和鸿蒙浏览器「添加到主屏幕」）。

完成标准：`pnpm build && pnpm preview` 下 Service Worker 注册成功，勾选 Offline 刷新后番茄钟与待办全部正常可用。


#### 1. 安装 `vite-plugin-pwa`

```bash
pnpm add -D vite-plugin-pwa
```

#### 2. 准备 PWA 图标（`public/pwa-192x192.png`、`public/pwa-512x512.png`）

可以放两张自定义 PNG 到 `public/` 目录，或者先用下面命令生成两张番茄红纯色占位图标（零依赖，后续随时替换）：

```bash
node -e '
const fs = require("fs"), zlib = require("zlib");
function makePng(size, r, g, b) {
  const crcTable = new Uint32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    return c >>> 0;
  });
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const t = Buffer.from(type);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
    return Buffer.concat([len, t, data, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2;
  const row = Buffer.alloc(1 + size * 3);
  for (let x = 0; x < size; x++) { row[1 + x * 3] = r; row[2 + x * 3] = g; row[3 + x * 3] = b; }
  const raw = Buffer.concat(Array.from({ length: size }, () => row));
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
fs.mkdirSync("public", { recursive: true });
fs.writeFileSync("public/pwa-192x192.png", makePng(192, 225, 29, 72));
fs.writeFileSync("public/pwa-512x512.png", makePng(512, 225, 29, 72));
'
```

#### 3. 更新 `vite.config.ts`

```ts
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["pwa-192x192.png", "pwa-512x512.png"],
      manifest: {
        name: "番茄钟 · 专注与待办",
        short_name: "番茄钟",
        description: "离线可用的番茄钟与待办管理应用",
        theme_color: "#e11d48",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
```

#### 4. 更新 `index.html`

在 `<head>` 中补充 PWA 元信息与中文标题：

```html
<meta name="theme-color" content="#e11d48" />
<link rel="apple-touch-icon" href="/pwa-192x192.png" />
<title>番茄钟 · 专注与待办</title>
```

#### 5. 移动端触摸小优化（`src/components/TodoRow.tsx`）

手机端没有 `hover`，把 `TodoRow.tsx` 里编辑/删除按钮容器的 class 从：

```tsx
className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100"
```

改为：

```tsx
className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
```

#### 6. 构建并验证离线可用

```bash
pnpm build && pnpm preview
```

打开预览地址 → DevTools → **Application** → **Service Workers**，确认已激活并勾选 **Offline**，刷新页面验证番茄钟与待办列表全部正常工作。


---

## 三、V2：专注氛围与数据复盘（4 步）

### V2 第 1 步：内置白噪音（Web Audio 合成）✅
- 扩展 `src/lib/sound.ts`，支持棕色噪音、粉红噪音、雨声/风声滤波效果。
- 写 `AmbientSoundBar.tsx`：选择音效、独立音量调节、支持「仅在专注时自动播放，休息/暂停自动静音」。

#### 1. 扩展 `src/lib/sound.ts`（在文件末尾追加白噪音合成）

在 `src/lib/sound.ts` 末尾追加：

```ts
export type AmbientSoundType = "off" | "brown" | "pink" | "rain" | "wind";

let ambientSource: AudioBufferSourceNode | null = null;
let ambientGain: GainNode | null = null;
let ambientLfo: OscillatorNode | null = null;
let currentAmbientType: AmbientSoundType = "off";

function createNoiseBuffer(ctx: AudioContext, kind: "white" | "pink" | "brown"): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * 3; // 3 秒循环缓冲
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  if (kind === "white") {
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  if (kind === "brown") {
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 3.2;
    }
    return buffer;
  }

  // pink noise (Paul Kellet 近似)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  return buffer;
}

export function stopAmbient(): void {
  try {
    ambientSource?.stop();
  } catch {
    // 已停止时忽略
  }
  try {
    ambientLfo?.stop();
  } catch {
    // 已停止时忽略
  }
  ambientSource?.disconnect();
  ambientLfo?.disconnect();
  ambientGain?.disconnect();
  ambientSource = null;
  ambientLfo = null;
  ambientGain = null;
  currentAmbientType = "off";
}

export function setAmbientVolume(volume: number): void {
  if (!ambientGain || !audioCtx) return;
  const clamped = Math.min(1, Math.max(0, volume));
  ambientGain.gain.setTargetAtTime(clamped * 0.25, audioCtx.currentTime, 0.08);
}

export function startAmbient(type: AmbientSoundType, volume: number): void {
  if (type === "off") {
    stopAmbient();
    return;
  }
  if (currentAmbientType === type && ambientSource) {
    setAmbientVolume(volume);
    return;
  }

  stopAmbient();
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    void ctx.resume();
  }

  const source = ctx.createBufferSource();
  source.loop = true;

  const gain = ctx.createGain();
  const clamped = Math.min(1, Math.max(0, volume));
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.setTargetAtTime(clamped * 0.25, ctx.currentTime, 0.15);

  if (type === "brown") {
    source.buffer = createNoiseBuffer(ctx, "brown");
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    source.connect(filter);
    filter.connect(gain);
  } else if (type === "pink") {
    source.buffer = createNoiseBuffer(ctx, "pink");
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1800;
    source.connect(filter);
    filter.connect(gain);
  } else if (type === "rain") {
    source.buffer = createNoiseBuffer(ctx, "white");
    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 700;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 4200;
    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(gain);
  } else {
    // wind：带通滤波 + 低频 LFO 缓慢扫频
    source.buffer = createNoiseBuffer(ctx, "pink");
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 450;
    bandpass.Q.value = 2.5;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.18;
    lfoGain.gain.value = 220;
    lfo.connect(lfoGain);
    lfoGain.connect(bandpass.frequency);
    lfo.start();
    ambientLfo = lfo;

    source.connect(bandpass);
    bandpass.connect(gain);
  }

  gain.connect(ctx.destination);
  source.start();

  ambientSource = source;
  ambientGain = gain;
  currentAmbientType = type;
}
```

#### 2. `src/components/AmbientSoundBar.tsx`

```tsx
import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  setAmbientVolume,
  startAmbient,
  stopAmbient,
  unlockAudio,
  type AmbientSoundType,
} from "@/lib/sound";
import { useTimerStore } from "@/stores/timerStore";

const SOUND_OPTIONS: { value: AmbientSoundType; label: string }[] = [
  { value: "off", label: "关闭" },
  { value: "brown", label: "棕色噪音" },
  { value: "pink", label: "粉红噪音" },
  { value: "rain", label: "雨声" },
  { value: "wind", label: "风声" },
];

const STORAGE_KEY = "pomodoro-ambient";

interface SavedAmbient {
  type: AmbientSoundType;
  volume: number;
  onlyDuringFocus: boolean;
}

function loadSaved(): SavedAmbient {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as SavedAmbient;
  } catch {
    // 忽略损坏数据
  }
  return { type: "off", volume: 0.5, onlyDuringFocus: true };
}

export function AmbientSoundBar() {
  const mode = useTimerStore((state) => state.mode);
  const status = useTimerStore((state) => state.status);

  const [saved, setSaved] = useState<SavedAmbient>(() => loadSaved());
  const { type, volume, onlyDuringFocus } = saved;

  const update = (patch: Partial<SavedAmbient>) => {
    setSaved((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const shouldPlay =
    type !== "off" && (!onlyDuringFocus || (mode === "focus" && status === "running"));

  useEffect(() => {
    if (shouldPlay) {
      startAmbient(type, volume);
    } else {
      stopAmbient();
    }
  }, [shouldPlay, type]);

  useEffect(() => {
    if (shouldPlay) {
      setAmbientVolume(volume);
    }
  }, [shouldPlay, volume]);

  useEffect(() => {
    return () => stopAmbient();
  }, []);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-1.5 text-sm font-medium">
            {shouldPlay ? (
              <Volume2 className="h-4 w-4 text-primary" />
            ) : (
              <VolumeX className="h-4 w-4 text-muted-foreground" />
            )}
            专注白噪音
          </CardTitle>
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={onlyDuringFocus}
              onChange={(e) => update({ onlyDuringFocus: e.target.checked })}
              className="h-3.5 w-3.5 accent-primary"
            />
            仅专注时播放
          </label>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {SOUND_OPTIONS.map((item) => (
            <Button
              key={item.value}
              type="button"
              variant={type === item.value ? "default" : "outline"}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => {
                unlockAudio();
                update({ type: item.value });
              }}
            >
              {item.label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>音量</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => update({ volume: Number(e.target.value) })}
            className="flex-1 accent-primary"
            aria-label="白噪音音量"
          />
          <span className="w-8 text-right tabular-nums">
            {Math.round(volume * 100)}%
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
```

#### 3. 在 `src/App.tsx` 中挂载 `<AmbientSoundBar />`

在 `src/App.tsx` 导入 `AmbientSoundBar`，放到左侧栏 `<TodaySummary />` 下方：

```tsx
        <div className="space-y-6">
          <TimerCard />
          <TodaySummary />
          <AmbientSoundBar />
        </div>
```

#### 4. 验证

```bash
pnpm exec tsc --noEmit
```

打开页面选择「雨声」或「棕色噪音」，勾选「仅专注时播放」：点击「开始」自动响起，点击「暂停」或切到「短休息」自动静音。


---

### V2 第 2 步：专注极简全屏模式 ✅
- 计时器卡片加「全屏专注」按钮（Fullscreen API 或极简遮罩视图），隐藏待办与导航，只保留倒计时、当前任务名和白噪音开关，`Esc` 退出。

#### 1. 在 `src/components/TimerCard.tsx` 增加全屏切换按钮

在顶部图标导入中加上 `Maximize2, Minimize2`：

```tsx
import { Maximize2, Minimize2, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
```

给 `TimerCard` 增加可选 props：

```tsx
interface TimerCardProps {
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export function TimerCard({ isFullscreen = false, onToggleFullscreen }: TimerCardProps) {
```

把 `<CardHeader>` 改为支持右上角全屏按钮：

```tsx
      <CardHeader className="relative flex flex-row items-center justify-center gap-2 pb-2">
        {MODES.map((item) => (
          <Button
            key={item.value}
            variant={mode === item.value ? "default" : "ghost"}
            size="sm"
            onClick={() => switchMode(item.value)}
          >
            {item.label}
          </Button>
        ))}
        {onToggleFullscreen && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 h-8 w-8"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? "退出全屏专注" : "全屏专注"}
            title={isFullscreen ? "退出全屏专注 (Esc)" : "全屏专注"}
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
        )}
      </CardHeader>
```

#### 2. 更新 `src/App.tsx` 支持极简全屏遮罩 + Fullscreen API

```tsx
import { useCallback, useEffect, useState } from "react";
import { AmbientSoundBar } from "@/components/AmbientSoundBar";
import { SettingsDialog } from "@/components/SettingsDialog";
import { TimerCard } from "@/components/TimerCard";
import { TodaySummary } from "@/components/TodaySummary";
import { TodoPanel } from "@/components/TodoPanel";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/themeStore";

export default function App() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const enterFullscreen = useCallback(() => {
    setIsFullscreen(true);
    void document.documentElement.requestFullscreen?.().catch(() => {});
  }, []);

  const exitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) exitFullscreen();
    else enterFullscreen();
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") exitFullscreen();
    };
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, [isFullscreen, exitFullscreen]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {!isFullscreen && (
        <header className="border-b">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
            <h1 className="font-semibold">番茄钟</h1>
            <div className="flex items-center gap-2">
              <SettingsDialog />
              <Button variant="outline" size="sm" onClick={toggleTheme}>
                {theme === "dark" ? "浅色" : "深色"}
              </Button>
            </div>
          </div>
        </header>
      )}

      {isFullscreen ? (
        <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-4 py-8">
          <TimerCard isFullscreen onToggleFullscreen={toggleFullscreen} />
          <AmbientSoundBar />
        </main>
      ) : (
        <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-6">
            <TimerCard onToggleFullscreen={toggleFullscreen} />
            <TodaySummary />
            <AmbientSoundBar />
          </div>
          <TodoPanel />
        </main>
      )}
    </div>
  );
}
```

#### 3. 验证

```bash
pnpm exec tsc --noEmit
```

点击计时器右上角全屏图标：进入极简专注视图（隐藏顶栏与待办，保留计时器与白噪音），按 `Esc` 或再次点击图标退出。

---

### V2 第 3 步：Recharts 复盘统计面板 ✅
- 安装 `recharts`，新建 `StatsPanel.tsx`（顶栏可切换「专注 / 统计」视图）：
  - 今日 / 最近 7 天 / 最近 30 天专注时长柱状图
  - 按标签/任务分布的专注占比图
  - 最近 12 周每日专注热力图 + 连续专注天数

#### 1. 安装 `recharts`

```bash
pnpm add recharts
```

#### 2. `src/components/StatsPanel.tsx`

```tsx
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getLocalDateKey } from "@/lib/time";
import { useTimerStore } from "@/stores/timerStore";

type RangeKey = "today" | "7d" | "30d";

const RANGES: { value: RangeKey; label: string; days: number }[] = [
  { value: "today", label: "今日", days: 1 },
  { value: "7d", label: "最近 7 天", days: 7 },
  { value: "30d", label: "最近 30 天", days: 30 },
];

const PIE_COLORS = ["#e11d48", "#f97316", "#eab308", "#22c55e", "#0ea5e9", "#8b5cf6", "#64748b"];
const HEAT_LEVELS = [
  "bg-muted",
  "bg-rose-200 dark:bg-rose-950",
  "bg-rose-300 dark:bg-rose-800",
  "bg-rose-500",
  "bg-rose-700",
];

function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function calcStreak(activeDays: Set<string>): number {
  let cursor = startOfDay(new Date());
  if (!activeDays.has(getLocalDateKey(cursor))) {
    cursor = addDays(cursor, -1);
  }
  let streak = 0;
  while (activeDays.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function StatsPanel() {
  const sessions = useTimerStore((state) => state.sessions);
  const [range, setRange] = useState<RangeKey>("7d");

  const stats = useMemo(() => {
    const today = startOfDay(new Date());
    const days = RANGES.find((item) => item.value === range)?.days ?? 7;
    const rangeStart = addDays(today, -(days - 1));

    const inRange = sessions.filter((item) => {
      const ended = new Date(item.endedAt);
      return ended >= rangeStart && ended < addDays(today, 1);
    });

    const byDay = new Map<string, number>();
    const byHour = new Array(24).fill(0) as number[];
    const byGroup = new Map<string, number>();

    for (const item of inRange) {
      const ended = new Date(item.endedAt);
      const dayKey = getLocalDateKey(ended);
      byDay.set(dayKey, (byDay.get(dayKey) ?? 0) + item.durationMinutes);
      byHour[ended.getHours()] += item.durationMinutes;
      const group = item.tag?.trim() || item.todoTitle || "自由专注";
      byGroup.set(group, (byGroup.get(group) ?? 0) + item.durationMinutes);
    }

    const barData =
      range === "today"
        ? byHour.map((minutes, hour) => ({
            label: `${String(hour).padStart(2, "0")}`,
            minutes,
          }))
        : Array.from({ length: days }, (_, index) => {
            const date = addDays(rangeStart, index);
            return {
              label: `${date.getMonth() + 1}/${date.getDate()}`,
              minutes: byDay.get(getLocalDateKey(date)) ?? 0,
            };
          });

    const sortedGroups = [...byGroup.entries()].sort((a, b) => b[1] - a[1]);
    const top = sortedGroups.slice(0, 6);
    const restMinutes = sortedGroups.slice(6).reduce((sum, [, minutes]) => sum + minutes, 0);
    const pieData = top.map(([name, minutes]) => ({ name, minutes }));
    if (restMinutes > 0) pieData.push({ name: "其他", minutes: restMinutes });

    const activeDays = new Set(
      sessions.map((item) => getLocalDateKey(new Date(item.endedAt))),
    );
    const weekdayOffset = (today.getDay() + 6) % 7;
    const heatmapStart = addDays(today, -weekdayOffset - 77);
    const heatmap = Array.from({ length: 84 }, (_, index) => {
      const date = addDays(heatmapStart, index);
      const key = getLocalDateKey(date);
      return {
        key,
        minutes: sessions
          .filter((item) => getLocalDateKey(new Date(item.endedAt)) === key)
          .reduce((sum, item) => sum + item.durationMinutes, 0),
        label: `${date.getMonth() + 1}/${date.getDate()}`,
        future: date > today,
      };
    });
    const maxHeat = Math.max(1, ...heatmap.map((item) => item.minutes));

    return {
      totalMinutes: inRange.reduce((sum, item) => sum + item.durationMinutes, 0),
      totalSessions: inRange.length,
      barData,
      pieData,
      heatmap,
      maxHeat,
      streak: calcStreak(activeDays),
    };
  }, [sessions, range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1">
          {RANGES.map((item) => (
            <Button
              key={item.value}
              size="sm"
              variant={range === item.value ? "default" : "outline"}
              onClick={() => setRange(item.value)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <span>
            专注 <strong className="text-foreground">{stats.totalMinutes}</strong> 分钟
          </span>
          <span>
            <strong className="text-foreground">{stats.totalSessions}</strong> 个番茄
          </span>
          <span>
            连续 <strong className="text-foreground">{stats.streak}</strong> 天
          </span>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {range === "today" ? "今日各小时专注时长" : "每日专注时长"}
          </CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.barData}>
              <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={range === "30d" ? 4 : 0} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={32} />
              <Tooltip formatter={(value) => [`${value} 分钟`, "专注"]} />
              <Bar dataKey="minutes" fill="#e11d48" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">标签 / 任务占比</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {stats.pieData.length === 0 ? (
              <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                这个时间段还没有专注记录。
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.pieData} dataKey="minutes" nameKey="name" innerRadius={48} outerRadius={80}>
                    {stats.pieData.map((item, index) => (
                      <Cell key={item.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [`${value} 分钟`, name]} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">最近 12 周</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[10px] text-muted-foreground">
              {["一", "二", "三", "四", "五", "六", "日"].map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {stats.heatmap.map((day) => {
                const level = day.future || day.minutes === 0
                  ? 0
                  : Math.min(4, Math.ceil((day.minutes / stats.maxHeat) * 4));
                return (
                  <div
                    key={day.key}
                    title={`${day.label} · ${day.minutes} 分钟`}
                    className={`aspect-square rounded-sm ${day.future ? "bg-transparent" : HEAT_LEVELS[level]}`}
                  />
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
```

热力图按周一到周日排成 12 行。上面这段是 7 列、12 周共 84 格，第一格对齐到 12 周前的那个周一。

#### 3. 更新 `src/App.tsx`：顶栏切换「专注 / 统计」

在现有 state 旁增加视图状态，并按视图切换主体。全屏专注时仍只显示计时器和白噪音。

```tsx
const [view, setView] = useState<"focus" | "stats">("focus");
```

顶栏标题右侧增加两个按钮（放在设置按钮前面）：

```tsx
<div className="flex items-center gap-1">
  <Button
    variant={view === "focus" ? "secondary" : "ghost"}
    size="sm"
    onClick={() => setView("focus")}
  >
    专注
  </Button>
  <Button
    variant={view === "stats" ? "secondary" : "ghost"}
    size="sm"
    onClick={() => setView("stats")}
  >
    统计
  </Button>
</div>
```

非全屏的 `<main>` 改成：

```tsx
<main className="mx-auto max-w-5xl px-4 py-6">
  {view === "stats" ? (
    <StatsPanel />
  ) : (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        <TimerCard onToggleFullscreen={toggleFullscreen} />
        <TodaySummary />
        <AmbientSoundBar />
      </div>
      <TodoPanel />
    </div>
  )}
</main>
```

记得在文件顶部导入 `StatsPanel`。

#### 4. 验证

```bash
pnpm exec tsc --noEmit
```

先完成至少一轮专注（可把专注时长临时改成 1 分钟），再点顶栏「统计」。柱状图、占比图、热力图和连续天数都应能看到数据；没有记录时占比图显示空状态。

---

### V2 第 4 步：本地数据导出与导入备份 ✅
- 支持一键导出全部待办、设置与历史记录为 JSON（可重新导入恢复），以及导出专注日志为 CSV 表格。

#### 1. `src/lib/backup.ts`

```ts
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
```

导入会覆盖当前待办、设置和历史记录，并把计时器重置为待机。正在进行的一轮不会被备份文件里的 `endsAt` 续上。CSV 开头加了 BOM，用 Excel 打开中文不会乱码。

#### 2. `src/components/DataBackupCard.tsx`

```tsx
import { useRef, useState } from "react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { applyBackup, exportBackup, exportSessionsCsv, parseBackup } from "@/lib/backup";

export function DataBackupCard() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  const handleImport = async (file: File) => {
    try {
      const backup = parseBackup(await file.text());
      const confirmed = window.confirm(
        `将用 ${new Date(backup.exportedAt).toLocaleString()} 的备份覆盖当前待办、设置和专注记录。继续吗？`,
      );
      if (!confirmed) return;
      applyBackup(backup);
      setMessage(`已恢复 ${backup.todos.length} 条待办、${backup.sessions.length} 条专注记录。`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "导入失败");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">数据备份</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={exportBackup}>
            <Download className="mr-1.5 h-4 w-4" />
            导出 JSON
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
            <Upload className="mr-1.5 h-4 w-4" />
            导入 JSON
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={exportSessionsCsv}>
            <FileSpreadsheet className="mr-1.5 h-4 w-4" />
            导出 CSV
          </Button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void handleImport(file);
          }}
        />
        {message && <p className="text-xs text-muted-foreground">{message}</p>}
      </CardContent>
    </Card>
  );
}
```

#### 3. 挂到统计页

在 `src/components/StatsPanel.tsx` 最外层 `div` 的末尾加上：

```tsx
import { DataBackupCard } from "@/components/DataBackupCard";

// return 里，热力图那张卡片所在 grid 的后面：
<DataBackupCard />
```

#### 4. 验证

```bash
pnpm exec tsc --noEmit
```

打开「统计」，导出 JSON 后再改几条待办，然后导入刚才的文件，待办、时长设置和历史记录应恢复。再用 Excel 或文本编辑器打开 CSV，确认每一轮专注都有任务名、时间和时长。

---

### V3 第 1 步：Supabase 建表与登录 ✅
- 复用博客项目的 Supabase 经验，建 `todos`、`pomodoro_sessions`、`user_timer_state` 三张表并开启 RLS（仅本人可读写），接入 Auth 登录。



可以直接复用博客那个 Supabase 项目，表名不会和 `posts` 冲突。Authentication 里沿用原来的 Email 登录即可。

#### 1. 安装客户端

在 `demos/mini-webs/pomodoro-todo` 下执行：

```bash
pnpm add @supabase/supabase-js
```

#### 2. 环境变量

新建 `demos/mini-webs/pomodoro-todo/.env.local`（已被 `*.local` 忽略，不会进 git）：

```bash
VITE_SUPABASE_URL=https://你的项目.supabase.co
VITE_SUPABASE_ANON_KEY=你的 anon public key
```

这两项在 Supabase 控制台 **Project Settings → API** 里。改完后要重启 `pnpm dev`，否则 `import.meta.env` 读不到。

#### 3. 在 SQL Editor 执行建表

```sql
create table public.todos (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  tag text,
  estimated_pomodoros integer not null default 1,
  completed_pomodoros integer not null default 0,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.pomodoro_sessions (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  todo_id uuid,
  todo_title text not null default '',
  tag text,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  duration_minutes integer not null
);

create table public.user_timer_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  mode text not null default 'focus' check (mode in ('focus', 'shortBreak', 'longBreak')),
  status text not null default 'idle' check (status in ('idle', 'running', 'paused')),
  ends_at timestamptz,
  remaining_ms integer not null default 0,
  started_at timestamptz,
  completed_focus_in_cycle integer not null default 0,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.todos enable row level security;
alter table public.pomodoro_sessions enable row level security;
alter table public.user_timer_state enable row level security;

create policy "own todos" on public.todos
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "own sessions" on public.pomodoro_sessions
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "own timer state" on public.user_timer_state
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

控制台的 SQL Editor 使用管理员权限，会绕过 RLS，所以在那里能看到空表是正常的。真正的权限要等登录后在浏览器里查。

#### 4. `src/lib/supabase.ts`

和博客项目同一份：

```ts
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error("缺少 VITE_SUPABASE_URL 或 VITE_SUPABASE_ANON_KEY");
}

export const supabase = createClient(url, key);
```

#### 5. `src/hooks/useAuth.ts`

```ts
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setLoading(false);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return {
    session,
    user: session?.user ?? null,
    loading,
  };
}
```

#### 6. `src/components/AuthButton.tsx`

番茄钟没有 React Router，所以登录做成顶栏弹层，不单独做页面。

```tsx
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";

export function AuthButton() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <span className="hidden max-w-40 truncate text-xs text-muted-foreground sm:inline">
          {user.email}
        </span>
        <Button variant="outline" size="sm" onClick={() => void supabase.auth.signOut()}>
          退出
        </Button>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    if (mode === "sign-in") {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      setSubmitting(false);
      if (signInError) {
        setError(signInError.message);
        return;
      }
      setOpen(false);
      return;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
    setSubmitting(false);
    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    if (data.session) {
      setOpen(false);
      return;
    }
    setMessage("注册成功。请到邮箱确认后再登录。");
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        登录
      </Button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setOpen(false)}
        >
          <form
            onClick={(event) => event.stopPropagation()}
            onSubmit={handleSubmit}
            className="w-full max-w-sm space-y-3 rounded-xl border bg-background p-5 shadow-lg"
          >
            <h2 className="text-base font-semibold">{mode === "sign-in" ? "登录" : "注册"}</h2>
            <Input
              type="email"
              required
              placeholder="邮箱"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <Input
              type="password"
              required
              minLength={6}
              placeholder="密码，至少 6 位"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            {message && <p className="text-sm text-muted-foreground">{message}</p>}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                className="text-xs text-muted-foreground underline"
                onClick={() => {
                  setMode(mode === "sign-in" ? "sign-up" : "sign-in");
                  setError("");
                  setMessage("");
                }}
              >
                {mode === "sign-in" ? "没有账号？去注册" : "已有账号？去登录"}
              </button>
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting ? "提交中…" : mode === "sign-in" ? "登录" : "注册"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
```

#### 7. 挂到顶栏

在 `src/App.tsx` 里导入 `AuthButton`，放在 `<SettingsDialog />` 前面：

```tsx
<AuthButton />
<SettingsDialog />
```

#### 8. 验证

```bash
pnpm exec tsc --noEmit
```

重启 `pnpm dev` 后，顶栏出现「登录」。注册或登录成功后显示邮箱和「退出」，刷新页面后登录状态还在。控制台不应再报缺少环境变量。Supabase 控制台能看到三张空表。这一步还不会把待办和计时记录写进数据库，同步留到 V3 第 2 步。

---

### V3 第 2 步：Local-First 多端同步
- 保持本地 `localStorage` 优先响应，登录后将待办变更、新完成的番茄日志及正在运行的 `user_timer_state` 同步到 Supabase，实现电脑和手机看到同一轮剩余时间。

---

### 执行记录：命令与代码

界面仍然只读写 Zustand，所以未登录、断网时和现在一样。登录后 `src/lib/sync.ts` 在本地写入之后再推到 Supabase，并在登录、切回页面、收到实时变更时拉回来。倒计时继续用 `endsAt`，另一台设备用同一个结束时间计算剩余时间。

#### 1. 打开 Realtime

在 SQL Editor 再执行一次（表已经在 publication 里时会报 already member，忽略即可）：

```sql
alter publication supabase_realtime add table public.todos;
alter publication supabase_realtime add table public.pomodoro_sessions;
alter publication supabase_realtime add table public.user_timer_state;
```

```sql
grant select, insert, update, delete
  on public.todos, public.pomodoro_sessions, public.user_timer_state
  to authenticated;
```

#### 2. `src/lib/sync.ts`

```ts
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { getModeDurationMs, useTimerStore } from "@/stores/timerStore";
import { useTodoStore } from "@/stores/todoStore";
import type { PomodoroSession, TimerMode, TimerSettings, TimerStatus, TodoItem, TodoPriority } from "@/types/pomodoro";

const REV_KEY = "pomodoro-timer-revision";

let applyingRemote = false;
let pushTimer = 0;
let channel: RealtimeChannel | null = null;
let knownTodoIds = new Set<string>();
const pendingDeletes = new Set<string>();

function revision(): number {
  return Number(localStorage.getItem(REV_KEY) ?? 0);
}

function setRevision(value: number) {
  localStorage.setItem(REV_KEY, String(value));
}

function whenHydrated(): Promise<void> {
  const wait = (store: {
    persist: {
      hasHydrated: () => boolean;
      onFinishHydration: (fn: () => void) => () => void;
    };
  }) => {
    if (store.persist.hasHydrated()) return Promise.resolve();
    return new Promise<void>((resolve) => {
      const unsub = store.persist.onFinishHydration(() => {
        unsub();
        resolve();
      });
    });
  };
  return Promise.all([wait(useTodoStore), wait(useTimerStore)]).then(() => undefined);
}

function toTodoRow(todo: TodoItem, userId: string) {
  return {
    id: todo.id,
    user_id: userId,
    title: todo.title,
    completed: todo.completed,
    priority: todo.priority,
    tag: todo.tag ?? null,
    estimated_pomodoros: todo.estimatedPomodoros,
    completed_pomodoros: todo.completedPomodoros,
    sort_order: todo.order,
    created_at: todo.createdAt,
    updated_at: todo.updatedAt,
  };
}

function fromTodoRow(row: {
  id: string;
  title: string;
  completed: boolean;
  priority: string;
  tag: string | null;
  estimated_pomodoros: number;
  completed_pomodoros: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}): TodoItem {
  return {
    id: row.id,
    title: row.title,
    completed: row.completed,
    priority: row.priority as TodoPriority,
    tag: row.tag ?? undefined,
    estimatedPomodoros: row.estimated_pomodoros,
    completedPomodoros: row.completed_pomodoros,
    order: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toSessionRow(session: PomodoroSession, userId: string) {
  return {
    id: session.id,
    user_id: userId,
    todo_id: session.todoId,
    todo_title: session.todoTitle,
    tag: session.tag ?? null,
    started_at: session.startedAt,
    ended_at: session.endedAt,
    duration_minutes: session.durationMinutes,
  };
}

function fromSessionRow(row: {
  id: string;
  todo_id: string | null;
  todo_title: string;
  tag: string | null;
  started_at: string;
  ended_at: string;
  duration_minutes: number;
}): PomodoroSession {
  return {
    id: row.id,
    todoId: row.todo_id,
    todoTitle: row.todo_title,
    tag: row.tag ?? undefined,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    durationMinutes: row.duration_minutes,
  };
}

async function pull(userId: string) {
  const [todosRes, sessionsRes, timerRes] = await Promise.all([
    supabase.from("todos").select("*").eq("user_id", userId),
    supabase.from("pomodoro_sessions").select("*").eq("user_id", userId),
    supabase.from("user_timer_state").select("*").eq("user_id", userId).maybeSingle(),
  ]);
  if (todosRes.error) throw todosRes.error;
  if (sessionsRes.error) throw sessionsRes.error;
  if (timerRes.error) throw timerRes.error;

  const remoteTodos = (todosRes.data ?? []).map(fromTodoRow);
  const remoteIds = new Set(remoteTodos.map((item) => item.id));
  const localTodos = useTodoStore.getState().todos;
  const merged = new Map<string, TodoItem>();

  for (const item of localTodos) {
    const removedOnAnotherDevice = knownTodoIds.has(item.id) && !remoteIds.has(item.id);
    if (pendingDeletes.has(item.id) || removedOnAnotherDevice) continue;
    merged.set(item.id, item);
  }
  for (const item of remoteTodos) {
    if (pendingDeletes.has(item.id)) continue;
    const current = merged.get(item.id);
    if (!current || item.updatedAt > current.updatedAt) merged.set(item.id, item);
  }

  const sessions = new Map<string, PomodoroSession>();
  for (const item of useTimerStore.getState().sessions) sessions.set(item.id, item);
  for (const item of (sessionsRes.data ?? []).map(fromSessionRow)) sessions.set(item.id, item);

  const remoteTimer = timerRes.data;
  const remoteRevision = remoteTimer ? new Date(remoteTimer.updated_at).getTime() : 0;
  const shouldApplyTimer = remoteTimer && remoteRevision > revision();

  applyingRemote = true;
  useTodoStore.setState({
    todos: [...merged.values()].sort((a, b) => a.order - b.order),
  });
  knownTodoIds = new Set(merged.keys());

  if (shouldApplyTimer) {
    const settings = { ...useTimerStore.getState().settings, ...(remoteTimer.settings as TimerSettings) };
    const endsAt = remoteTimer.ends_at ? new Date(remoteTimer.ends_at).getTime() : null;
    const status = remoteTimer.status as TimerStatus;
    useTimerStore.setState({
      mode: remoteTimer.mode as TimerMode,
      status,
      endsAt,
      remainingMs:
        status === "running" && endsAt
          ? Math.max(0, endsAt - Date.now())
          : remoteTimer.remaining_ms,
      startedAt: remoteTimer.started_at,
      completedFocusInCycle: remoteTimer.completed_focus_in_cycle,
      settings,
      sessions: [...sessions.values()],
    });
    setRevision(remoteRevision);
  } else {
    useTimerStore.setState({ sessions: [...sessions.values()] });
  }
  applyingRemote = false;
}

async function push(userId: string) {
  if (applyingRemote) return;
  const { todos } = useTodoStore.getState();
  const timer = useTimerStore.getState();

  if (todos.length > 0) {
    const { error } = await supabase.from("todos").upsert(todos.map((item) => toTodoRow(item, userId)));
    if (error) throw error;
  }
  if (pendingDeletes.size > 0) {
    const { error } = await supabase.from("todos").delete().in("id", [...pendingDeletes]);
    if (error) throw error;
    pendingDeletes.clear();
  }

  if (timer.sessions.length > 0) {
    const { error } = await supabase
      .from("pomodoro_sessions")
      .upsert(timer.sessions.map((item) => toSessionRow(item, userId)));
    if (error) throw error;
  }

  const rev = revision() || Date.now();
  setRevision(rev);
  const { error } = await supabase.from("user_timer_state").upsert({
    user_id: userId,
    mode: timer.mode,
    status: timer.status,
    ends_at: timer.endsAt ? new Date(timer.endsAt).toISOString() : null,
    remaining_ms: timer.remainingMs,
    started_at: timer.startedAt,
    completed_focus_in_cycle: timer.completedFocusInCycle,
    settings: timer.settings,
    updated_at: new Date(rev).toISOString(),
  });
  if (error) throw error;
  knownTodoIds = new Set(todos.map((item) => item.id));
}

function schedulePush(userId: string) {
  window.clearTimeout(pushTimer);
  pushTimer = window.setTimeout(() => {
    void push(userId).catch((error) => console.error("同步失败", error));
  }, 400);
}

export function startSync(userId: string): () => void {
  let stopped = false;
  let unsubTodo = () => {};
  let unsubTimer = () => {};
  let previousIds = new Set(useTodoStore.getState().todos.map((item) => item.id));

  const onVisible = () => {
    if (document.visibilityState === "visible") {
      void pull(userId).catch((error) => console.error("拉取失败", error));
    }
  };

  void (async () => {
    await whenHydrated();
    if (stopped) return;
    await pull(userId);

    unsubTodo = useTodoStore.subscribe((state) => {
      if (applyingRemote) {
        previousIds = new Set(state.todos.map((item) => item.id));
        return;
      }
      const nextIds = new Set(state.todos.map((item) => item.id));
      for (const id of previousIds) {
        if (!nextIds.has(id)) pendingDeletes.add(id);
      }
      previousIds = nextIds;
      schedulePush(userId);
    });

    unsubTimer = useTimerStore.subscribe(() => {
      if (applyingRemote) return;
      setRevision(Date.now());
      schedulePush(userId);
    });

    channel = supabase
      .channel(`pomodoro-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "todos" }, () => {
        void pull(userId);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "pomodoro_sessions" }, () => {
        void pull(userId);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "user_timer_state" }, () => {
        void pull(userId);
      })
      .subscribe();

    document.addEventListener("visibilitychange", onVisible);
    schedulePush(userId);
  })().catch((error) => console.error("同步启动失败", error));

  return () => {
    stopped = true;
    window.clearTimeout(pushTimer);
    unsubTodo();
    unsubTimer();
    document.removeEventListener("visibilitychange", onVisible);
    if (channel) void supabase.removeChannel(channel);
    channel = null;
  };
}
```

`knownTodoIds` 用来区分「这台设备还没上传的新待办」和「另一台设备已经删掉的待办」。计时器用 `updated_at` 做最后写入生效：较新的那次开始、暂停或重置会覆盖另一台设备。

#### 3. 后台页面不要自己结算

两台设备如果同时到点，会各记一轮番茄。在 `src/components/TimerCard.tsx` 的到点判断里加上可见性检查：

```tsx
if (current >= endsAt) {
  if (document.visibilityState !== "visible") return;
  const { finishedMode } = completeCurrentCycle({
```

隐藏的页面只保留倒计时显示。切回来时先拉取远端；如果另一台设备已经进入休息，本地的 `endsAt` 会被换掉，不会再补记一次。

#### 4. 登录后启动同步

新建 `src/hooks/useSync.ts`：

```ts
import { useEffect } from "react";
import { startSync } from "@/lib/sync";

export function useSync(userId: string | undefined) {
  useEffect(() => {
    if (!userId) return;
    return startSync(userId);
  }, [userId]);
}
```

在 `src/App.tsx` 里调用。未登录时不要启动：

```tsx
import { useAuth } from "@/hooks/useAuth";
import { useSync } from "@/hooks/useSync";

const { user } = useAuth();
useSync(user?.id);
```

退出登录只停止同步，不清本地数据。

#### 5. 验证

```bash
pnpm exec tsc --noEmit
```

用同一个账号打开两个窗口（或手机和电脑）：

1. 一边新增、勾选、删除待办，另一边应出现同样的列表。
2. 一边点击开始，另一边剩余时间应和它一致；暂停、重置也会同步。
3. 把其中一个窗口切到后台，等这一轮在前台窗口结束。后台窗口切回来应直接进入下一阶段，而不是再记一个番茄。
4. 退出登录后，本地新增待办仍然可用，但不会再写入 Supabase。

---

### V3 第 3 步：接入 Electron 桌面端
- 引入 `electron` + `electron-builder`，主进程加载本地构建的 Vite 产物（开发时连 `http://localhost:5173`）。
- 补上桌面端专属能力：
  - **系统菜单栏 / 托盘实时倒计时**（通过 IPC 同步剩余时间）
  - **全局快捷键**（任意应用下按快捷键开始/暂停）
  - **窗口置顶**（迷你悬浮计时器模式）


因为 `package.json` 启用了 `"type": "module"`，Electron 主进程和预加载脚本统一用 `.cjs` 后缀，无需额外编译步骤。

#### 1. 安装依赖

```bash
pnpm add -D electron electron-builder concurrently wait-on
```

#### 2. `electron/main.cjs`

```js
const path = require("node:path");
const { app, BrowserWindow, Menu, Tray, globalShortcut, ipcMain, nativeImage } = require("electron");

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);
let mainWindow = null;
let tray = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1040,
    height: 720,
    minWidth: 340,
    minHeight: 460,
    title: "番茄钟",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    void mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    void mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function createTray() {
  const iconPath = path.join(
    __dirname,
    isDev ? "../public/pwa-192x192.png" : "../dist/pwa-192x192.png",
  );
  const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip("番茄钟");
  if (process.platform === "darwin") {
    tray.setTitle(" 番茄钟");
  }

  const menu = Menu.buildFromTemplate([
    {
      label: "显示窗口",
      click: () => {
        mainWindow?.show();
        mainWindow?.focus();
      },
    },
    {
      label: "开始 / 暂停 (⌘⇧Space)",
      click: () => mainWindow?.webContents.send("timer:toggle"),
    },
    { type: "separator" },
    { label: "退出", click: () => app.quit() },
  ]);
  tray.setContextMenu(menu);
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  // 全局快捷键：任意应用下开始/暂停
  globalShortcut.register("CommandOrControl+Shift+Space", () => {
    mainWindow?.webContents.send("timer:toggle");
  });

  // 渲染进程 -> 菜单栏 / 托盘实时倒计时
  ipcMain.on("timer:tick", (_event, payload) => {
    if (!tray) return;
    const text = payload.status === "running"
      ? ` ${payload.formatted}`
      : payload.status === "paused"
        ? ` ⏸ ${payload.formatted}`
        : " 番茄钟";
    tray.setToolTip(`番茄钟 · ${payload.formatted}`);
    if (process.platform === "darwin") {
      tray.setTitle(text);
    }
  });

  // 窗口置顶 + 迷你悬浮尺寸切换
  ipcMain.handle("window:setMiniMode", (_event, enabled) => {
    if (!mainWindow) return false;
    mainWindow.setAlwaysOnTop(Boolean(enabled), "floating");
    if (enabled) {
      mainWindow.setSize(360, 500, true);
    } else {
      mainWindow.setSize(1040, 720, true);
    }
    return Boolean(enabled);
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
```

#### 3. `electron/preload.cjs`

```js
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktopAPI", {
  updateTray(payload) {
    ipcRenderer.send("timer:tick", payload);
  },
  setMiniMode(enabled) {
    return ipcRenderer.invoke("window:setMiniMode", enabled);
  },
  onToggleTimer(callback) {
    const listener = () => callback();
    ipcRenderer.on("timer:toggle", listener);
    return () => ipcRenderer.removeListener("timer:toggle", listener);
  },
});
```

#### 4. `src/types/desktop.d.ts`

```ts
import type { TimerMode, TimerStatus } from "@/types/pomodoro";

export interface DesktopAPI {
  updateTray: (payload: { formatted: string; status: TimerStatus; mode: TimerMode }) => void;
  setMiniMode: (enabled: boolean) => Promise<boolean>;
  onToggleTimer: (callback: () => void) => () => void;
}

declare global {
  interface Window {
    desktopAPI?: DesktopAPI;
  }
}
```

#### 5. 在 `src/components/TimerCard.tsx` 接入托盘同步与全局快捷键

在 `TimerCard.tsx` 的 `document.title` 同步 `useEffect` 后面新增两段：

```tsx
  // 同步倒计时到 Electron 菜单栏 / 托盘
  useEffect(() => {
    window.desktopAPI?.updateTray({ formatted, status, mode });
  }, [formatted, status, mode]);

  // 监听桌面端全局快捷键 (CommandOrControl+Shift+Space)
  useEffect(() => {
    return window.desktopAPI?.onToggleTimer(() => {
      if (status === "running") {
        pause();
      } else {
        unlockAudio();
        if (status === "paused") resume();
        else start();
      }
    });
  }, [status, start, pause, resume]);
```

#### 6. 在 `src/App.tsx` 增加「置顶迷你」按钮（仅桌面端显示）

在 `src/App.tsx` 中：
1. 导入图标：`import { Pin, PinOff } from "lucide-react";`
2. 增加状态：`const [miniMode, setMiniMode] = useState(false);` 与 `const isDesktop = Boolean(window.desktopAPI);`
3. 增加切换函数：

```tsx
  const toggleMiniMode = useCallback(async () => {
    if (!window.desktopAPI) return;
    const next = !miniMode;
    await window.desktopAPI.setMiniMode(next);
    setMiniMode(next);
  }, [miniMode]);
```

4. 在顶栏 `<AuthButton />` 前面加上桌面端专属按钮：

```tsx
              {isDesktop && (
                <Button
                  variant={miniMode ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => void toggleMiniMode()}
                  title="迷你悬浮置顶窗口"
                >
                  {miniMode ? <PinOff className="mr-1 h-4 w-4" /> : <Pin className="mr-1 h-4 w-4" />}
                  {miniMode ? "还原" : "置顶"}
                </Button>
              )}
```

5. 当 `miniMode` 为 `true` 时，主内容区域只渲染紧凑的 `<TimerCard />`（把 `isFullscreen` 判断旁边加上 `miniMode` 分支即可）：

```tsx
      {isFullscreen || miniMode ? (
        <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-4 py-4">
          <TimerCard
            isFullscreen={isFullscreen}
            onToggleFullscreen={miniMode ? undefined : toggleFullscreen}
          />
          {isFullscreen && <AmbientSoundBar />}
        </main>
      ) : (
```

#### 7. 更新 `vite.config.ts` 与 `package.json`

1. 在 `vite.config.ts` 顶层加上 `base: "./",`，确保 Electron 用 `file://` 加载 `dist/index.html` 时资源路径正确。
2. 在 `package.json` 补充 `"main"` 和桌面端开发脚本：

```json
  "main": "electron/main.cjs",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "oxlint",
    "preview": "vite preview",
    "electron:dev": "concurrently -k \"pnpm dev\" \"wait-on http://localhost:5173 && VITE_DEV_SERVER_URL=http://localhost:5173 electron .\"",
    "electron:preview": "pnpm build && electron ."
  },
```

#### 8. 验证

```bash
pnpm exec tsc --noEmit
pnpm electron:dev
```

检查三项桌面端能力：
1. 顶部系统菜单栏实时显示倒计时（macOS 菜单栏显示 `24:59`）。
2. 切到别的软件里按 `Cmd + Shift + Space`，番茄钟开始/暂停。
3. 点击顶栏「置顶」，窗口缩成悬浮迷你模式并置顶在其他窗口上方；再点「还原」恢复。


---

### V3 第 4 步：打包桌面安装包与最终验收
- 打包 macOS `.dmg`（及按需 Windows 安装包），验收桌面端、Web 端、手机浏览器三端数据互通。

---

### 执行记录：命令与代码

#### 1. 在 `package.json` 增加 `electron:build` 脚本与 `build` 配置

在 `scripts` 里新增：

```json
    "electron:build": "pnpm build && electron-builder",
    "electron:build:mac": "pnpm build && electron-builder --mac"
```

在 `package.json` 顶层（与 `devDependencies` 同级）新增 `build` 字段：

```json
  "build": {
    "appId": "com.liucf3995.pomodorotodo",
    "productName": "番茄钟",
    "directories": {
      "output": "release"
    },
    "files": [
      "dist/**/*",
      "electron/**/*"
    ],
    "mac": {
      "target": ["dmg"],
      "icon": "public/pwa-512x512.png",
      "category": "public.app-category.productivity"
    },
    "win": {
      "target": ["nsis"],
      "icon": "public/pwa-512x512.png"
    }
  }
```

#### 2. 在 `.gitignore` 忽略打包产物

在 `demos/mini-webs/pomodoro-todo/.gitignore` 里追加一行：

```gitignore
release
```

#### 3. 执行打包

```bash
pnpm electron:build:mac
```

打包完成后，安装包在 `release/` 目录下（如 `release/番茄钟-0.0.0-arm64.dmg`）。双击挂载后拖进 `Applications` 即可作为原生桌面应用运行。

> 说明：本地未配置 Apple 开发者签名证书，首次打开如提示「无法验证开发者」，在「系统设置 → 隐私与安全性」点击「仍要打开」，或在终端执行 `xattr -cr /Applications/番茄钟.app` 即可。

#### 4. 三端最终验收清单

1. **离线能力**：断开网络，桌面端与 Web PWA 均能正常启动、计时、增删改待办。
2. **桌面端专属**：菜单栏实时显示倒计时、全局快捷键 `Cmd + Shift + Space` 可在任意软件下控制开始/暂停、「置顶」按钮可切换悬浮迷你窗。
3. **三端同步**：在桌面端、电脑浏览器、手机浏览器（局域网或线上地址）登录同一个 Supabase 账号，验证待办列表、当前专注任务、正在运行的倒计时剩余时间、以及完成后「统计」页的番茄记录三端一致。


