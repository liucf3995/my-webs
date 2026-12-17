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
        className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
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
