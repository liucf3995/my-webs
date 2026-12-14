import { useEffect, useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useSearchParams } from "react-router-dom"
import { searchRepos } from "@/api/github"
import { RepoCard } from "@/components/RepoCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useDebounce } from "@/hooks/useDebounce"

const PAGE_SIZE = 10
const LANGUAGES = ["TypeScript", "JavaScript", "Go", "Rust", "Python"]
type Sort = "best" | "stars" | "updated"

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get("q") ?? ""
  const sort: Sort = searchParams.get("sort") === "stars" || searchParams.get("sort") === "updated"
    ? searchParams.get("sort") as Sort
    : "best"
  const lang = searchParams.get("lang") ?? ""
  const rawPage = Number(searchParams.get("page"))
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1

  const [inputValue, setInputValue] = useState(q)
  const debounced = useDebounce(inputValue, 300)

  useEffect(() => {
    setInputValue(q)
  }, [q])

  useEffect(() => {
    const nextQuery = debounced.trim()
    if (nextQuery === q) return
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (nextQuery) next.set("q", nextQuery)
      else next.delete("q")
      next.delete("page")
      return next
    })
  }, [debounced, q, setSearchParams])

  const keyword = q.trim()
  const githubQ = [keyword || "stars:>50000", lang ? `language:${lang}` : ""]
    .filter(Boolean)
    .join(" ")

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["repos", "search", { q: githubQ, sort, page }],
    queryFn: () =>
      searchRepos({
        q: githubQ,
        page,
        perPage: PAGE_SIZE,
        sort: sort === "best" ? undefined : sort,
      }),
    placeholderData: keepPreviousData,
  })

  const total = Math.min(data?.total_count ?? 0, 1000)
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  function updateParams(patch: { sort?: Sort; lang?: string; page?: number }) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (patch.sort !== undefined) {
        if (patch.sort === "best") next.delete("sort")
        else next.set("sort", patch.sort)
      }
      if (patch.lang !== undefined) {
        if (patch.lang) next.set("lang", patch.lang)
        else next.delete("lang")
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
      <h2 className="text-xl font-semibold">仓库搜索</h2>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          className="max-w-sm"
          placeholder="搜索仓库，留空则看热门仓库"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
        />
        <select
          aria-label="排序"
          className="h-8 rounded-lg border bg-background px-2 text-sm"
          value={sort}
          onChange={(event) => updateParams({ sort: event.target.value as Sort, page: 1 })}
        >
          <option value="best">最佳匹配</option>
          <option value="stars">Star 数</option>
          <option value="updated">最近更新</option>
        </select>
        <select
          aria-label="语言"
          className="h-8 rounded-lg border bg-background px-2 text-sm"
          value={lang}
          onChange={(event) => updateParams({ lang: event.target.value, page: 1 })}
        >
          <option value="">全部语言</option>
          {LANGUAGES.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      {!keyword && (
        <p className="text-sm text-muted-foreground">当前展示 Star 超过 50000 的仓库。</p>
      )}
      {isPending && <p className="text-sm text-muted-foreground">加载中...</p>}
      {isError && (
        <p className="text-sm text-destructive">
          加载失败：{error instanceof Error ? error.message : "未知错误"}
        </p>
      )}
      {!isPending && !isError && data?.items.length === 0 && (
        <p className="text-sm text-muted-foreground">没有匹配的仓库</p>
      )}

      <div className={isFetching && !isPending ? "space-y-3 opacity-60" : "space-y-3"}>
        {data?.items.map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          第 {page} / {totalPages} 页，共 {total} 条
        </span>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={page <= 1}
            onClick={() => updateParams({ page: page - 1 })}
          >
            上一页
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => updateParams({ page: page + 1 })}
          >
            下一页
          </Button>
        </div>
      </div>
    </div>
  )
}
