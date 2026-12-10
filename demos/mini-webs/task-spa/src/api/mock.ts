import type {
  Comment,
  Project,
  Task,
  TaskListQuery,
  TaskListResult,
} from "@/types";


const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

const projects: Project[] = [
  { id: "p1", name: "前端重构" },
  { id: "p2", name: "后端接口" },
  { id: "p3", name: "测试与发布" },
];

const tasks: Task[] = Array.from({ length: 25 }, (_, i) => {
  const projectIndex = i % projects.length;
  const project = projects[projectIndex];
  return {
    id: String(i + 1),
    title: `任务 #${String(i + 1).padStart(2, "0")} - ${project.name}事项`,
    completed: i % 3 === 0,
    projectId: project.id,
    order: Math.floor(i / projects.length),
    createdAt: new Date(Date.now() - (25 - i) * 3600_000).toISOString(),
  }
});

const comments: Comment[] = [
  {
    id: "c1",
    taskId: "1",
    body: "先确认接口字段，再开始写页面。",
    createdAt: new Date(Date.now() - 7200_000).toISOString(),
  },
  {
    id: "c2",
    taskId: "1",
    body: "已补充好类型定义。",
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
  },
];

export async function listTasks(
  query: TaskListQuery = {},
): Promise<TaskListResult> {
  await delay();
  const {
    q = "",
    page = 1,
    pageSize = 8,
    sortBy = "createdAt",
    sortDir = "desc",
    status = "all",
  } = query;
  const keyword = q.trim().toLowerCase();

  let filtered = tasks.filter((task) => {
    if (status === "active" && task.completed) return false;
    if (status === "completed" && !task.completed) return false;
    if (keyword && !task.title.toLowerCase().includes(keyword)) return false;
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    const valA = a[sortBy];
    const valB = b[sortBy];
    const cmp = valA.localeCompare(valB);
    return sortDir === "asc" ? cmp : -cmp;
  });

  const total = filtered.length;
  const start = (page - 1) * pageSize;;
  const items = filtered.slice(start, start + pageSize);
  return {
    items,
    total,
  };
}

export async function getTask(id: string): Promise<Task | null> {
  await delay();
  return tasks.find((t) => t.id === id) ?? null;
}

export async function updateTask(
  id: string,
  patch: Partial<Pick<Task, "title" | "completed" | "projectId" | "order">>,
): Promise<Task> {
  await delay();
  const target = tasks.find((t) => t.id === id);
  if (!target) {
    throw new Error(`Task ${id} not found`);
  }
  Object.assign(target, patch);
  return { ...target };
}

export async function listComments(taskId: string): Promise<Comment[]> {
  await delay();
  return comments.filter((c) => c.taskId === taskId);
}

export async function addComment(
  taskId: string,
  body: string,
): Promise<Comment> {
  await delay();
  const text = body.trim();
  if (!text) {
    throw new Error("Comment body is required");
  }
  const comment: Comment = {
    id: `c${Date.now()}`,
    taskId,
    body: text,
    createdAt: new Date().toISOString(),
  };
  comments.push(comment);
  return comment;
}

export async function listProjects(): Promise<Project[]> {
  await delay()
  return projects.map((p) => ({ ...p }));
}

export async function reorderTasks(
  projectId: string,
  orderedIds: string[],
): Promise<Task[]> {
  await delay();
  orderedIds.forEach((id, index) => {
    const task = tasks.find((t) => t.id === id && t.projectId === projectId);
    if (task) {
      task.order = index;
    }
  });
  return tasks
    .filter((t) => t.projectId === projectId)
    .sort((a, b) => a.order - b.order);
}
