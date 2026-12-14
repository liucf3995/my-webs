import { useQuery } from "@tanstack/react-query"
import { NavLink, Outlet, useParams } from "react-router-dom"
import { GitHubApiError, getUser } from "@/api/github"
import type { GitHubUser } from "@/types/github"

export function UserLayout() {
  const { username = "" } = useParams()

  const { data: user, isPending, isError, error } = useQuery({
    queryKey: ["user", username],
    queryFn: () => getUser(username),
    enabled: username.length > 0,
  })

  if (isPending) {
    return <p className="text-sm text-muted-foreground">正在加载用户信息...</p>
  }

  if (isError) {
    const is404 = error instanceof GitHubApiError && error.status === 404
    return (
      <p className="text-sm text-destructive">
        {is404
          ? `找不到用户「${username}」`
          : `加载失败：${error instanceof Error ? error.message : "未知错误"}`}
      </p>
    )
  }

  if (!user) return null

  const blogHref =
    user.blog && !/^https?:\/\//i.test(user.blog)
      ? `https://${user.blog}`
      : user.blog

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start gap-4 rounded-lg border p-4">
        <img
          src={user.avatar_url}
          alt={user.login}
          className="h-20 w-20 rounded-full border"
        />
        <div className="space-y-1">
          <div className="flex items-baseline gap-2">
            <h1 className="text-2xl font-bold">{user.name ?? user.login}</h1>
            <span className="text-sm text-muted-foreground">@{user.login}</span>
          </div>
          {user.bio && <p className="text-sm text-muted-foreground">{user.bio}</p>}
          <div className="flex flex-wrap gap-4 pt-1 text-xs text-muted-foreground">
            <span>Followers: {user.followers.toLocaleString()}</span>
            <span>Following: {user.following.toLocaleString()}</span>
            <span>公开仓库: {user.public_repos}</span>
            {blogHref && (
              <a
                href={blogHref}
                target="_blank"
                rel="noreferrer"
                className="text-foreground underline"
              >
                {user.blog}
              </a>
            )}
          </div>
        </div>
      </div>

      <nav className="flex gap-4 border-b pb-2 text-sm">
        <NavLink
          to={`/users/${username}`}
          end
          className={({ isActive }) =>
            isActive ? "font-medium text-foreground underline" : "text-muted-foreground"
          }
        >
          概览
        </NavLink>
        <NavLink
          to={`/users/${username}/repos`}
          className={({ isActive }) =>
            isActive ? "font-medium text-foreground underline" : "text-muted-foreground"
          }
        >
          仓库列表
        </NavLink>
      </nav>

      <Outlet context={user satisfies GitHubUser} />
    </section>
  )
}
