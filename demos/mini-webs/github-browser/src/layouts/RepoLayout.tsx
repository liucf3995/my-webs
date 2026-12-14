import { useQuery } from "@tanstack/react-query"
import { Link, NavLink, Outlet, useParams } from "react-router-dom"
import { GitHubApiError, getRepo } from "@/api/github"
import { Badge } from "@/components/ui/badge"
import type { GitHubRepo } from "@/types/github"

export function RepoLayout() {
  const { owner = "", repo = "" } = useParams()

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["repo", owner, repo],
    queryFn: () => getRepo(owner, repo),
    enabled: owner.length > 0 && repo.length > 0,
  })

  if (isPending) {
    return <p className="text-sm text-muted-foreground">正在加载仓库...</p>
  }

  if (isError) {
    const missing = error instanceof GitHubApiError && error.status === 404
    return (
      <p className="text-sm text-destructive">
        {missing
          ? `找不到仓库 ${owner}/${repo}`
          : `加载失败：${error instanceof Error ? error.message : "未知错误"}`}
      </p>
    )
  }

  if (!data) return null

  return (
    <section className="space-y-4">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">
          <Link to={`/users/${owner}`} className="hover:underline">
            {owner}
          </Link>
          <span className="text-muted-foreground"> / </span>
          <span>{repo}</span>
        </h1>
        {data.description && (
          <p className="text-sm text-muted-foreground">{data.description}</p>
        )}
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <span>Star {data.stargazers_count.toLocaleString()}</span>
          <span>Fork {data.forks_count.toLocaleString()}</span>
          <span>Watch {data.subscribers_count.toLocaleString()}</span>
          <span>分支 {data.default_branch}</span>
        </div>
        {data.topics.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {data.topics.map((topic) => (
              <Badge key={topic} variant="secondary">{topic}</Badge>
            ))}
          </div>
        )}
      </div>

      <nav className="flex gap-4 border-b pb-2 text-sm">
        <NavLink
          to={`/repos/${owner}/${repo}`}
          end
          className={({ isActive }) => (isActive ? "underline" : "text-muted-foreground")}
        >
          README
        </NavLink>
        <NavLink
          to={`/repos/${owner}/${repo}/issues`}
          className={({ isActive }) => (isActive ? "underline" : "text-muted-foreground")}
        >
          Issues
        </NavLink>
      </nav>

      <Outlet context={data satisfies GitHubRepo} />
    </section>
  )
}
