# 任务 D：个人博客系统 — 两阶段设计与分步实现计划

前三个项目分别练了**本地状态/路由/拖拽**（任务 A）、**第三方 REST API/嵌套路由/Markdown**（任务 B）和**多城市并行查询/图表/定位/PWA**（任务 C）。这个项目分两阶段推进：

- **第一阶段（V1：静态博客 + Giscus + 上线）**：先把博客的阅读体验、Markdown 内容组织、Giscus 评论和静态部署跑通，产出可公网访问的个人博客。
- **第二阶段（V2：Supabase 动态博客）**：复用 V1 的页面和 Markdown 渲染能力，把数据源切换为 Supabase（Postgres + Auth），补齐网页端发布/编辑、登录鉴权、真实点赞/收藏和自有评论系统。

应用放在 `demos/mini-webs/personal-blog`，本计划放在 `demos/mini-webs/docs/plan-d.md`。

---

## 一、整体设计

### 1. 技术栈

- **共用基础**：TypeScript + React 18 + Vite（`pnpm`）+ React Router v6 + Tailwind CSS v4 + shadcn/ui + Zustand v5
- **Markdown 渲染**：`react-markdown` + `remark-gfm` + `rehype-highlight`（代码高亮）+ `rehype-slug`（标题锚点，供目录跳转）
- **V1 特有**：
  - Vite `import.meta.glob` 读取 `src/content/posts/*.md`（raw 文本）+ 轻量 frontmatter 解析（标题、日期、摘要、标签、草稿标识）
  - `@giscus/react`（基于 GitHub Discussions 的评论组件）
  - GitHub Pages 静态部署
- **V2 特有**：
  - `@supabase/supabase-js`（Postgres 数据库 + Auth 登录 + RLS 权限）
  - TanStack Query v5（管理文章、评论、点赞、收藏的查询与变更）

### 2. 路由规划

| 路由 | 阶段 | 说明 |
|---|---|---|
| `/` | V1 / V2 | 首页文章列表（仅展示已发布文章），支持标签筛选、标题搜索 |
| `/posts/:slug` | V1 / V2 | 文章详情页（Markdown 渲染、代码高亮、目录 TOC、阅读进度条、分享复制链接、评论区；V2 增加点赞/收藏） |
| `/about` | V1 / V2 | 关于我页面 |
| `/login` | V2 | 登录页（GitHub OAuth 或邮箱密码） |
| `/bookmarks` | V2 | 我的收藏列表（需登录） |
| `/admin/posts` | V2 | 作者后台文章管理（草稿/已发布列表、删除） |
| `/admin/editor` / `/admin/editor/:slug` | V2 | 网页端 Markdown 编辑器 + 实时预览（新建/修改文章） |

### 3. 目录规划（V1 起步，V2 增量扩展）

```text
src/
├── content/
│   └── posts/                 # V1：本地 .md 文章（含 frontmatter）
├── lib/
│   ├── posts.ts               # V1：读取并解析本地 Markdown + frontmatter + 目录提取
│   └── supabase.ts            # V2：Supabase 客户端初始化
├── types/
│   └── blog.ts                # Post、TocItem、Comment 等类型定义
├── stores/
│   └── themeStore.ts          # Zustand + persist 管理深色/浅色主题
├── layouts/
│   └── BlogLayout.tsx         # 顶栏导航、深色模式切换、页脚
├── components/
│   ├── MarkdownContent.tsx    # Markdown 渲染 + 代码高亮 + 标题锚点
│   ├── TableOfContents.tsx    # 文章右侧/顶部目录（TOC）
│   ├── ReadingProgress.tsx    # 顶部阅读进度条
│   ├── ShareButton.tsx        # 复制链接分享按钮
│   └── GiscusComments.tsx     # V1：Giscus 评论组件
└── pages/
    ├── HomePage.tsx           # 文章列表 + 标签筛选 + 搜索
    ├── PostDetailPage.tsx     # 文章详情页
    └── AboutPage.tsx          # 关于页
```

---

## 二、第一阶段（V1）：Markdown 文件 + Giscus + 部署上线

### V1 第 1 步：初始化项目与基础工具链

要做的事：
1. 在 `demos/mini-webs` 下用 `pnpm create vite personal-blog --template react-ts` 创建项目。
2. 锁定 React 18，安装 `react-router-dom@^6`、`zustand`、`react-markdown`、`remark-gfm`、`rehype-highlight`、`rehype-slug`、`highlight.js`。
3. 装好 Tailwind CSS v4、路径别名 `@/*`（TS7 不写 `baseUrl`、`vite.config.ts` 用 `import.meta.dirname`）和 shadcn/ui（先加 `button`、`input`、`card`、`badge`）。
4. 搭好 `BlogLayout` 和基础路由（`/`、`/posts/:slug`、`/about`）。

完成标准：`pnpm exec tsc --noEmit` 和 `pnpm dev` 通过，三个路由可正常切换。

---

### V1 第 2 步：Markdown 文章组织与 Frontmatter 解析

要做的事：
1. 在 `src/content/posts/` 下新建 3 篇示例 `.md` 文章，每篇顶部包含 frontmatter（`title`、`date`、`summary`、`tags`、`draft`）。
2. 在 `src/types/blog.ts` 定义 `Post` 和 `TocItem`。
3. 在 `src/lib/posts.ts` 用 `import.meta.glob("../content/posts/*.md", { query: "?raw", import: "default", eager: true })` 读取所有文章，解析 frontmatter 与正文，按日期倒序排序，并过滤掉 `draft: true` 的文章；同时提供一个提取 `##` / `###` 标题生成目录（TOC）的工具函数。

完成标准：控制台或首页能打印出 3 篇文章的 `slug`、`title`、`date`、`tags` 和正文内容。

---

### V1 第 3 步：首页文章列表（标签筛选 + 标题搜索 + URL 同步）

要做的事：
1. 在 `HomePage.tsx` 展示文章卡片列表（标题、日期、摘要、标签、预计阅读时间）。
2. 聚合所有文章的标签，支持点击标签筛选；支持输入关键词按标题/摘要筛选。
3. 把当前选中的 `tag` 和搜索词 `q` 同步到 URL（`useSearchParams`），刷新页面不丢筛选状态。

完成标准：点击标签或输入关键词可实时筛选列表，刷新浏览器后筛选结果保持不变。

---

### V1 第 4 步：文章详情页（Markdown 渲染 + 目录 + 阅读进度 + 分享）

要做的事：
1. `MarkdownContent.tsx`：用 `react-markdown` + `remark-gfm` + `rehype-slug` + `rehype-highlight` 渲染正文，引入 `highlight.js` 代码高亮样式。
2. `TableOfContents.tsx`：展示文章目录，点击可平滑滚动到对应标题锚点。
3. `ReadingProgress.tsx`：页面顶部细进度条，监听滚动实时更新阅读百分比。
4. `ShareButton.tsx`：点击复制当前文章链接并给出「已复制」反馈。
5. `PostDetailPage.tsx`：根据 `:slug` 查找文章，找不到时展示友好 404 提示；动态更新 `document.title`。

完成标准：进入文章页能看到排版良好的 Markdown、代码高亮、可点击跳转的目录、随滚动变化的进度条，以及复制链接功能。

---

### V1 第 5 步：深色模式与关于页

要做的事：
1. 在 `src/stores/themeStore.ts` 用 Zustand + `persist` 管理 `light / dark` 主题，切换时给 `<html>` 增删 `dark` 类名。
2. 在 `BlogLayout.tsx` 顶栏加入主题切换按钮。
3. 完成 `AboutPage.tsx`（个人简介、技术栈、联系方式）。

完成标准：切换深色/浅色模式全局生效，刷新页面后主题选择保留。

---

### V1 第 6 步：接入 Giscus 评论

要做的事：
1. 安装 `@giscus/react`。
2. 在 GitHub 上准备一个公开仓库并开启 Discussions，前往 [giscus.app](https://giscus.app/zh-CN) 获取 `repo`、`repoId`、`category`、`categoryId`。
3. 写 `src/components/GiscusComments.tsx`，接入文章详情页底部，并将当前深色/浅色主题同步传给 Giscus 的 `theme` 属性。

完成标准：文章页底部正常加载 Giscus 评论区，使用 GitHub 登录可发表评论，切换站点深色模式时评论区主题同步切换。

---

### V1 第 7 步：构建与部署上线（GitHub Pages）

要做的事：
1. 在 `vite.config.ts` 配好 `base`（若部署在子路径如 `/my-blog/`），或使用 `HashRouter` / GitHub Pages `404.html` 回退避免刷新文章页 404。
2. 执行 `pnpm build && pnpm preview` 本地验证生产包。
3. 部署到 GitHub Pages（或 Cloudflare Pages / Vercel），验证公网地址可正常打开文章、刷新不 404、Giscus 评论可用。

完成标准：拥有一个可公开访问的个人博客网址，V1 全部功能线上可用。

---

## 三、第二阶段（V2）：升级为 Supabase 动态博客

V1 完成后，再按以下 6 步把数据源从本地 `.md` 升级为 Supabase：

### V2 第 1 步：创建 Supabase 项目与数据库表

要做的事：
1. 在 Supabase 新建项目，获取 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`，写入 `.env.local`（不提交到 Git）。
2. 在 SQL Editor 创建 4 张表并开启 RLS（Row Level Security）：
   - `posts`（`id`、`slug` 唯一、`title`、`summary`、`content`、`tags`、`published`、`author_id`、`created_at`、`updated_at`）
   - `comments`（`id`、`post_id`、`user_id`、`author_name`、`content`、`created_at`）
   - `likes`（`post_id`、`user_id`，联合唯一索引防重复点赞）
   - `bookmarks`（`post_id`、`user_id`，联合唯一索引防重复收藏）
3. 配置 RLS 策略：所有人可读已发布文章与评论；仅作者可写/改/删文章；登录用户可增删自己的点赞、收藏与评论。

完成标准：4 张表和 RLS 策略在 Supabase 控制台生效，手动插入 1 篇测试文章。

---

### V2 第 2 步：接入 Supabase Auth 登录

要做的事：
1. 安装 `@supabase/supabase-js` 和 `@tanstack/react-query`，初始化 `src/lib/supabase.ts`。
2. 写 `useAuth` Hook 监听 `supabase.auth.onAuthStateChange`，在顶栏显示登录/退出按钮与当前用户头像/邮箱。
3. 完成 `/login` 页面（支持邮箱密码登录或 GitHub OAuth）。

完成标准：用户可正常登录、退出，刷新页面后登录态保持。

---

### V2 第 3 步：文章读取切换为 TanStack Query + Supabase

要做的事：
1. 封装 `src/api/posts.ts`（`getPublishedPosts`、`getPostBySlug`）。
2. `HomePage` 和 `PostDetailPage` 改用 `useQuery` 拉取 Supabase 数据，保留 V1 的标签筛选、搜索、目录、代码高亮和阅读进度。

完成标准：首页和详情页展示的是 Supabase 数据库里的文章。

---

### V2 第 4 步：网页端文章发布与编辑（作者后台）

要做的事：
1. 新建 `/admin/posts`（文章管理列表，可看到草稿和已发布文章，支持发布/下架/删除）。
2. 新建 `/admin/editor` 和 `/admin/editor/:slug`：左右分栏（左侧编辑标题、slug、摘要、标签、Markdown 正文；右侧实时复用 `MarkdownContent` 预览），支持保存草稿和立即发布。
3. 非作者账号访问后台时重定向回首页。

完成标准：登录后可在网页里新建文章、修改已有文章、切换草稿/发布状态，首页实时生效。

---

### V2 第 5 步：真实点赞、收藏与自有评论

要做的事：
1. 文章页接入点赞按钮（展示点赞数，登录用户可点赞/取消，用 `useMutation` + `invalidateQueries` 或乐观更新）。
2. 文章页接入收藏按钮，并在 `/bookmarks` 页面展示当前用户的收藏列表。
3. 用 Supabase `comments` 表实现自有评论区（发表评论、删除自己的评论），替换或并行于 Giscus。

完成标准：不同浏览器/设备打开同一篇文章，看到的是同一份点赞数和评论列表；同一用户无法重复点赞。

---

### V2 第 6 步：最终自检清单

- [ ] V1：本地 `.md` + frontmatter 解析、目录、代码高亮、深色模式、Giscus、静态上线全部可用。
- [ ] V2：Supabase 登录、作者发布/修改/删除文章、真实点赞/收藏/评论全部可用，`.env.local` 未提交到 Git。
- [ ] `pnpm exec tsc --noEmit` 和 `pnpm build` 均通过。
