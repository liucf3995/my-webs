import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listProjects, listTasks, reorderTasks } from "@/api/mock";
import type { Task, TaskListResult } from "@/types";

const boardKey = ["tasks", "board"] as const;

function SortableTask({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: task.id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className="cursor-grab rounded-md border bg-card px-3 py-2 text-sm active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      {task.title}
    </li>
  );
}

export function ProjectsPage() {
  const queryClient = useQueryClient();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  );

  const { data: projects = [], isPending: projectsPending } = useQuery({
    queryKey: ["projects"],
    queryFn: listProjects,
  });

  const {
    data: taskResult,
    isPending: tasksPending,
    isError,
    error,
  } = useQuery({
    queryKey: boardKey,
    queryFn: () => listTasks({ page: 1, pageSize: 100 }),
  });

  const tasks = taskResult?.items ?? [];

  const reorderMutation = useMutation({
    mutationFn: ({
      projectId,
      orderedIds,
    }: {
      projectId: string;
      orderedIds: string[];
    }) => reorderTasks(projectId, orderedIds),
    onMutate: async ({ projectId, orderedIds }) => {
      await queryClient.cancelQueries({ queryKey: boardKey });
      const previous = queryClient.getQueryData<TaskListResult>(boardKey);
      const orderOf = new Map(orderedIds.map((id, index) => [id, index]));

      queryClient.setQueryData<TaskListResult>(boardKey, (current) => {
        if (!current) return current;
        return {
          ...current,
          items: current.items.map((task) =>
            task.projectId === projectId && orderOf.has(task.id)
              ? { ...task, order: orderOf.get(task.id)! }
              : task,
          ),
        };
      });

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(boardKey, context.previous);
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: boardKey });
    },
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeTask = tasks.find((task) => task.id === active.id);
    const overTask = tasks.find((task) => task.id === over.id);
    if (!activeTask || !overTask) return;
    if (activeTask.projectId !== overTask.projectId) return;

    const column = tasks
      .filter((task) => task.projectId === activeTask.projectId)
      .sort((a, b) => a.order - b.order);
    const oldIndex = column.findIndex((task) => task.id === active.id);
    const newIndex = column.findIndex((task) => task.id === over.id);
    const orderedIds = arrayMove(column, oldIndex, newIndex).map((task) => task.id);

    reorderMutation.mutate({ projectId: activeTask.projectId, orderedIds });
  }

  const pending = projectsPending || tasksPending;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">项目看板</h1>

      {pending && <p className="text-sm text-muted-foreground">加载中...</p>}

      {isError && (
        <p className="text-sm text-destructive">
          加载失败：{error instanceof Error ? error.message : "未知错误"}
        </p>
      )}

      {reorderMutation.isError && (
        <p className="text-sm text-destructive">
          排序失败：
          {reorderMutation.error instanceof Error
            ? reorderMutation.error.message
            : "未知错误"}
        </p>
      )}

      {!pending && !isError && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto">
            {projects.map((project) => {
              const column = tasks
                .filter((task) => task.projectId === project.id)
                .sort((a, b) => a.order - b.order);

              return (
                <section
                  key={project.id}
                  className="w-72 shrink-0 space-y-3 rounded-lg border bg-muted/40 p-3"
                >
                  <h2 className="font-medium">{project.name}</h2>
                  <SortableContext
                    items={column.map((task) => task.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <ul className="space-y-2">
                      {column.map((task) => (
                        <SortableTask key={task.id} task={task} />
                      ))}
                    </ul>
                  </SortableContext>
                </section>
              );
            })}
          </div>
        </DndContext>
      )}
    </div>
  );
}
