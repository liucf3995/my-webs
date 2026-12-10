import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listProjects, listTasks } from "@/api/mock";
import { useDebounceSearch } from "@/hooks/useDebounceSearch";
import { useUiStore } from "@/stores/uiStore";
import type { TaskStatusFilter } from "@/types";


const PAGE_SIZE = 10;
type UrlSort = "created" | "title";


export function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { inputValue, setInputValue, debouncedQuery: q } = useDebounceSearch();
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const sort: UrlSort = searchParams.get("sort") === "title" ? "title" : "created";
  const status = useUiStore((state) => state.status);
  const setStatus = useUiStore((state) => state.setStatus);
  const {
    data: taskResult,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ['tasks', { q, page, sort, status }],
    queryFn: () => listTasks({
      q,
      page,
      pageSize: PAGE_SIZE,
      sortBy: sort === "title" ? "title" : "createdAt",
      sortDir: sort === "title" ? "asc" : "desc",
      status,
    }),
  });

  const {
    data: projects,
  } = useQuery({
    queryKey: ['projects'],
    queryFn: () => listProjects(),
  });

  const tasks = taskResult?.items ?? [];
  const total = taskResult?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const projectMap = new Map(projects?.map((p) => [p.id, p.name]) ?? []);

  function updateParams(patch: { q?: string, page?: number, sort?: UrlSort }) {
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
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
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
                className={`rounded-full px-2.5 py-0.5 text-xs ${task.completed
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
