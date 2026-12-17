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
