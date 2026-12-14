import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import type { GitHubRepo } from "@/types/github"

export function RepoCard({ repo }: { repo: GitHubRepo }) {
  return (
    <article className="space-y-2 rounded-lg border p-4">
      <h3 className="font-medium">
        <Link to={`/users/${repo.owner.login}`} className="text-muted-foreground hover:underline">
          {repo.owner.login}
        </Link>
        <span className="text-muted-foreground"> / </span>
        <Link to={`/repos/${repo.owner.login}/${repo.name}`} className="hover:underline">
          {repo.name}
        </Link>
      </h3>
      {repo.description && (
        <p className="text-sm text-muted-foreground">{repo.description}</p>
      )}
      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        {repo.language && <Badge variant="secondary">{repo.language}</Badge>}
        <span>Star {repo.stargazers_count.toLocaleString()}</span>
        <span>更新于 {new Date(repo.updated_at).toLocaleDateString()}</span>
      </div>
    </article>
  )
}
