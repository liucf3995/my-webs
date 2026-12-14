import { useQuery } from "@tanstack/react-query"
import { useOutletContext, useParams } from "react-router-dom"
import { GitHubApiError, getRepoReadme } from "@/api/github"
import { MarkdownView } from "@/components/MarkdownView"
import type { GitHubRepo } from "@/types/github"

export function RepoReadmePage() {
  const { owner = "", repo = "" } = useParams()
  const repoInfo = useOutletContext<GitHubRepo>()

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["readme", owner, repo],
    queryFn: () => getRepoReadme(owner, repo),
    enabled: owner.length > 0 && repo.length > 0,
  })

  if (isPending) {
    return <p className="text-sm text-muted-foreground">正在加载 README...</p>
  }

  if (isError) {
    if (error instanceof GitHubApiError && error.status === 404) {
      return <p className="text-sm text-muted-foreground">该仓库没有 README</p>
    }
    return (
      <p className="text-sm text-destructive">
        加载失败：{error instanceof Error ? error.message : "未知错误"}
      </p>
    )
  }

  if (!data) {
    return <p className="text-sm text-muted-foreground">该仓库没有 README</p>
  }

  const rawBase = `https://raw.githubusercontent.com/${owner}/${repo}/${repoInfo.default_branch}`

  return <MarkdownView markdown={data} rawBase={rawBase} />
}
