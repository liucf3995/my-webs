import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { useTimerStore } from "@/stores/timerStore";
import { useTodoStore } from "@/stores/todoStore";
import type { PomodoroSession, TimerMode, TimerSettings, TimerStatus, TodoItem, TodoPriority } from "@/types/pomodoro";

const REV_KEY = "pomodoro-timer-revision";

let applyingRemote = false;
let pushTimer = 0;
let channel: RealtimeChannel | null = null;
let knownTodoIds = new Set<string>();
const pendingDeletes = new Set<string>();

let localRevision = Number(localStorage.getItem(REV_KEY) ?? 0);

function revision(): number {
  return localRevision;
}

function setRevision(value: number) {
  localRevision = value;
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
    const rawSettings = (remoteTimer.settings ?? {}) as Partial<TimerSettings> & {
      activeTodoId?: string | null;
    };
    const { activeTodoId: remoteActiveTodoId, ...restSettings } = rawSettings;
    const settings = { ...useTimerStore.getState().settings, ...restSettings };
    const endsAt = remoteTimer.ends_at ? new Date(remoteTimer.ends_at).getTime() : null;
    const status = remoteTimer.status as TimerStatus;
    if (remoteActiveTodoId !== undefined) {
      useTodoStore.setState({
        activeTodoId:
          remoteActiveTodoId && merged.has(remoteActiveTodoId) ? remoteActiveTodoId : null,
      });
    }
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
  const { todos, activeTodoId } = useTodoStore.getState();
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
    settings: { ...timer.settings, activeTodoId },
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
  let previousActiveTodoId = useTodoStore.getState().activeTodoId;

  const onVisible = () => {
    if (document.visibilityState === "visible") {
      void pull(userId).catch((error) => console.error("拉取失败", error));
    }
  };

  void (async () => {
    await whenHydrated();
    if (stopped) return;
    await pull(userId);
    previousIds = new Set(useTodoStore.getState().todos.map((item) => item.id));
    previousActiveTodoId = useTodoStore.getState().activeTodoId;

    unsubTodo = useTodoStore.subscribe((state) => {
      if (applyingRemote) {
        previousIds = new Set(state.todos.map((item) => item.id));
        previousActiveTodoId = state.activeTodoId;
        return;
      }
      const nextIds = new Set(state.todos.map((item) => item.id));
      for (const id of previousIds) {
        if (!nextIds.has(id)) pendingDeletes.add(id);
      }
      if (state.activeTodoId !== previousActiveTodoId) {
        setRevision(Date.now());
        previousActiveTodoId = state.activeTodoId;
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
