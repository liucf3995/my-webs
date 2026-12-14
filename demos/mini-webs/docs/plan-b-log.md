
## 二、分步实现计划

按顺序推进，每一步自测通过后再进下一步。

### 第 1 步：初始化项目与基础工具链 ✅

要做的事：
1. 在 `demos/mini-webs` 下创建 Vite + `react-ts` 项目 `github-browser`。
2. 锁定 React 18，安装 `react-router-dom@6`、`@tanstack/react-query`、`@tanstack/react-query-devtools`。
3. 装好 Tailwind CSS v4、路径别名 `@/*`（注意 TypeScript 7 不要写 `baseUrl`）和 shadcn/ui（先加 `button`、`input`、`card`、`badge`）。
4. 在 `main.tsx` 配置 `QueryClient`（`staleTime: 5 * 60 * 1000`、`refetchOnWindowFocus: false`、`retry: false`）。

完成标准：`pnpm dev` 和 `pnpm exec tsc --noEmit` 通过，页面能渲染一个 shadcn `Button` 和 `Input`。

创建项目时，代码检查选 Oxlint，Vite DevTools 选 No。

```bash
cd my-webs/demos/mini-webs

pnpm create vite github-browser --template react-ts

cd github-browser
pnpm install
pnpm add react@18 react-dom@18
pnpm add -D @types/react@18 @types/react-dom@18
pnpm add react-router-dom@6
pnpm add @tanstack/react-query
pnpm add -D @tanstack/react-query-devtools
pnpm add tailwindcss @tailwindcss/vite
```

`react-router-dom@6` 装完后如果出现 `2 vulnerabilities`，先不用管，不要执行 `npm audit fix --force`。

装完 Tailwind 后改这三个文件，再初始化 shadcn。`@types/node` 模板里已经有。TypeScript 7 只写 `paths`，不要写 `baseUrl`。`shadcn init` 如果提问，直接回车。

`vite.config.ts`：

```ts
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
})
```

`tsconfig.json` 和 `tsconfig.app.json` 的 `compilerOptions` 里都加上，不要加 `baseUrl`：

```json
"paths": {
  "@/*": ["./src/*"]
}
```

`src/index.css` 先换成：

```css
@import "tailwindcss";
```

然后执行：

```bash
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button input card badge
```

如果 `init` 往 tsconfig 里写入了 `baseUrl`，删掉那一行。

`src/main.tsx`：

```tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import "./index.css"
import App from "./App.tsx"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
})

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
)
```

`src/App.tsx` 先只放一个按钮和一个输入框，并删掉模板自带的 `App.css` 引用：

```tsx
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

function App() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-8">
      <h1 className="text-2xl font-bold">GitHub Browser</h1>
      <Input placeholder="搜索仓库" />
      <Button>搜索</Button>
    </main>
  )
}

export default App
```

验证：

```bash
pnpm exec tsc --noEmit
pnpm dev
```

页面显示标题、输入框和按钮。右下角能看到 TanStack Query 的图标。

### 第 2 步：搭建多层嵌套路由骨架 ✅

要做的事：
1. 建好 `AppLayout`、`UserLayout`、`RepoLayout` 三个布局组件，各自包含 `<NavLink>` 和 `<Outlet />`。
2. 建好 5 个占位页面：`SearchPage`、`UserOverviewPage`、`UserReposPage`、`RepoReadmePage`、`RepoIssuesPage`。
3. 在 `App.tsx` 注册完整嵌套路由，`/` 重定向到 `/search`，加一个 `*` 兜底 404 页面。
4. `AppLayout` 顶栏放几个快捷示例链接（如 `/users/facebook`、`/repos/facebook/react`）方便调试。

完成标准：
- 访问 `/users/facebook` 和 `/users/facebook/repos` 时，`UserLayout` 保持显示，只有下面的 Tab 内容切换。
- 访问 `/repos/facebook/react` 和 `/repos/facebook/react/issues` 同理。


这一步不用再装依赖，`react-router-dom@6` 已经装过。先建目录：

```bash
cd my-webs/demos/mini-webs/github-browser
mkdir -p src/layouts src/pages
```

`src/layouts/AppLayout.tsx` 是最外层，顶栏在所有页面都保留：

```tsx
import { NavLink, Outlet } from "react-router-dom"

const links = [
  { to: "/search", label: "搜索" },
  { to: "/users/facebook", label: "facebook" },
  { to: "/repos/facebook/react", label: "facebook/react" },
]

export function AppLayout() {
  return (
    <div className="min-h-screen">
      <header className="flex items-center gap-4 border-b px-6 py-3">
        <NavLink to="/search" className="font-semibold">
          GitHub Browser
        </NavLink>
        <nav className="flex gap-3 text-sm">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                isActive ? "text-foreground" : "text-muted-foreground"
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  )
}
```

`src/layouts/UserLayout.tsx` 套在用户相关的两条路由外面。切 Tab 时，这个外框不卸载，只有 `<Outlet />` 里的页面更换：

```tsx
import { NavLink, Outlet, useParams } from "react-router-dom"

export function UserLayout() {
  const { username = "" } = useParams()

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">用户：{username}</h1>
      <nav className="flex gap-3 text-sm">
        <NavLink
          to={`/users/${username}`}
          end
          className={({ isActive }) => (isActive ? "underline" : "text-muted-foreground")}
        >
          概览
        </NavLink>
        <NavLink
          to={`/users/${username}/repos`}
          className={({ isActive }) => (isActive ? "underline" : "text-muted-foreground")}
        >
          仓库
        </NavLink>
      </nav>
      <Outlet />
    </section>
  )
}
```

`src/layouts/RepoLayout.tsx`：

```tsx
import { NavLink, Outlet, useParams } from "react-router-dom"

export function RepoLayout() {
  const { owner = "", repo = "" } = useParams()

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">
        {owner}/{repo}
      </h1>
      <nav className="flex gap-3 text-sm">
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
      <Outlet />
    </section>
  )
}
```

五个占位页都只显示标题：

```tsx
// src/pages/SearchPage.tsx
export function SearchPage() {
  return <h2 className="text-xl font-semibold">仓库搜索</h2>
}
```

```tsx
// src/pages/UserOverviewPage.tsx
export function UserOverviewPage() {
  return <h2 className="text-xl font-semibold">用户概览</h2>
}
```

```tsx
// src/pages/UserReposPage.tsx
export function UserReposPage() {
  return <h2 className="text-xl font-semibold">用户仓库</h2>
}
```

```tsx
// src/pages/RepoReadmePage.tsx
export function RepoReadmePage() {
  return <h2 className="text-xl font-semibold">README</h2>
}
```

```tsx
// src/pages/RepoIssuesPage.tsx
export function RepoIssuesPage() {
  return <h2 className="text-xl font-semibold">Issues</h2>
}
```

```tsx
// src/pages/NotFoundPage.tsx
export function NotFoundPage() {
  return <h2 className="text-xl font-semibold">页面不存在</h2>
}
```

`src/App.tsx` 换成路由表。没有 `path` 的外层 `Route` 负责渲染 `AppLayout`，里面的子路由填进它的 `<Outlet />`：

```tsx
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { AppLayout } from "@/layouts/AppLayout"
import { RepoLayout } from "@/layouts/RepoLayout"
import { UserLayout } from "@/layouts/UserLayout"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { RepoIssuesPage } from "@/pages/RepoIssuesPage"
import { RepoReadmePage } from "@/pages/RepoReadmePage"
import { SearchPage } from "@/pages/SearchPage"
import { UserOverviewPage } from "@/pages/UserOverviewPage"
import { UserReposPage } from "@/pages/UserReposPage"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/search" replace />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/users/:username" element={<UserLayout />}>
            <Route index element={<UserOverviewPage />} />
            <Route path="repos" element={<UserReposPage />} />
          </Route>
          <Route path="/repos/:owner/:repo" element={<RepoLayout />}>
            <Route index element={<RepoReadmePage />} />
            <Route path="issues" element={<RepoIssuesPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
```

`index` 表示父路径本身：`/users/facebook` 渲染概览，`/users/facebook/repos` 渲染仓库列表。两个地址都先经过 `UserLayout`。仓库路由同理。`end` 让「概览」和「README」只在精确匹配时高亮，避免进入子页面时两个 Tab 一起亮。

验证：

1. 打开 `/`，地址变成 `/search`，顶栏还在。
2. 点顶栏的 `facebook`，标题是「用户：facebook」，内容是「用户概览」。再点「仓库」，标题不变，内容变成「用户仓库」。
3. 点 `facebook/react`，在 README 和 Issues 之间切换，`facebook/react` 这个标题保持不动。
4. 访问 `/nope`，顶栏仍在，内容是「页面不存在」。


### 第 3 步：定义类型与封装 `githubFetch` ✅

要做的事：
1. 在 `src/types/github.ts` 定义 `GitHubUser`、`GitHubRepo`、`SearchReposResponse`、`GitHubIssue`、`RateLimitInfo`。
2. 在 `src/api/github.ts` 实现 `githubFetch<T>(path, options)`：
   - 统一加 `Accept: application/vnd.github+json`。
   - 如果 `localStorage`（或环境变量）有 Token，自动带 `Authorization: Bearer ...`。
   - 解析响应头里的 `X-RateLimit-Remaining`、`X-RateLimit-Limit`、`X-RateLimit-Reset` 并通知监听器。
   - 针对 `404`（资源不存在）和 `403`/`429`（触发限流，附带重置时间）抛出带语义的 `GitHubApiError`。
3. 写出 `searchRepos`、`getUser`、`getUserRepos`、`getRepo`、`getRepoReadme`、`getRepoIssues` 六个函数。

完成标准：临时在页面里调用 `getUser("octocat")`，控制台能打印出头像、仓库数以及剩余限流配额。

这一步只加类型和请求封装，页面先用一个临时按钮验证。在 `github-browser` 目录执行：

```bash
mkdir -p src/types src/api
```

`src/types/github.ts` 只放后面页面会用到的字段：

```ts
export interface GitHubUser {
  login: string
  id: number
  avatar_url: string
  html_url: string
  name: string | null
  bio: string | null
  blog: string | null
  company: string | null
  location: string | null
  public_repos: number
  followers: number
  following: number
  created_at: string
}

export interface GitHubRepoOwner {
  login: string
  avatar_url: string
}

export interface GitHubRepo {
  id: number
  name: string
  full_name: string
  owner: GitHubRepoOwner
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  watchers_count: number
  open_issues_count: number
  updated_at: string
  default_branch: string
  topics: string[]
}

export interface SearchReposResponse {
  total_count: number
  incomplete_results: boolean
  items: GitHubRepo[]
}

export interface GitHubIssue {
  id: number
  number: number
  title: string
  state: "open" | "closed"
  html_url: string
  comments: number
  created_at: string
  user: { login: string } | null
  pull_request?: { url: string }
}

export interface RateLimitInfo {
  limit: number
  remaining: number
  reset: number
}
```

`reset` 是 Unix 秒。剩余次数用 `remaining`，上限用 `limit`。

`src/api/github.ts`：

```ts
import type {
  GitHubIssue,
  GitHubRepo,
  GitHubUser,
  RateLimitInfo,
  SearchReposResponse,
} from "@/types/github"

const API_BASE = "https://api.github.com"

export class GitHubApiError extends Error {
  status: number
  rateLimit: RateLimitInfo | null

  constructor(message: string, status: number, rateLimit: RateLimitInfo | null) {
    super(message)
    this.name = "GitHubApiError"
    this.status = status
    this.rateLimit = rateLimit
  }
}

type RateLimitListener = (info: RateLimitInfo) => void

const listeners = new Set<RateLimitListener>()
let latestRateLimit: RateLimitInfo | null = null

export function subscribeRateLimit(listener: RateLimitListener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getRateLimit() {
  return latestRateLimit
}

function readToken() {
  const stored = localStorage.getItem("github_token")
  if (stored) return stored
  const env = import.meta.env as ImportMetaEnv & { VITE_GITHUB_TOKEN?: string }
  return env.VITE_GITHUB_TOKEN ?? ""
}

function readRateLimit(headers: Headers): RateLimitInfo | null {
  const limit = headers.get("x-ratelimit-limit")
  const remaining = headers.get("x-ratelimit-remaining")
  const reset = headers.get("x-ratelimit-reset")
  if (limit == null || remaining == null || reset == null) return null
  return {
    limit: Number(limit),
    remaining: Number(remaining),
    reset: Number(reset),
  }
}

function notifyRateLimit(info: RateLimitInfo) {
  latestRateLimit = info
  listeners.forEach((listener) => listener(info))
}

export async function githubFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/vnd.github+json")
  }
  const token = readToken()
  if (token) headers.set("Authorization", `Bearer ${token}`)

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const rateLimit = readRateLimit(response.headers)
  if (rateLimit) notifyRateLimit(rateLimit)

  if (response.ok) {
    const contentType = response.headers.get("content-type") ?? ""
    if (contentType.includes("application/json")) {
      return response.json() as Promise<T>
    }
    return response.text() as Promise<T>
  }

  let message = response.statusText
  try {
    const body = (await response.json()) as { message?: string }
    if (body.message) message = body.message
  } catch {
    // 错误响应不一定是 JSON
  }

  if (response.status === 404) {
    throw new GitHubApiError("资源不存在", 404, rateLimit)
  }
  if (response.status === 403 || response.status === 429) {
    const resetAt = rateLimit
      ? new Date(rateLimit.reset * 1000).toLocaleString()
      : "未知时间"
    throw new GitHubApiError(`触发限流，重置时间：${resetAt}`, response.status, rateLimit)
  }
  throw new GitHubApiError(message, response.status, rateLimit)
}

export function searchRepos(params: {
  q: string
  sort?: "stars" | "updated"
  page?: number
  perPage?: number
}) {
  const search = new URLSearchParams({
    q: params.q,
    page: String(params.page ?? 1),
    per_page: String(params.perPage ?? 10),
  })
  if (params.sort) search.set("sort", params.sort)
  return githubFetch<SearchReposResponse>(`/search/repositories?${search}`)
}

export function getUser(username: string) {
  return githubFetch<GitHubUser>(`/users/${encodeURIComponent(username)}`)
}

export function getUserRepos(
  username: string,
  params: { page?: number; perPage?: number; sort?: "updated" | "created" | "full_name" } = {},
) {
  const search = new URLSearchParams({
    page: String(params.page ?? 1),
    per_page: String(params.perPage ?? 15),
    sort: params.sort ?? "updated",
  })
  return githubFetch<GitHubRepo[]>(
    `/users/${encodeURIComponent(username)}/repos?${search}`,
  )
}

export function getRepo(owner: string, repo: string) {
  return githubFetch<GitHubRepo>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
  )
}

export function getRepoReadme(owner: string, repo: string) {
  return githubFetch<string>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
    { headers: { Accept: "application/vnd.github.raw+json" } },
  )
}

export async function getRepoIssues(
  owner: string,
  repo: string,
  params: { page?: number; perPage?: number; state?: "open" | "closed" } = {},
) {
  const search = new URLSearchParams({
    page: String(params.page ?? 1),
    per_page: String(params.perPage ?? 10),
    state: params.state ?? "open",
  })
  const items = await githubFetch<GitHubIssue[]>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues?${search}`,
  )
  return items.filter((item) => item.pull_request == null)
}
```

`githubFetch` 每次响应都会更新 `latestRateLimit`，并通知 `subscribeRateLimit` 的监听器。后面顶栏的配额显示就订阅这个函数。Token 先读 `localStorage` 的 `github_token`，没有再读 `VITE_GITHUB_TOKEN`。不填也能请求公开接口。

README 单独带了 `application/vnd.github.raw+json`，所以返回的是 Markdown 原文，不是 Base64。Issues 列表里带 `pull_request` 字段的是 Pull Request，这里直接滤掉。

在 `src/pages/SearchPage.tsx` 临时加一个按钮：

```tsx
import { getRateLimit, getUser } from "@/api/github"
import { Button } from "@/components/ui/button"

export function SearchPage() {
  async function handleTest() {
    const user = await getUser("octocat")
    console.log(user.avatar_url, user.public_repos, getRateLimit())
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">仓库搜索</h2>
      <Button type="button" onClick={handleTest}>
        测试 getUser
      </Button>
    </div>
  )
}
```

打开 `/search`，点按钮。控制台应依次出现 octocat 的头像地址、公开仓库数量，以及 `{ limit, remaining, reset }`。未登录时 `limit` 一般是 `60`。验证完可以留着这个按钮，下一页接搜索时再换掉。


### 第 4 步：仓库搜索页 + 防抖 + URL 同步 + 分页 ✅

要做的事：
1. 写通用 `src/hooks/useDebounce.ts`（`useDebounce<T>(value, delay)`）。
2. `/search` 用 `useSearchParams` 同步 `q`、`sort`（`best` / `stars` / `updated`）、`lang`（可选语言筛选）、`page`。
3. 拆出可复用的 `RepoCard` 组件：展示 `owner/name`（点 owner 跳 `/users/:username`，点仓库名跳 `/repos/:owner/:repo`）、简介、语言、Star 数、更新时间。
4. 用 `useQuery` 调用 `searchRepos`：
   - 关键词为空时给一个默认推荐查询（如 `stars:>50000`）或引导提示，避免发无效请求。
   - 使用 `placeholderData: keepPreviousData`，翻页时保留上一页数据直到新页到达，避免页面抖动。
   - GitHub Search API 最多只允许访问前 1000 条结果，计算 `totalPages` 时用 `Math.min(total_count, 1000)` 封顶。

完成标准：
- 连续输入关键词不频繁发请求，停手后 URL 同步更新且只发一次请求。
- 翻页、切换排序后刷新浏览器，结果保持一致。
- 点击仓库作者进入用户页，点击仓库名进入仓库详情页。


搜索页沿用现在的 `searchRepos`。`sort=best` 表示不传排序参数，GitHub 会按匹配度返回。语言筛选写进查询字符串，例如 `language:TypeScript`，不单独做接口参数。

```bash
mkdir -p src/hooks
```

新建 `src/hooks/useDebounce.ts`：

```ts
import { useEffect, useState } from "react"

export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
```

新建 `src/components/RepoCard.tsx`。作者和仓库名都走站内路由：

```tsx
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
```

把 `src/pages/SearchPage.tsx` 换成下面的实现。输入框先放在本地 state 里，停止输入约 300 毫秒后才写入 URL 的 `q`，并回到第 1 页。地址栏没有关键词时，请求用 `stars:>50000`，输入框本身保持空白。

```tsx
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
```

`keepPreviousData` 会在翻页时留着上一页，所以列表不会先清空再出现。`total` 用 `Math.min(total_count, 1000)`，因为 Search API 最多只让访问前 1000 条。

验证这三件事：

1. 连续输入关键词时，地址栏不会每个字母都变。停手大约 300 毫秒后，`q` 更新一次，网络里也只多一次搜索请求。
2. 翻页、改排序或语言后刷新，地址栏和结果还在。
3. 点作者进入 `/users/作者名`，点仓库名进入 `/repos/作者/仓库`。



### 第 5 步：用户主页（嵌套路由）与 `useInfiniteQuery` 无限滚动 ✅

要做的事：
1. `UserLayout` 用 `useQuery(["user", username], () => getUser(username))` 渲染头像、名字、bio、followers/following、博客链接，以及「概览 / 仓库列表」两个 `<NavLink>` Tab。
2. `UserOverviewPage` 展示用户详细指标和最近更新的前 6 个仓库。
3. 写 `src/hooks/useIntersection.ts`，封装 `IntersectionObserver`，当底部哨兵元素进入视口时触发回调。
4. `UserReposPage` 用 `useInfiniteQuery` 调用 `getUserRepos(username, pageParam)`：
   - `getNextPageParam` 根据返回条数是否等于 `per_page` 判断还有没有下一页。
   - 支持切换排序（`updated` / `created` / `full_name`）。
   - 底部放哨兵元素实现自动加载更多，同时保留一个手动「加载更多」按钮作为兜底，显示「正在加载下一页...」和「已经到底了」。

完成标准：
- 访问 `/users/vercel` 或 `/users/torvalds`，切到「仓库列表」，往下滚动自动加载第 2、3 页，且顶部的 `UserLayout` 信息卡不会重新 loading。
- 输入不存在的用户名（如 `/users/this-user-does-not-exist-99999`）能友好展示 404 提示。

这一步不需要新装依赖，直接写一个 Hook 和三个页面/布局文件。

#### 1. 新建 `src/hooks/useIntersection.ts`

封装 `IntersectionObserver`，当哨兵元素滚进视口时触发回调：

```ts
import { useEffect, useRef } from "react"

export function useIntersection(
  onIntersect: () => void,
  enabled = true,
) {
  const ref = useRef<HTMLDivElement | null>(null)
  const callbackRef = useRef(onIntersect)
  callbackRef.current = onIntersect

  useEffect(() => {
    if (!enabled) return
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          callbackRef.current()
        }
      },
      { rootMargin: "200px" },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [enabled])

  return ref
}
```

> `rootMargin: "200px"` 让列表在距离底部还有 200px 时就提前加载下一页，滚动体验更顺滑。

---

#### 2. 更新 `src/layouts/UserLayout.tsx`

用 `useQuery` 拉取用户信息，并通过 `<Outlet context={user} />` 传给子路由，切 Tab 时不会重新请求：

```tsx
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
```

---

#### 3. 更新 `src/pages/UserOverviewPage.tsx`

用 `useOutletContext<GitHubUser>()` 拿父布局的用户信息，并展示最近更新的前 6 个仓库：

```tsx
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
```

---

#### 4. 更新 `src/pages/UserReposPage.tsx`（`useInfiniteQuery` + 无限滚动）

```tsx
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
```

#### 5. 验证

1. 访问 `/users/vercel` 或 `/users/facebook`，切到「仓库列表」，往下滚动观察自动加载第 2、3 页，同时顶部的用户信息卡保持不动、不重新 loading。
2. 切换排序下拉框，列表从第 1 页重新加载。
3. 访问 `/users/this-user-does-not-exist-99999`，确认显示「找不到用户」。

### 第 6 步：仓库详情与 README Markdown 渲染 ✅

要做的事：
1. 安装 Markdown 渲染依赖：`react-markdown`、`remark-gfm`（支持表格、任务列表、删除线等 GitHub 风格语法）。
2. `RepoLayout` 用 `useQuery(["repo", owner, repo])` 展示面包屑（`owner / repo`）、Star/Fork/Watch 数据、默认分支、主题标签（topics），以及「README / Issues」Tab。
3. `RepoReadmePage` 调用 `getRepoReadme(owner, repo)`：
   - 请求头带 `Accept: application/vnd.github.raw+json` 直接拿 Markdown 原文（省去 Base64 + UTF-8 解码坑，也可以对比下默认 JSON 返回的 Base64 解码方式）。
   - 用 `MarkdownView` 渲染，给标题、代码块、表格、引用块配好清晰样式。
   - 进阶加分：把 README 里的相对图片路径（如 `./docs/logo.png`）改写为 `https://raw.githubusercontent.com/{owner}/{repo}/{default_branch}/...`，让图片能正常显示。
   - 没有 README（404）时显示「该仓库没有 README」，不要显示整页报错。
4. `RepoIssuesPage` 展示仓库的 Open / Closed Issues 列表，支持切换状态与分页。

完成标准：
- 打开 `/repos/vitejs/vite` 或 `/repos/tanstack/query`，能完整看到排版正常的 README（含表格、代码块、图片）。
- 在 README 和 Issues Tab 之间切换流畅，仓库头部信息不闪烁。

这一步先装 Markdown 依赖。README 请求已经会带 `application/vnd.github.raw+json`，不用再改 `github.ts`。

```bash
cd my-webs/demos/mini-webs/github-browser
pnpm add react-markdown remark-gfm
```

在 `src/types/github.ts` 的 `GitHubRepo` 里补上 Watch 人数。GitHub 的 `watchers_count` 实际和 Star 重复，真正的 Watch 数是 `subscribers_count`：

```ts
subscribers_count: number
```

`src/layouts/RepoLayout.tsx` 负责请求仓库详情。切到 Issues 时这个查询还在，头部不会重新进入加载状态：

```tsx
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
```

新建 `src/components/MarkdownView.tsx`。相对路径的图片改写到 `raw.githubusercontent.com`，已经是 `http` 或 `data:` 的地址保持不变：

```tsx
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

function resolveSrc(src: string | undefined, rawBase: string) {
  if (!src || /^(https?:|data:)/i.test(src)) return src
  const path = src.replace(/^\.\//, "").replace(/^\//, "")
  return `${rawBase}/${path}`
}

export function MarkdownView({
  markdown,
  rawBase,
}: {
  markdown: string
  rawBase: string
}) {
  return (
    <article className="space-y-3 text-sm leading-6 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:text-xl [&_h2]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:px-2 [&_th]:border [&_th]:px-2 [&_ul]:list-disc [&_ul]:pl-5">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          img: ({ src, alt }) => (
            <img src={resolveSrc(src, rawBase)} alt={alt ?? ""} className="max-w-full" />
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </article>
  )
}
```

`src/pages/RepoReadmePage.tsx`。404 单独显示「该仓库没有 README」，不要走整页失败：

```tsx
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
```

`src/pages/RepoIssuesPage.tsx`。状态和页码放在 URL 里，刷新后还在。`getRepoIssues` 已经去掉了带 `pull_request` 的条目：

```tsx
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
```

验证这两件事：

1. 打开 `/repos/vitejs/vite` 和 `/repos/tanstack/query`。README 里的标题、表格、代码块和图片都能显示。找一个没有 README 的仓库，页面只显示「该仓库没有 README」，头部仓库信息还在。
2. 在 README 和 Issues 之间来回切换，Star、Fork、Watch 和标题不重新出现「正在加载仓库...」。Issues 切换 Open / Closed 后刷新，状态还在。


#### 部分 Markdown 内容渲染有问题

#### 原因

`react-markdown` 出于防 XSS 安全考虑，**默认不会解析 Markdown 里内嵌的原生 HTML**（如 `<div align="center">`、`<picture>`、`<img>`、`<table>`、`<a href>`、`<!-- 注释 -->`），而是直接当纯文本输出。像 `tanstack/query` 这类仓库的 README 大量混写了 HTML 标签，所以就原样显示出来了。



#### 修复方法：加 `rehype-raw` + `rehype-sanitize`

- `rehype-raw`：把 Markdown 里的原生 HTML 解析成真正的 DOM 节点。
- `rehype-sanitize`：按 GitHub 风格的白名单做安全清洗（过滤 `<script>`、`onerror` 等危险内容，保留 `div`/`picture`/`img`/`table`/`a` 等安全标签）。

##### 1. 安装插件

```bash
cd my-webs/demos/mini-webs/github-browser
pnpm add rehype-raw rehype-sanitize
```

##### 2. 更新 `src/components/MarkdownView.tsx`

同时在 `img` 组件里透传 `...props`（保留 README 里写的 `width`、`height` 等属性）并用 `inline-block`，让居中排列的徽章图片保持一行：

```tsx
import ReactMarkdown from "react-markdown"
import rehypeRaw from "rehype-raw"
import rehypeSanitize from "rehype-sanitize"
import remarkGfm from "remark-gfm"

function resolveSrc(src: string | undefined, rawBase: string) {
  if (!src || /^(https?:|data:)/i.test(src)) return src
  const path = src.replace(/^\.\//, "").replace(/^\//, "")
  return `${rawBase}/${path}`
}

export function MarkdownView({
  markdown,
  rawBase,
}: {
  markdown: string
  rawBase: string
}) {
  return (
    <article className="space-y-3 text-sm leading-6 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:text-xl [&_h2]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:px-2 [&_th]:border [&_th]:px-2 [&_ul]:list-disc [&_ul]:pl-5">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        components={{
          img: ({ src, alt, className, ...props }) => (
            <img
              {...props}
              src={resolveSrc(src, rawBase)}
              alt={alt ?? ""}
              className={`inline-block max-w-full ${className ?? ""}`}
            />
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </article>
  )
}
```

> 注意插件顺序必须是 `[rehypeRaw, rehypeSanitize]`：先解析 HTML，再做安全过滤。

改完后刷新 `/repos/tanstack/query`，头图、徽章、合作伙伴表格、链接列表和 HTML 注释就都会正常渲染了。



### 第 7 步：配额显示、错误处理与体验打磨 ✅

要做的事：
1. 顶栏加 `RateLimitBadge`：显示当前剩余请求次数（如 `API: 52 / 60`），剩余低于 10 时变色提醒。
2. 提供一个可选的 Token 设置对话框：允许用户输入个人 GitHub Token（只存本地 `localStorage`，带清除按钮），设置后自动触发 `queryClient.invalidateQueries()`。
3. 补齐细节：
   - 骨架屏（Skeleton）或简洁加载态。
   - 顶栏快速跳转输入框（输入 `owner/repo` 直接跳仓库，输入 `username` 跳用户）。
   - 统一检查所有错误态：网络断开、404、403 限流（展示距离重置还有几分钟）。

#### 1. 安装 shadcn 的 `dialog` 组件

```bash
cd my-webs/demos/mini-webs/github-browser
pnpm dlx shadcn@latest add dialog
```

---

#### 2. 新建 `src/components/RateLimitBadge.tsx`

订阅 `github.ts` 里的配额更新，展示剩余次数；点击可打开 Token 设置弹窗，保存或清除后自动刷新所有查询：

```tsx
import { useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { getRateLimit, subscribeRateLimit } from "@/api/github"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { RateLimitInfo } from "@/types/github"

const TOKEN_KEY = "github_token"

export function RateLimitBadge() {
  const queryClient = useQueryClient()
  const [info, setInfo] = useState<RateLimitInfo | null>(() => getRateLimit())
  const [open, setOpen] = useState(false)
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) ?? "")

  useEffect(() => {
    return subscribeRateLimit(setInfo)
  }, [])

  const low = info !== null && info.remaining < 10

  function handleSave(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = token.trim()
    if (trimmed) {
      localStorage.setItem(TOKEN_KEY, trimmed)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
    setOpen(false)
    queryClient.invalidateQueries()
  }

  function handleClear() {
    localStorage.removeItem(TOKEN_KEY)
    setToken("")
    setOpen(false)
    queryClient.invalidateQueries()
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="cursor-pointer">
        <Badge variant={low ? "destructive" : "secondary"}>
          {info ? `API: ${info.remaining} / ${info.limit}` : "API: --"}
        </Badge>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>GitHub Token 设置</DialogTitle>
            <DialogDescription>
              可选配置。Token 只保存在当前浏览器的 localStorage 中，配置后限流配额可提升至 5000 次/小时。
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <Input
              type="password"
              placeholder="ghp_... 或 github_pat_..."
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleClear}>
                清除 Token
              </Button>
              <Button type="submit">保存</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
```

---

#### 3. 更新 `src/layouts/AppLayout.tsx`

在顶栏右侧加上「快速跳转输入框」和 `<RateLimitBadge />`：
- 输入 `owner/repo` 回车 → 跳 `/repos/owner/repo`
- 输入 `username` 回车 → 跳 `/users/username`

```tsx
import { useState } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { RateLimitBadge } from "@/components/RateLimitBadge"
import { Input } from "@/components/ui/input"

const links = [
  { to: "/search", label: "搜索" },
  { to: "/users/facebook", label: "facebook" },
  { to: "/repos/facebook/react", label: "facebook/react" },
]

export function AppLayout() {
  const navigate = useNavigate()
  const [jump, setJump] = useState("")

  function handleJump(event: React.FormEvent) {
    event.preventDefault()
    const target = jump.trim().replace(/^\/+|\/+$/g, "")
    if (!target) return
    const parts = target.split("/").filter(Boolean)
    if (parts.length >= 2) {
      navigate(`/repos/${parts[0]}/${parts[1]}`)
    } else {
      navigate(`/users/${parts[0]}`)
    }
    setJump("")
  }

  return (
    <div className="min-h-screen">
      <header className="flex flex-wrap items-center gap-4 border-b px-6 py-3">
        <NavLink to="/search" className="font-semibold">
          GitHub Browser
        </NavLink>
        <nav className="flex gap-3 text-sm">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                isActive ? "text-foreground" : "text-muted-foreground"
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <form onSubmit={handleJump}>
            <Input
              className="h-8 w-48 text-xs"
              placeholder="跳转：user 或 owner/repo"
              value={jump}
              onChange={(e) => setJump(e.target.value)}
            />
          </form>
          <RateLimitBadge />
        </div>
      </header>

      <main className="p-6">
        <Outlet />
      </main>
    </div>
  )
}
```

---

#### 4. 优化限流提示（`src/api/github.ts`）

把 `403`/`429` 的报错文案加上「距离重置还有几分钟」，阅读更直观：

```ts
  if (response.status === 403 || response.status === 429) {
    if (rateLimit) {
      const minutes = Math.max(
        1,
        Math.ceil((rateLimit.reset * 1000 - Date.now()) / 60_000),
      )
      const resetAt = new Date(rateLimit.reset * 1000).toLocaleTimeString()
      throw new GitHubApiError(
        `触发限流，约 ${minutes} 分钟后（${resetAt}）重置`,
        response.status,
        rateLimit,
      )
    }
    throw new GitHubApiError("触发限流，请稍后再试", response.status, rateLimit)
  }
```

---

#### 5. 验证与最终自检（第 8 步）

1. 顶栏能实时看到 `API: xxxx / 5000`（无 Token 时为 `xx / 60`），点它可以打开/清除 Token。
2. 顶栏输入框输入 `vitejs/vite` 回车直接跳仓库页，输入 `torvalds` 回车直接跳用户页。
3. 终端执行最终检查：

```bash
pnpm exec tsc --noEmit
pnpm build
```

两条命令都无报错通过，任务 B 就全部完成了。

