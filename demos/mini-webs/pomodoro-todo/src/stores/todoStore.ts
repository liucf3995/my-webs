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
