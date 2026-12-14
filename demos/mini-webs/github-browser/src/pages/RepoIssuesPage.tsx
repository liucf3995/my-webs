import { useQuery } from "@tanstack/react-query"
import { useParams, useSearchParams } from "react-router-dom"
import { getRepoIssues } from "@/api/github"
import { Button } from "@/components/ui/button"

const PAGE_SIZE = 10
type IssueState = "open" | "closed"

export function RepoIssuesPage() {
  const { owner = "", repo = "" } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const state: IssueState = searchParams.get("state") === "closed" ? "closed" : "open"
  const rawPage = Number(searchParams.get("page"))
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1

  const { data = [], isPending, isError, error } = useQuery({
    queryKey: ["issues", owner, repo, { state, page }],
    queryFn: () => getRepoIssues(owner, repo, { state, page, perPage: PAGE_SIZE }),
    enabled: owner.length > 0 && repo.length > 0,
  })

  function updateParams(patch: { state?: IssueState; page?: number }) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (patch.state !== undefined) {
        if (patch.state === "open") next.delete("state")
        else next.set("state", patch.state)
      }
      if (patch.page !== undefined) {
        if (patch.page > 1) next.set("page", String(patch.page))
        else next.delete("page")
      }
      return next
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Issues</h2>
        <select
          aria-label="状态"
          className="h-8 rounded-lg border bg-background px-2 text-sm"
          value={state}
          onChange={(event) =>
            updateParams({ state: event.target.value as IssueState, page: 1 })
          }
        >
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {isPending && <p className="text-sm text-muted-foreground">加载中...</p>}
      {isError && (
        <p className="text-sm text-destructive">
          加载失败：{error instanceof Error ? error.message : "未知错误"}
        </p>
      )}
      {!isPending && !isError && data.length === 0 && (
        <p className="text-sm text-muted-foreground">没有 Issue</p>
      )}

      <ul className="divide-y rounded-lg border">
        {data.map((issue) => (
          <li key={issue.id} className="space-y-1 px-4 py-3 text-sm">
            <a href={issue.html_url} target="_blank" rel="noreferrer" className="font-medium hover:underline">
              #{issue.number} {issue.title}
            </a>
            <p className="text-xs text-muted-foreground">
              {issue.user?.login ?? "unknown"} · {issue.comments} 条评论 ·{" "}
              {new Date(issue.created_at).toLocaleDateString()}
            </p>
          </li>
        ))}
      </ul>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" disabled={page <= 1} onClick={() => updateParams({ page: page - 1 })}>
          上一页
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={data.length < PAGE_SIZE}
          onClick={() => updateParams({ page: page + 1 })}
        >
          下一页
        </Button>
      </div>
    </div>
  )
}
