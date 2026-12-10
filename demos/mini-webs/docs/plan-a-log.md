
## 第 1 步：空项目能打开 ✅

要做的事：

1. 在 `demos/mini-webs` 下用 Vite 的 `react-ts` 模板创建 `task-spa`。
2. React 版本锁定在 18。安装 `react-router-dom@6`。
3. `npm run dev`，浏览器能看到 Vite 默认页。
4. 删掉模板里的计数器示例，改成一个只显示「Task SPA」的页面组件。

完成标准：终端没有类型错误，页面只显示你自己的标题。

```bash
cd my-webs/demos/mini-webs

npm create vite@latest task-spa -- --template react-ts

cd task-spa
npm install
npm install react@18 react-dom@18
npm install -D @types/react@18 @types/react-dom@18
npm install react-router-dom@6
```

## 第 2 步：Tailwind 和 shadcn/ui ✅

要做的事：

1. 按 Vite 文档给这个项目装上 Tailwind CSS。
2. 用 shadcn/ui 的 Vite 指引初始化，先只加 `button` 和 `input`。
3. 页面上放一个按钮和一个输入框，确认样式来自这两套工具，而不是手写 CSS。

完成标准：改 Tailwind 类名，页面立刻变化。`src/index.css` 里能看到 Tailwind 的入口。

```bash
cd my-webs/demos/mini-webs/task-spa

npm install tailwindcss @tailwindcss/vite
```

装完后先改三个文件，再初始化 shadcn。`@types/node` 模板里已经有，不用再装。

`vite.config.ts` 改成：

```ts
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
```

`tsconfig.json` 和 `tsconfig.app.json` 的 `compilerOptions` 里都加上：

```json
"baseUrl": ".",
"paths": {
  "@/*": ["./src/*"]
}
```

`src/index.css` 的内容先换成这一行：

```css
@import "tailwindcss";
```

然后执行：

```bash
npx shadcn@latest init
npx shadcn@latest add button input
```

`init` 如果提问，直接回车用默认值。这两个命令会生成 `src/components/ui/button.tsx` 和 `input.tsx`。最后在页面里这样用：

```tsx
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

<Button>保存</Button>
<Input placeholder="任务标题" />
```

改完配置后重新执行 `npm run dev`


## 第 3 步：四条路由和空壳布局

要做的事：

1. 加一个 `AppLayout`：左侧导航，右侧 `<Outlet />`。
2. 注册四条路由：`/tasks`、`/tasks/:id`、`/projects`、`/settings`。`/` 重定向到 `/tasks`。
3. 每个页面先只写自己的标题，例如「任务列表」。
4. 导航用 `<NavLink>`，当前页有可辨认的高亮。

完成标准：点四个链接，地址栏和标题一起变。手动输入 `/tasks/1` 能打开详情页，哪怕内容还是占位文字。

这一步不需要新装依赖（第 1 步已经装过 `react-router-dom@6`）。

### 1. 创建目录（可选）

```bash
cd my-webs/demos/mini-webs/task-spa
mkdir -p src/layouts src/pages
```

---

### 2. 新建布局组件 `src/layouts/AppLayout.tsx`

左侧导航用 `<NavLink>`，右侧用 `<Outlet />` 渲染匹配到的子页面：

```tsx
import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/tasks", label: "任务列表", end: true },
  { to: "/tasks/1", label: "任务详情（示例）" },
  { to: "/projects", label: "项目看板" },
  { to: "/settings", label: "用户设置" },
];

export function AppLayout() {
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 border-r p-4">
        <div className="mb-6 text-lg font-bold">Task SPA</div>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-muted-foreground hover:bg-muted"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
```

> `end: true` 让 `/tasks` 只在精确匹配 `/tasks` 时高亮，访问 `/tasks/1` 时不会两个一起亮。

---

### 3. 新建四个占位页面

`src/pages/TasksPage.tsx`
```tsx
export function TasksPage() {
  return <h1 className="text-2xl font-bold">任务列表</h1>;
}
```

`src/pages/TaskDetailPage.tsx`
```tsx
import { useParams } from "react-router-dom";

export function TaskDetailPage() {
  const { id } = useParams();
  return (
    <div>
      <h1 className="text-2xl font-bold">任务详情</h1>
      <p className="mt-2 text-muted-foreground">当前任务 ID：{id}</p>
    </div>
  );
}
```

`src/pages/ProjectsPage.tsx`
```tsx
export function ProjectsPage() {
  return <h1 className="text-2xl font-bold">项目看板</h1>;
}
```

`src/pages/SettingsPage.tsx`
```tsx
export function SettingsPage() {
  return <h1 className="text-2xl font-bold">用户设置</h1>;
}
```

---

### 4. 在 `src/App.tsx` 注册路由

同时删掉原来的 `import './App.css'`，避免 Vite 模板样式干扰布局：

```tsx
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import { ProjectsPage } from "@/pages/ProjectsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { TaskDetailPage } from "@/pages/TaskDetailPage";
import { TasksPage } from "@/pages/TasksPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/tasks" replace />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/tasks/:id" element={<TaskDetailPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

---

### 5. 验证

```bash
npm run dev
```

打开浏览器检查：
1. 访问 `/` 自动跳转到 `/tasks`，侧边栏「任务列表」高亮。
2. 依次点击四个导航链接，地址栏和右侧标题同步变化。
3. 地址栏手动输入 `/tasks/42`，页面显示「当前任务 ID：42」。


## 第 4 步：类型和假 API ✅

要做的事：

1. 定义类型，字段至少包括：
   - `Task`：`id`、`title`、`completed`、`projectId`、`order`。
   - `Project`：`id`、`name`。
   - `Comment`：`id`、`taskId`、`body`、`createdAt`。
   - `TaskListQuery`：搜索词、页码、每页条数、排序字段、排序方向。
2. 在 `src/api/mock.ts` 写内存数据，以及这些函数，每个函数用 `setTimeout` 延迟约 300ms 再 resolve：
   - `listTasks(query)`：按搜索词过滤，再排序，再分页，返回 `{ items, total }`。
   - `getTask(id)`、`updateTask(id, patch)`。
   - `listComments(taskId)`、`addComment(taskId, body)`。
   - `listProjects()`、`reorderTasks(projectId, orderedIds)`。
3. 准备大约 25 条任务、3 个项目，保证分页和筛选能看出区别。

完成标准：在一个临时按钮里调用 `listTasks`，控制台能看到延迟后的结果。页面还不用正式接上。

这一步不需要新装依赖。注意项目开启了 `verbatimModuleSyntax: true`，导入纯类型时要写 `import type { ... }`。

### 1. 创建目录

```bash
cd my-webs/demos/mini-webs/task-spa
mkdir -p src/types src/api
```

---

### 2. 定义类型 `src/types/index.ts`

```ts
export interface Project {
  id: string;
  name: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  projectId: string;
  order: number;
  createdAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  body: string;
  createdAt: string;
}

export type TaskSortField = "title" | "createdAt";
export type SortDirection = "asc" | "desc";
export type TaskStatusFilter = "all" | "active" | "completed";

export interface TaskListQuery {
  q?: string;
  page?: number;
  pageSize?: number;
  sortBy?: TaskSortField;
  sortDir?: SortDirection;
  status?: TaskStatusFilter;
}

export interface TaskListResult {
  items: Task[];
  total: number;
}
```

---

### 3. 编写假 API `src/api/mock.ts`

准备 3 个项目、25 条任务和少量初始评论，所有函数用 `delay` 模拟 300ms 网络延迟：

```ts
import type {
  Comment,
  Project,
  Task,
  TaskListQuery,
  TaskListResult,
} from "@/types";

const delay = (ms = 300) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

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
  };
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
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return { items, total };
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
    throw new Error("评论内容不能为空");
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
  await delay();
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
```

---

### 4. 在 `src/pages/TasksPage.tsx` 加一个临时按钮验证

```tsx
import { Button } from "@/components/ui/button";
import { listTasks } from "@/api/mock";

export function TasksPage() {
  async function handleTest() {
    console.log("请求中...");
    const result = await listTasks({ page: 1, pageSize: 5, q: "前端" });
    console.log("返回结果：", result);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">任务列表</h1>
      <Button onClick={handleTest}>测试 listTasks</Button>
    </div>
  );
}
```

---

### 5. 验证

1. 打开浏览器开发者工具 Console，点击「测试 listTasks」。
2. 立刻看到 `请求中...`，约 300ms 后打印出 `{ items: [...], total: ... }`。
3. 终端执行 `npx tsc --noEmit`，确认没有类型报错。


## 第 5 步：用本地状态把任务列表画出来 ✅

要做的事：

1. `/tasks` 在组件内用 `useState` + `useEffect` 调用 `listTasks`。
2. 渲染标题、所属项目名、完成状态。加载中和空列表各有一行提示。
3. 请求失败时把错误信息显示出来。可以临时让 mock 抛一次错，确认这条路径看得到。

完成标准：刷新页面，先看到加载提示，再看到任务。这是你已经学过的 React 写法，用来对照下一步。

这一步不需要新装依赖，直接修改 `src/pages/TasksPage.tsx`。

### 1. 用 `useState` + `useEffect` 拉取并渲染任务列表

编辑 `src/pages/TasksPage.tsx`：

```tsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listProjects, listTasks } from "@/api/mock";
import type { Project, Task } from "@/types";

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const [taskResult, projectList] = await Promise.all([
          listTasks(),
          listProjects(),
        ]);
        if (!cancelled) {
          setTasks(taskResult.items);
          setProjects(projectList);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "加载任务失败");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      cancelled = true;
    };
  }, []);

  const projectMap = new Map(projects.map((p) => [p.id, p.name]));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">任务列表</h1>

      {loading && <p className="text-sm text-muted-foreground">加载中...</p>}

      {!loading && error && (
        <p className="text-sm text-destructive">加载失败：{error}</p>
      )}

      {!loading && !error && tasks.length === 0 && (
        <p className="text-sm text-muted-foreground">暂无任务</p>
      )}

      {!loading && !error && tasks.length > 0 && (
        <ul className="divide-y rounded-md border">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-center justify-between px-4 py-3 text-sm"
            >
              <div className="space-y-1">
                <Link
                  to={`/tasks/${task.id}`}
                  className="font-medium hover:underline"
                >
                  {task.title}
                </Link>
                <div className="text-xs text-muted-foreground">
                  所属项目：{projectMap.get(task.projectId) ?? task.projectId}
                </div>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-xs ${
                  task.completed
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {task.completed ? "已完成" : "未完成"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

> `cancelled` 标志用于防止组件卸载后（或开发模式下 `StrictMode` 双次执行 `useEffect` 时）旧请求回来覆盖状态。

---

### 2. 验证三条路径

1. **正常加载**：刷新 `/tasks`，先看到「加载中...」，约 300ms 后显示任务列表（标题、所属项目名、完成状态），点击标题可跳到 `/tasks/:id`。
2. **错误提示**：临时在 `src/api/mock.ts` 的 `listTasks` 开头加一行 `throw new Error("模拟网络异常");`，刷新页面确认能看到红色错误提示，验证完再删掉这行。
3. **空列表提示**：临时把 `listTasks()` 的返回值改成 `{ items: [], total: 0 }`（或传一个搜不到的 `q`），确认能看到「暂无任务」，验证完恢复。

验证通过后，就可以进入第 6 步，对比把这段 `useState` + `useEffect` 换成 TanStack Query 的差别。


## 第 6 步：列表改成 TanStack Query ✅

要做的事：

1. 在应用根上包 `QueryClientProvider`。
2. 用 `useQuery` 替换第 5 步的 `useEffect`。`queryKey` 先用固定的 `['tasks']`。
3. 删掉手写的 loading / error / data 状态，改用 Query 返回的 `isPending`、`isError`、`data`。

完成标准：列表外观和第 5 步一致，但组件里不再自己 `useEffect` 拉列表。React Query Devtools 里能看到 `['tasks']` 这条查询。

### 1. 安装 TanStack Query 和 Devtools

在 `task-spa` 目录下执行：

```bash
cd my-webs/demos/mini-webs/task-spa
npm install @tanstack/react-query
npm install -D @tanstack/react-query-devtools
```

---

### 2. 在应用根上包 `QueryClientProvider`

编辑 `src/main.tsx`：

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import "./index.css";
import App from "./App.tsx";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
);
```

---

### 3. 用 `useQuery` 重写 `src/pages/TasksPage.tsx`

删掉所有手写的 `useState` 和 `useEffect`，直接用 `useQuery`：

```tsx
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { listProjects, listTasks } from "@/api/mock";

export function TasksPage() {
  const {
    data: taskResult,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => listTasks(),
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["projects"],
    queryFn: listProjects,
  });

  const tasks = taskResult?.items ?? [];
  const projectMap = new Map(projects.map((p) => [p.id, p.name]));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">任务列表</h1>

      {isPending && <p className="text-sm text-muted-foreground">加载中...</p>}

      {isError && (
        <p className="text-sm text-destructive">
          加载失败：{error instanceof Error ? error.message : "未知错误"}
        </p>
      )}

      {!isPending && !isError && tasks.length === 0 && (
        <p className="text-sm text-muted-foreground">暂无任务</p>
      )}

      {!isPending && !isError && tasks.length > 0 && (
        <ul className="divide-y rounded-md border">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-center justify-between px-4 py-3 text-sm"
            >
              <div className="space-y-1">
                <Link
                  to={`/tasks/${task.id}`}
                  className="font-medium hover:underline"
                >
                  {task.title}
                </Link>
                <div className="text-xs text-muted-foreground">
                  所属项目：{projectMap.get(task.projectId) ?? task.projectId}
                </div>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-xs ${
                  task.completed
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {task.completed ? "已完成" : "未完成"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

---

### 4. 验证

1. 打开 `/tasks`，列表外观和第 5 步一致。
2. 点击页面右下角的 TanStack Query 悬浮图标，在 Devtools 里能看到 `["tasks"]` 和 `["projects"]` 两条查询，以及它们的缓存状态和数据。
3. 切到「项目看板」再切回「任务列表」，会发现列表瞬间显示（直接命中缓存，后台静默刷新），不会再闪现「加载中...」。


## 第 7 步：搜索、分页、排序进 URL ✅

要做的事：

1. 用 `useSearchParams` 读写三个参数：`q`、`page`、`sort`。`sort` 用 `title` 或 `created` 这类固定取值。
2. 把这三个值放进 `queryKey`，例如 `['tasks', { q, page, sort }]`。参数变化时 Query 会自己重新请求。
3. 搜索框、上一页/下一页、排序下拉框都只改 URL，不另开一份 React 状态保存它们。
4. 翻到没有数据的页时显示空状态。改搜索词时把 `page` 重置为 1。

完成标准：刷新浏览器，搜索词、页码、排序还在。地址栏就是这份状态的唯一来源。

这一步不需要新装依赖，直接修改 `src/pages/TasksPage.tsx`。

### 1. 用 `useSearchParams` 接管搜索、分页、排序

编辑 `src/pages/TasksPage.tsx`：

```tsx
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { listProjects, listTasks } from "@/api/mock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PAGE_SIZE = 8;

type UrlSort = "created" | "title";

export function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const sort: UrlSort =
    searchParams.get("sort") === "title" ? "title" : "created";

  const {
    data: taskResult,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["tasks", { q, page, sort }],
    queryFn: () =>
      listTasks({
        q,
        page,
        pageSize: PAGE_SIZE,
        sortBy: sort === "title" ? "title" : "createdAt",
        sortDir: sort === "title" ? "asc" : "desc",
      }),
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["projects"],
    queryFn: listProjects,
  });

  const tasks = taskResult?.items ?? [];
  const total = taskResult?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const projectMap = new Map(projects.map((p) => [p.id, p.name]));

  function updateParams(patch: { q?: string; page?: number; sort?: UrlSort }) {
    const next = new URLSearchParams(searchParams);

    if (patch.q !== undefined) {
      if (patch.q) next.set("q", patch.q);
      else next.delete("q");
    }
    if (patch.page !== undefined) {
      if (patch.page > 1) next.set("page", String(patch.page));
      else next.delete("page");
    }
    if (patch.sort !== undefined) {
      if (patch.sort !== "created") next.set("sort", patch.sort);
      else next.delete("sort");
    }

    setSearchParams(next);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">任务列表</h1>

      {/* 搜索与排序控件：只修改 URL */}
      <div className="flex flex-wrap items-center gap-3">
        <Input
          className="max-w-xs"
          placeholder="搜索任务标题..."
          value={q}
          onChange={(e) => updateParams({ q: e.target.value, page: 1 })}
        />

        <select
          aria-label="排序方式"
          className="h-9 rounded-md border bg-background px-3 text-sm"
          value={sort}
          onChange={(e) =>
            updateParams({ sort: e.target.value as UrlSort, page: 1 })
          }
        >
          <option value="created">按创建时间（最新优先）</option>
          <option value="title">按标题（A-Z）</option>
        </select>

        <span className="ml-auto text-sm text-muted-foreground">
          共 {total} 条
        </span>
      </div>

      {isPending && <p className="text-sm text-muted-foreground">加载中...</p>}

      {isError && (
        <p className="text-sm text-destructive">
          加载失败：{error instanceof Error ? error.message : "未知错误"}
        </p>
      )}

      {!isPending && !isError && tasks.length === 0 && (
        <p className="text-sm text-muted-foreground">暂无匹配的任务</p>
      )}

      {!isPending && !isError && tasks.length > 0 && (
        <ul className="divide-y rounded-md border">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-center justify-between px-4 py-3 text-sm"
            >
              <div className="space-y-1">
                <Link
                  to={`/tasks/${task.id}`}
                  className="font-medium hover:underline"
                >
                  {task.title}
                </Link>
                <div className="text-xs text-muted-foreground">
                  所属项目：{projectMap.get(task.projectId) ?? task.projectId}
                </div>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-xs ${
                  task.completed
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {task.completed ? "已完成" : "未完成"}
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* 分页控件 */}
      <div className="flex items-center justify-between pt-2 text-sm">
        <span className="text-muted-foreground">
          第 {page} / {totalPages} 页
        </span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => updateParams({ page: page - 1 })}
          >
            上一页
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => updateParams({ page: page + 1 })}
          >
            下一页
          </Button>
        </div>
      </div>
    </div>
  );
}
```

---

### 2. 验证

1. 在搜索框输入「前端」、点「下一页」、切换排序为「按标题」，观察地址栏变成类似 `/tasks?q=前端&page=2&sort=title`。
2. 刷新浏览器，搜索词、页码、排序和列表内容保持不变。
3. 在第 2 页修改搜索词，确认 `page` 自动回到第 1 页。
4. 手动在地址栏把 `page` 改成 `99`，确认页面显示「暂无匹配的任务」。
5. 打开 TanStack Query Devtools，能看到不同参数组合对应各自独立的缓存 key。

确认无误后，下一步（第 8 步）我们把搜索输入抽成 `useDebounceSearch` 做防抖。


## 第 8 步：`useDebounceSearch` ✅

要做的事：

1. 写 `useDebounceSearch(delay)`。输入框用本地 state 立即显示正在打的字；延迟结束后再把值写入 URL 的 `q`。
2. Hook 的文件放在 `src/hooks/useDebounceSearch.ts`。组件里不要再手写 `setTimeout`。

完成标准：连续打字时 URL 不会每个字母都变；停止输入约 `delay` 毫秒后才变，并且列表只请求一次。

### 1. 创建 `src/hooks` 目录

```bash
cd my-webs/demos/mini-webs/task-spa
mkdir -p src/hooks
```

---

### 2. 新建 `src/hooks/useDebounceSearch.ts`

```ts
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

export function useDebounceSearch(delay = 300) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  const [inputValue, setInputValue] = useState(urlQuery);

  // 当浏览器前进/后退或外部修改了 URL 的 q 时，同步回输入框
  useEffect(() => {
    setInputValue(urlQuery);
  }, [urlQuery]);

  // 停止输入 delay 毫秒后，把最新值写入 URL，并重置 page
  useEffect(() => {
    if (inputValue === urlQuery) return;

    const timer = setTimeout(() => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (inputValue.trim()) {
          next.set("q", inputValue);
        } else {
          next.delete("q");
        }
        next.delete("page");
        return next;
      });
    }, delay);

    return () => clearTimeout(timer);
  }, [inputValue, urlQuery, delay, setSearchParams]);

  return {
    inputValue,
    setInputValue,
    debouncedQuery: urlQuery,
  };
}
```

> 关键细节：`if (inputValue === urlQuery) return;` 避免了页面首次加载或翻页时误触发 `next.delete("page")`。

---

### 3. 在 `src/pages/TasksPage.tsx` 中接入

只需要改两处：

1. 顶部引入 Hook，并替换原来读取 `q` 的那一行：

```tsx
import { useDebounceSearch } from "@/hooks/useDebounceSearch";
```

```tsx
const { inputValue, setInputValue, debouncedQuery: q } = useDebounceSearch(300);
```

2. 把搜索框 `<Input>` 绑定到 `inputValue` 和 `setInputValue`：

```tsx
<Input
  className="max-w-xs"
  placeholder="搜索任务标题..."
  value={inputValue}
  onChange={(e) => setInputValue(e.target.value)}
/>
```

`useQuery` 里的 `q` 依然来自 URL（`debouncedQuery`），分页和排序逻辑不用动。

---

### 4. 验证

1. 在搜索框快速连续输入「前端重构」：输入框立刻显示文字，但地址栏不会逐字变化。
2. 停手约 300ms 后，地址栏一次性变成 `/tasks?q=前端重构`，TanStack Query Devtools 里也只多出一条对应的查询。
3. 翻到第 2 页后刷新浏览器，确认页码不会被防抖 Hook 重置回第 1 页。

## 第 9 步：任务详情和编辑 ✅

要做的事：

1. `/tasks/:id` 用 `useQuery(['task', id])` 调 `getTask`。id 不存在时显示「找不到任务」。
2. 用 `useMutation` 调 `updateTask`。成功后让 `['task', id]` 和任务列表的查询失效并重新获取。
3. 编辑项先做两件：改标题、切换完成状态。用 shadcn 的表单控件即可。

完成标准：在详情页改完标题，回到 `/tasks` 能看到新标题。快速连点保存不会把旧标题盖回来。

这一步只改 `src/pages/TaskDetailPage.tsx`。`getTask` 和 `updateTask` 已经在 `src/api/mock.ts` 里，不用再装依赖。

用 `useQuery` 按 id 取任务。id 不存在或接口返回 `null` 时显示「找不到任务」。标题和完成状态先放在表单本地状态里，点保存再交给 `useMutation`。保存按钮在请求进行中禁用，避免连点时后返回的旧请求把新标题盖掉。成功后让详情和所有任务列表查询失效并重新获取。

```tsx
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { getTask, updateTask } from "@/api/mock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function TaskDetailPage() {
  const { id = "" } = useParams();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [completed, setCompleted] = useState(false);

  const { data: task, isPending, isError, error } = useQuery({
    queryKey: ["task", id],
    queryFn: () => getTask(id),
    enabled: id.length > 0,
  });

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setCompleted(task.completed);
  }, [task]);

  const saveMutation = useMutation({
    mutationFn: (patch: { title: string; completed: boolean }) =>
      updateTask(id, patch),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["task", id] });
      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle || saveMutation.isPending) return;
    saveMutation.mutate({ title: nextTitle, completed });
  }

  if (!id) {
    return <p className="text-sm text-muted-foreground">找不到任务</p>;
  }

  if (isPending) {
    return <p className="text-sm text-muted-foreground">加载中...</p>;
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        加载失败：{error instanceof Error ? error.message : "未知错误"}
      </p>
    );
  }

  if (!task) {
    return <p className="text-sm text-muted-foreground">找不到任务</p>;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link to="/tasks" className="text-sm text-muted-foreground hover:underline">
          返回任务列表
        </Link>
        <h1 className="text-2xl font-bold">任务详情</h1>
      </div>

      <form className="max-w-md space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="task-title">
            标题
          </label>
          <Input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={completed}
            onChange={(event) => setCompleted(event.target.checked)}
          />
          已完成
        </label>

        {saveMutation.isError && (
          <p className="text-sm text-destructive">
            保存失败：
            {saveMutation.error instanceof Error
              ? saveMutation.error.message
              : "未知错误"}
          </p>
        )}

        <Button type="submit" disabled={saveMutation.isPending || title.trim().length === 0}>
          {saveMutation.isPending ? "保存中..." : "保存"}
        </Button>
      </form>
    </div>
  );
}
```

`["tasks"]` 会匹配列表页的 `["tasks", { q, page, sort }]`，所以回到 `/tasks` 会重新请求并显示新标题。保存按钮在 `isPending` 时不可点，同一次编辑不会发出第二个请求。

验证这三件事：

1. 打开 `/tasks/1`，改标题并勾选完成，保存后回到列表，标题和状态都已更新。
2. 地址栏输入 `/tasks/999`，页面显示「找不到任务」。
3. 保存时按钮变成「保存中...」并且不能再点。

## 第 10 步：评论 ✅

要做的事：

1. 详情页再用一个 `useQuery(['comments', id])` 列出评论。
2. 提交新评论走 `useMutation`。成功后清空输入框，并刷新评论列表。
3. 空评论有提示。正文去掉首尾空格后为空时，不发送请求。

完成标准：新增一条评论后立刻出现在列表里。刷新页面，评论还在（存在 mock 的内存里，重启 dev server 会丢，这是预期的）。

评论接在现有详情页上。`listComments` 和 `addComment` 已经在 `src/api/mock.ts` 里，不用再装依赖。Hook 必须写在组件顶部，不能放在 `if (!task) return` 之后。

在 `src/pages/TaskDetailPage.tsx` 里改三处。

导入补上评论接口：

```tsx
import { addComment, getTask, listComments, updateTask } from "@/api/mock";
```

现有的 `completed` 状态下面加上评论正文，并增加评论的查询和提交：

```tsx
const [commentBody, setCommentBody] = useState("");

const {
  data: comments = [],
  isPending: commentsPending,
  isError: commentsIsError,
  error: commentsError,
} = useQuery({
  queryKey: ["comments", id],
  queryFn: () => listComments(id),
  enabled: id.length > 0,
});

const commentMutation = useMutation({
  mutationFn: (body: string) => addComment(id, body),
  onSuccess: async () => {
    setCommentBody("");
    await queryClient.invalidateQueries({ queryKey: ["comments", id] });
  },
});

function handleCommentSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const body = commentBody.trim();
  if (!body || commentMutation.isPending) return;
  commentMutation.mutate(body);
}
```

保存表单后面加上评论区：

```tsx
<section className="max-w-md space-y-4">
  <h2 className="text-lg font-semibold">评论</h2>

  {commentsPending && (
    <p className="text-sm text-muted-foreground">评论加载中...</p>
  )}

  {commentsIsError && (
    <p className="text-sm text-destructive">
      评论加载失败：
      {commentsError instanceof Error ? commentsError.message : "未知错误"}
    </p>
  )}

  {!commentsPending && !commentsIsError && comments.length === 0 && (
    <p className="text-sm text-muted-foreground">还没有评论</p>
  )}

  {!commentsPending && !commentsIsError && comments.length > 0 && (
    <ul className="divide-y rounded-md border">
      {comments.map((comment) => (
        <li key={comment.id} className="space-y-1 px-4 py-3 text-sm">
          <p>{comment.body}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(comment.createdAt).toLocaleString()}
          </p>
        </li>
      ))}
    </ul>
  )}

  <form className="space-y-2" onSubmit={handleCommentSubmit}>
    <label className="text-sm font-medium" htmlFor="comment-body">
      新增评论
    </label>
    <Input
      id="comment-body"
      value={commentBody}
      placeholder="写下评论"
      onChange={(event) => setCommentBody(event.target.value)}
    />

    {commentMutation.isError && (
      <p className="text-sm text-destructive">
        发送失败：
        {commentMutation.error instanceof Error
          ? commentMutation.error.message
          : "未知错误"}
      </p>
    )}

    <Button
      type="submit"
      disabled={commentMutation.isPending || commentBody.trim().length === 0}
    >
      {commentMutation.isPending ? "发送中..." : "发送"}
    </Button>
  </form>
</section>
```

`handleCommentSubmit` 会先去掉首尾空格。结果是空字符串时直接返回，不会调用 `addComment`。发送按钮在正文为空或请求进行中时也是禁用的。成功后清空输入框，并让 `["comments", id]` 重新请求，新评论会出现在列表里。

验证这三件事：

1. 打开 `/tasks/1`，能看到已有的两条评论。打开 `/tasks/2`，显示「还没有评论」。
2. 输入几个空格后点发送，地址栏和评论列表都不变。输入文字再发送，输入框清空，新评论立刻出现。
3. 刷新页面，新评论还在。停掉再重新运行 `npm run dev` 后，新评论消失，只剩下 mock 里写死的那两条。


## 第 11 步：Zustand 管界面状态 ✅

要做的事：

1. 建一个 store，只放三件事：侧边栏是否展开、任务状态筛选（全部 / 未完成 / 已完成）、主题（`light` / `dark`）。
2. 侧边栏按钮只改 store。筛选条件传给 `listTasks`，并进入对应的 `queryKey`。
3. 筛选不要写进 URL。搜索词、页码、排序仍然只来自 URL。

完成标准：收起侧边栏、切换筛选，再在四个页面之间跳转，这些选择还在。点浏览器刷新之前它们可以丢，持久化是下一步的事。

这一步先装 Zustand，再建一个只放界面状态的 store。筛选进任务查询，不进地址栏。

```bash
cd my-webs/demos/mini-webs/task-spa
npm install zustand
mkdir -p src/stores
```

新建 `src/stores/uiStore.ts`：

```ts
import { create } from "zustand";
import type { TaskStatusFilter } from "@/types";

type Theme = "light" | "dark";

interface UiState {
  sidebarOpen: boolean;
  status: TaskStatusFilter;
  theme: Theme;
  toggleSidebar: () => void;
  setStatus: (status: TaskStatusFilter) => void;
  toggleTheme: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  status: "all",
  theme: "light",
  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setStatus: (status) => set({ status }),
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
}));
```

`src/layouts/AppLayout.tsx` 改成从 store 读侧边栏和主题。主题只给根节点加或去掉 `dark`，先不做本地持久化。

```tsx
import { useEffect } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/stores/uiStore";

const navItems = [
  { to: "/tasks", label: "Tasks", end: true },
  { to: "/tasks/1", label: "Task Detail" },
  { to: "/projects", label: "Projects" },
  { to: "/settings", label: "Settings" },
];

export function AppLayout() {
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="flex min-h-screen">
      {sidebarOpen && (
        <aside className="w-56 border-r p-4">
          <div className="mb-6 text-lg font-bold">Task SPA</div>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground font-medium"
                      : "text-muted-foreground hover:bg-muted"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>
      )}

      <main className="flex-1 p-6">
        <div className="mb-4 flex gap-2">
          <Button type="button" variant="outline" onClick={toggleSidebar}>
            {sidebarOpen ? "收起侧边栏" : "展开侧边栏"}
          </Button>
          <Button type="button" variant="outline" onClick={toggleTheme}>
            {theme === "light" ? "切换深色" : "切换浅色"}
          </Button>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
```

`src/pages/TasksPage.tsx` 里，筛选只从 store 读取。`queryKey` 和 `listTasks` 都带上 `status`，地址栏仍然只有 `q`、`page`、`sort`。

```tsx
import { useUiStore } from "@/stores/uiStore";
import type { TaskStatusFilter } from "@/types";
```

```tsx
const status = useUiStore((state) => state.status);
const setStatus = useUiStore((state) => state.setStatus);
```

查询改成：

```tsx
useQuery({
  queryKey: ["tasks", { q, page, sort, status }],
  queryFn: () =>
    listTasks({
      q,
      page,
      pageSize: PAGE_SIZE,
      sortBy: sort === "title" ? "title" : "createdAt",
      sortDir: sort === "title" ? "asc" : "desc",
      status,
    }),
});
```

排序下拉框旁边加一个筛选框。切换筛选时把页码重置为 1，这个 `page` 仍然写在 URL 里，`status` 不写进去：

```tsx
<select
  aria-label="完成状态"
  className="h-9 rounded-md border bg-background px-3 text-sm"
  value={status}
  onChange={(event) => {
    setStatus(event.target.value as TaskStatusFilter);
    updateParams({ page: 1 });
  }}
>
  <option value="all">全部</option>
  <option value="active">未完成</option>
  <option value="completed">已完成</option>
</select>
```

验证这三件事：

1. 选「已完成」，地址栏里没有 `status`。刷新页面后筛选回到「全部」，这是这一步的预期。
2. 收起侧边栏、切到深色，再依次打开任务详情、项目和设置，侧边栏和主题保持不变。
3. 在 Devtools 里看任务查询的 key，里面有 `status`，和 `q`、`page`、`sort` 放在一起。


## 第 12 步：设置页和 `useLocalStorage` ✅

要做的事：

1. `/settings` 提供主题切换和通知开关。通知开关可以只存不用，用来证明布尔值也能持久化。
2. 写 `useLocalStorage(key, initialValue)`。主题通过它写入 `localStorage`。
3. 应用启动时读出主题，给根节点加上对应的 class，让 Tailwind 的 `dark:` 生效。设置页和顶栏切换主题，效果要一致。

完成标准：选深色，刷新页面，仍然是深色。换浏览器配置文件或清空该 key 后，回到默认浅色。

主题继续放在 Zustand 里，这样顶栏和设置页改的是同一份状态。`useLocalStorage` 负责把它写进 `localStorage`，并在启动时读回来。通知开关只用这个 Hook，不进 store。

新建 `src/hooks/useLocalStorage.ts`：

```ts
import { useCallback, useState } from "react";

function readStoredValue<T>(key: string, initialValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return initialValue;
    return JSON.parse(raw) as T;
  } catch {
    return initialValue;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => readStoredValue(key, initialValue));

  const setStoredValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (prev: T) => T)(prev) : next;
        localStorage.setItem(key, JSON.stringify(resolved));
        return resolved;
      });
    },
    [key],
  );

  return [value, setStoredValue] as const;
}
```

`src/stores/uiStore.ts` 启动时先读出主题，并加上 `setTheme`。存储格式要和 Hook 一样，是 JSON 字符串 `"dark"` 或 `"light"`。

```ts
import { create } from "zustand";
import type { TaskStatusFilter } from "@/types";

export type Theme = "light" | "dark";
export const THEME_STORAGE_KEY = "theme";

function readTheme(): Theme {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === null) return "light";
    return JSON.parse(raw) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

interface UiState {
  sidebarOpen: boolean;
  status: TaskStatusFilter;
  theme: Theme;
  toggleSidebar: () => void;
  setStatus: (status: TaskStatusFilter) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  status: "all",
  theme: readTheme(),
  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setStatus: (status) => set({ status }),
  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
}));
```

`AppLayout` 里现有的 `useEffect` 改成同时改 `dark` class 和本地存储：

```tsx
import { THEME_STORAGE_KEY, useUiStore } from "@/stores/uiStore";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Theme } from "@/stores/uiStore";

const theme = useUiStore((state) => state.theme);
const [, setStoredTheme] = useLocalStorage<Theme>(THEME_STORAGE_KEY, "light");

useEffect(() => {
  document.documentElement.classList.toggle("dark", theme === "dark");
  setStoredTheme(theme);
}, [theme, setStoredTheme]);
```

`src/pages/SettingsPage.tsx`：

```tsx
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useUiStore } from "@/stores/uiStore";

export function SettingsPage() {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const [notifications, setNotifications] = useLocalStorage("notifications", false);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">用户设置</h1>

      <section className="space-y-2">
        <h2 className="text-sm font-medium">主题</h2>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={theme === "light" ? "default" : "outline"}
            onClick={() => setTheme("light")}
          >
            浅色
          </Button>
          <Button
            type="button"
            variant={theme === "dark" ? "default" : "outline"}
            onClick={() => setTheme("dark")}
          >
            深色
          </Button>
        </div>
      </section>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={notifications}
          onChange={(event) => setNotifications(event.target.checked)}
        />
        开启通知
      </label>
    </div>
  );
}
```

顶栏的「切换深色」和设置页的按钮都调用 store，所以两边会一起变。只有主题变化时，`AppLayout` 的 effect 才把它写入 `localStorage`。侧边栏和筛选仍然只在内存里，刷新后会回到默认值。

验证这三件事：

1. 在设置页选深色，顶栏按钮立刻变成「切换浅色」。刷新后页面仍是深色。
2. 用顶栏切回浅色，再打开设置页，浅色按钮是选中状态。刷新后仍是浅色。
3. 勾选通知后刷新，勾选还在。在开发者工具里删掉 `theme` 和 `notifications` 两个 key，刷新后回到浅色，通知也是关闭的。


## 第 13 步：`useKeyboardShortcut` ✅

要做的事：

1. 写 `useKeyboardShortcut(combo, handler)`。组合键至少支持 `mod+k`，`mod` 在 macOS 上是 Meta，在其他系统上是 Ctrl。
2. 按下后打开一个搜索对话框（可用 shadcn 的 dialog），聚焦输入框。
3. 这个搜索与 `/tasks` 的 `q` 共用同一套防抖和 URL 逻辑。在其他页面按快捷键时，跳到 `/tasks?q=...`。
4. 在输入框、文本域里按 `Ctrl+K` 不要误触发。组件卸载时移除监听。

完成标准：在列表页和设置页都能用快捷键打开搜索。在详情页的评论框里打字时不会被抢走。


快捷键搜索要和任务列表共用地址栏里的 `q`。先装对话框，再改现有的防抖 Hook，让它无论当前在哪个页面，最后都写到 `/tasks`。

在 `task-spa` 目录执行：

```bash
cd my-webs/demos/mini-webs/task-spa
npx shadcn@latest add dialog
```

把 `src/hooks/useDebounceSearch.ts` 的写入目标从「当前页面」改成 `/tasks`。列表页原有的排序参数会保留，`page` 仍然重置。

```ts
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export function useDebounceSearch(delay: number = 300) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const [inputValue, setInputValue] = useState(urlQuery);

  useEffect(() => {
    setInputValue(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (inputValue === urlQuery) return;

    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (inputValue.trim()) next.set("q", inputValue);
      else next.delete("q");
      next.delete("page");
      const search = next.toString();
      navigate(search ? `/tasks?${search}` : "/tasks");
    }, delay);

    return () => clearTimeout(timer);
  }, [inputValue, urlQuery, delay, navigate, searchParams]);

  return {
    inputValue,
    setInputValue,
    debouncedQuery: urlQuery,
  };
}
```

新建 `src/hooks/useKeyboardShortcut.ts`。`mod` 在 macOS 上对应 `metaKey`，在其他系统上对应 `ctrlKey`。焦点在输入框、文本域或可编辑元素上时直接返回。`useEffect` 的清理函数会在组件卸载时移除监听。

```ts
import { useEffect } from "react";

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

function matchesCombo(event: KeyboardEvent, combo: string) {
  const parts = combo.toLowerCase().split("+");
  const key = parts[parts.length - 1];
  const wantsMod = parts.includes("mod");
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  const modPressed = isMac ? event.metaKey : event.ctrlKey;
  return wantsMod === modPressed && event.key.toLowerCase() === key;
}

export function useKeyboardShortcut(combo: string, handler: () => void) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (isTypingTarget(event.target)) return;
      if (!matchesCombo(event, combo)) return;
      event.preventDefault();
      handler();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [combo, handler]);
}
```

新建 `src/components/SearchDialog.tsx`。它和任务列表使用同一个 `useDebounceSearch`，所以停止输入约 300 毫秒后才会改 `q`。

```tsx
import { useCallback, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useDebounceSearch } from "@/hooks/useDebounceSearch";
import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";

export function SearchDialog() {
  const [open, setOpen] = useState(false);
  const { inputValue, setInputValue } = useDebounceSearch();

  const toggle = useCallback(() => {
    setOpen((value) => !value);
  }, []);

  useKeyboardShortcut("mod+k", toggle);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>搜索任务</DialogTitle>
        </DialogHeader>
        <Input
          autoFocus
          placeholder="搜索任务标题..."
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
        />
      </DialogContent>
    </Dialog>
  );
}
```

在 `AppLayout` 的最外层 `div` 里挂一次，四个页面就都能用：

```tsx
import { SearchDialog } from "@/components/SearchDialog";

// return 里，最外层 <div> 的末尾
<SearchDialog />
```

验证这四件事：

1. 在 `/tasks` 和 `/settings` 按 `Cmd+K`（非 macOS 用 `Ctrl+K`），对话框打开并且输入框获得焦点。
2. 停手约 300 毫秒后，地址变成 `/tasks?q=...`，列表只请求一次。
3. 在详情页的评论框里按 `Cmd+K`，对话框不打开。
4. 关掉对话框或离开页面后，快捷键监听被移除，不会重复触发。

## 第 14 步：项目看板和拖拽排序

要做的事：

1. `/projects` 用 `useQuery` 取项目和任务，按 `projectId` 分成列。
2. 列内按 `order` 排列。用 `@dnd-kit` 做列内拖拽。
3. 放下时调用 `reorderTasks`，并用乐观更新先改缓存，失败时回滚并提示。

完成标准：拖动后顺序立即变化，刷新后顺序仍保持。断网或让 mock 失败时，顺序回到拖动之前。

这一步只做列内排序。先安装拖拽库，看板数据单独用一个查询键，避免和任务列表的分页查询混在一起。

在 `task-spa` 目录执行：

```bash
cd my-webs/demos/mini-webs/task-spa
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

把 `src/pages/ProjectsPage.tsx` 换成下面的实现。每列按 `order` 排列，拖出当前列就忽略。放下时先改缓存，请求失败再把缓存设回去。

```tsx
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
```

`listTasks` 默认会按创建时间排序，所以列里要再按 `order` 排一次。查询键用 `["tasks", "board"]`，一次取出全部任务，不走列表页的分页参数。

验证这三件事：

1. 在同一列里拖动一张卡片，松手后顺序立刻变化。刷新 `/projects`，顺序还在。
2. 把卡片拖向另一列，松手后顺序不变。
3. 在 `reorderTasks` 开头临时加上 `throw new Error("排序失败");`。拖动时顺序会先变化，请求失败后回到拖动之前，并显示「排序失败」。验证完删掉这行。

