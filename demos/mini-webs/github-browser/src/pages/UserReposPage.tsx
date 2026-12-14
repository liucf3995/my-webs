import { useState } from "react"
import { useInfiniteQuery } from "@tanstack/react-query"
import { useParams } from "react-router-dom"
import { getUserRepos } from "@/api/github"
import { RepoCard } from "@/components/RepoCard"
import { Button } from "@/components/ui/button"
import { useIntersection } from "@/hooks/useIntersection"

const PER_PAGE = 15
type RepoSort = "updated" | "created" | "full_name"

export function UserReposPage() {
  const { username = "" } = useParams()
  const [sort, setSort] = useState<RepoSort>("updated")

  const {
    data,
    isPending,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["user", username, "repos", { sort }],
    queryFn: ({ pageParam }) =>
      getUserRepos(username, { page: pageParam, perPage: PER_PAGE, sort }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PER_PAGE ? allPages.length + 1 : undefined,
    enabled: username.length > 0,
  })

  const sentinelRef = useIntersection(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, Boolean(hasNextPage))

  const repos = data?.pages.flat() ?? []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">全部仓库（已加载 {repos.length}）</h2>
        <select
          aria-label="排序"
          className="h-8 rounded-lg border bg-background px-2 text-sm"
          value={sort}
          onChange={(e) => setSort(e.target.value as RepoSort)}
        >
          <option value="updated">最近更新</option>
          <option value="created">创建时间</option>
          <option value="full_name">名称</option>
        </select>
      </div>

      {isPending && <p className="text-sm text-muted-foreground">加载中...</p>}

      {isError && (
        <p className="text-sm text-destructive">
          加载失败：{error instanceof Error ? error.message : "未知错误"}
        </p>
      )}

      <div className="space-y-3">
        {repos.map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>

      {/* 无限滚动哨兵 + 兜底按钮 */}
      <div ref={sentinelRef} className="flex justify-center py-4">
        {isFetchingNextPage && (
          <p className="text-sm text-muted-foreground">正在加载下一页...</p>
        )}
        {!isFetchingNextPage && hasNextPage && (
          <Button type="button" variant="outline" onClick={() => fetchNextPage()}>
            加载更多
          </Button>
        )}
        {!isPending && !hasNextPage && repos.length > 0 && (
          <p className="text-sm text-muted-foreground">已经到底了</p>
        )}
      </div>
    </div>
  )
}
