import { useQuery } from "@tanstack/react-query"
import { useOutletContext } from "react-router-dom"
import { getUserRepos } from "@/api/github"
import { RepoCard } from "@/components/RepoCard"
import type { GitHubUser } from "@/types/github"

export function UserOverviewPage() {
  const user = useOutletContext<GitHubUser>()

  const { data: repos = [], isPending } = useQuery({
    queryKey: ["user", user.login, "repos", "recent"],
    queryFn: () => getUserRepos(user.login, { page: 1, perPage: 6, sort: "updated" }),
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        {user.company && <span>公司：{user.company}</span>}
        {user.location && <span>地区：{user.location}</span>}
      </div>

      <h2 className="text-lg font-semibold">最近更新的仓库</h2>
      {isPending && <p className="text-sm text-muted-foreground">加载中...</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {repos.map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>
    </div>
  )
}
