# 任务 B：GitHub 仓库浏览器 — 设计与分步实现计划

和任务 A 最大的区别：**从内存 mock 切换到真实的公开 HTTP API**，并重点练习嵌套路由、`useInfiniteQuery`（无限滚动）、请求缓存策略（应对限流）以及 Markdown 渲染。

应用放在 `demos/mini-webs/github-browser`，本计划放在 `demos/mini-webs/docs/plan-b.md`。

---

## 一、整体设计

### 1. 技术栈

沿用任务 A 已经熟悉的基础栈，增加两个贴合本项目的库：

- 核心：TypeScript + React 18 + Vite + React Router v6（包管理使用 `pnpm`）
- 数据层：TanStack Query v5（`useQuery` + `useInfiniteQuery`）
- 样式：Tailwind CSS v4 + shadcn/ui
- Markdown 渲染：`react-markdown` + `remark-gfm`（+ `@tailwindcss/typography` 或自定义样式）

### 2. 路由结构（React Router v6 多层嵌套）

```text
/                                  → 重定向到 /search
AppLayout（顶栏搜索框 + RateLimit 提示 + <Outlet />）
├── /search                        → 仓库搜索页（防抖 + URL 同步 + 分页）
├── /users/:username               → UserLayout（左侧/顶部用户信息卡片 + Tab + <Outlet />）
│   ├── index                      → 用户概览（基本信息 + 热门仓库）
│   └── /users/:username/repos     → 用户仓库列表（useInfiniteQuery 无限滚动）
└── /repos/:owner/:repo            → RepoLayout（仓库头部信息 + Tab + <Outlet />）
    ├── index                      → README 渲染
    └── /repos/:owner/:repo/issues → 仓库 Issues 列表（演示嵌套子路由 + 状态筛选）
```

> 重点体验：**两层嵌套布局**（`AppLayout` 套 `UserLayout` / `RepoLayout`），切 Tab 时父布局的信息卡不需要重新请求或重新挂载。

### 3. 接入的 GitHub REST API（无需 Token 即可使用）

Base URL：`https://api.github.com`

| 场景 | Endpoint | 说明 |
|---|---|---|
| 搜索仓库 | `GET /search/repositories?q=...&sort=...&page=...&per_page=10` | 返回 `{ total_count, items }` |
| 用户资料 | `GET /users/:username` | 头像、简介、followers、public_repos |
| 用户仓库 | `GET /users/:username/repos?sort=updated&page=...&per_page=15` | 适合做 `useInfiniteQuery` |
| 仓库详情 | `GET /repos/:owner/:repo` | star、fork、默认分支、语言、描述 |
| README | `GET /repos/:owner/:repo/readme` | 返回 Base64 编码的 Markdown（或传 `Accept: application/vnd.github.raw+json` 直接拿原文） |
| 仓库 Issues | `GET /repos/:owner/:repo/issues?state=open&page=1&per_page=10` | 注意过滤掉 `pull_request` 字段 |

### 4. 关键工程问题提前设计

1. **未认证限流（60 次/小时，搜索接口 10 次/分钟）**
   - `QueryClient` 全局设置 `staleTime: 5 * 60 * 1000`（5 分钟内复用缓存，不重复打 GitHub）、`refetchOnWindowFocus: false`、`retry: false`（限流 403/429 不要盲目重试）。
   - 统一 `githubFetch` 读取响应头 `X-RateLimit-Remaining` 和 `X-RateLimit-Reset`，在顶栏显示剩余配额。
   - 支持可选填一个只读 GitHub Token（存 `localStorage` 或 `.env.local` 的 `VITE_GITHUB_TOKEN`），填上后配额直接提到 5000 次/小时，不填也完全可用。
2. **状态分工**
   - **TanStack Query**：所有 GitHub 返回的数据（搜索结果、用户、仓库、README、Issues）。
   - **URL（`useSearchParams`）**：搜索关键词 `q`、语言 `lang`、排序 `sort`、页码 `page`。
   - **React 本地 state**：防抖前的输入值、Token 设置弹窗开关。
3. **目录规划**

```text
src/
├── api/
│   └── github.ts          # 封装 githubFetch、限流错误类型、各接口函数
├── types/
│   └── github.ts          # GitHub 响应 DTO 类型定义
├── hooks/
│   ├── useDebounce.ts     # 通用防抖值 Hook
│   └── useIntersection.ts # 监听元素进入视口（用于无限滚动）
├── layouts/
│   ├── AppLayout.tsx      # 顶栏全局导航 + 配额提示
│   ├── UserLayout.tsx     # 用户主页外框（信息卡 + Tab）
│   └── RepoLayout.tsx     # 仓库详情外框（仓库头部 + Tab）
├── pages/
│   ├── SearchPage.tsx
│   ├── UserOverviewPage.tsx
│   ├── UserReposPage.tsx
│   ├── RepoReadmePage.tsx
│   └── RepoIssuesPage.tsx
└── components/
    ├── RepoCard.tsx       # 搜索页和用户页复用的仓库卡片
    ├── MarkdownView.tsx   # README 渲染组件
    └── RateLimitBadge.tsx # 顶栏剩余配额与可选 Token 配置
```

---

## 二、分步实现计划

按顺序推进，每一步自测通过后再进下一步。

### 第 1 步：初始化项目与基础工具链

要做的事：
1. 在 `demos/mini-webs` 下创建 Vite + `react-ts` 项目 `github-browser`。
2. 锁定 React 18，安装 `react-router-dom@6`、`@tanstack/react-query`、`@tanstack/react-query-devtools`。
3. 装好 Tailwind CSS v4、路径别名 `@/*`（注意 TypeScript 7 不要写 `baseUrl`）和 shadcn/ui（先加 `button`、`input`、`card`、`badge`）。
4. 在 `main.tsx` 配置 `QueryClient`（`staleTime: 5 * 60 * 1000`、`refetchOnWindowFocus: false`、`retry: false`）。

完成标准：`pnpm dev` 和 `pnpm exec tsc --noEmit` 通过，页面能渲染一个 shadcn `Button` 和 `Input`。

---

### 第 2 步：搭建多层嵌套路由骨架

要做的事：
1. 建好 `AppLayout`、`UserLayout`、`RepoLayout` 三个布局组件，各自包含 `<NavLink>` 和 `<Outlet />`。
2. 建好 5 个占位页面：`SearchPage`、`UserOverviewPage`、`UserReposPage`、`RepoReadmePage`、`RepoIssuesPage`。
3. 在 `App.tsx` 注册完整嵌套路由，`/` 重定向到 `/search`，加一个 `*` 兜底 404 页面。
4. `AppLayout` 顶栏放几个快捷示例链接（如 `/users/facebook`、`/repos/facebook/react`）方便调试。

完成标准：
- 访问 `/users/facebook` 和 `/users/facebook/repos` 时，`UserLayout` 保持显示，只有下面的 Tab 内容切换。
- 访问 `/repos/facebook/react` 和 `/repos/facebook/react/issues` 同理。

---

### 第 3 步：定义类型与封装 `githubFetch`

要做的事：
1. 在 `src/types/github.ts` 定义 `GitHubUser`、`GitHubRepo`、`SearchReposResponse`、`GitHubIssue`、`RateLimitInfo`。
2. 在 `src/api/github.ts` 实现 `githubFetch<T>(path, options)`：
   - 统一加 `Accept: application/vnd.github+json`。
   - 如果 `localStorage`（或环境变量）有 Token，自动带 `Authorization: Bearer ...`。
   - 解析响应头里的 `X-RateLimit-Remaining`、`X-RateLimit-Limit`、`X-RateLimit-Reset` 并通知监听器。
   - 针对 `404`（资源不存在）和 `403`/`429`（触发限流，附带重置时间）抛出带语义的 `GitHubApiError`。
3. 写出 `searchRepos`、`getUser`、`getUserRepos`、`getRepo`、`getRepoReadme`、`getRepoIssues` 六个函数。

完成标准：临时在页面里调用 `getUser("octocat")`，控制台能打印出头像、仓库数以及剩余限流配额。

---

### 第 4 步：仓库搜索页 + 防抖 + URL 同步 + 分页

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

---

### 第 5 步：用户主页（嵌套路由）与 `useInfiniteQuery` 无限滚动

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

---

### 第 6 步：仓库详情与 README Markdown 渲染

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

---

### 第 7 步：配额显示、错误处理与体验打磨

要做的事：
1. 顶栏加 `RateLimitBadge`：显示当前剩余请求次数（如 `API: 52 / 60`），剩余低于 10 时变色提醒。
2. 提供一个可选的 Token 设置对话框：允许用户输入个人 GitHub Token（只存本地 `localStorage`，带清除按钮），设置后自动触发 `queryClient.invalidateQueries()`。
3. 补齐细节：
   - 骨架屏（Skeleton）或简洁加载态。
   - 顶栏快速跳转输入框（输入 `owner/repo` 直接跳仓库，输入 `username` 跳用户）。
   - 统一检查所有错误态：网络断开、404、403 限流（展示距离重置还有几分钟）。

---

### 第 8 步：最终自检清单

- [ ] 无 Token 时，搜索、用户主页、仓库列表、README、Issues 全流程可用。
- [ ] 搜索页具备防抖 + URL 同步 + 分页，刷新页面状态不丢。
- [ ] 用户仓库列表使用 `useInfiniteQuery` + 无限滚动加载正常。
- [ ] 至少两处使用了 React Router v6 嵌套路由（`UserLayout`、`RepoLayout`），切子路由父布局不重刷。
- [ ] README 支持 GFM（表格、代码块、列表），无 README 仓库处理优雅。
- [ ] React Query Devtools 中可见合理缓存，切回看过的页面不会重复打 GitHub API。
- [ ] `pnpm exec tsc --noEmit` 和 `pnpm build` 均通过。
