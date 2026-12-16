# 二、第一阶段（V1）：Markdown 文件 + Giscus + 部署上线

### V1 第 1 步：初始化项目与基础工具链 ✅

要做的事：
1. 在 `demos/mini-webs` 下用 `pnpm create vite personal-blog --template react-ts` 创建项目。
2. 锁定 React 18，安装 `react-router-dom@^6`、`zustand`、`react-markdown`、`remark-gfm`、`rehype-highlight`、`rehype-slug`、`highlight.js`。
3. 装好 Tailwind CSS v4、路径别名 `@/*`（TS7 不写 `baseUrl`、`vite.config.ts` 用 `import.meta.dirname`）和 shadcn/ui（先加 `button`、`input`、`card`、`badge`）。
4. 搭好 `BlogLayout` 和基础路由（`/`、`/posts/:slug`、`/about`）。

完成标准：`pnpm exec tsc --noEmit` 和 `pnpm dev` 通过，三个路由可正常切换。

第 1 步只搭工具链和三个能切换的路由，文章内容下一阶段再接。配置方式和天气项目保持一致。

#### 1. 创建项目并安装依赖

在 `demos/mini-webs` 下执行：

```bash
pnpm create vite personal-blog --template react-ts
cd personal-blog
pnpm add react@^18.3.1 react-dom@^18.3.1 react-router-dom@^6 zustand react-markdown remark-gfm rehype-highlight rehype-slug highlight.js
pnpm add -D @types/react@^18.3.12 @types/react-dom@^18.3.1 tailwindcss @tailwindcss/vite @types/node
```

#### 2. Tailwind v4 与路径别名

`src/index.css` 先换成这一行。后面执行 `shadcn init` 时它会在这个文件上继续追加，不要再整文件覆盖回去。

```css
@import "tailwindcss";
```

`tsconfig.json` 只加 `paths`，不要写 `baseUrl`：

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ],
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

`tsconfig.app.json` 的 `compilerOptions` 里同样加上：

```json
"paths": {
  "@/*": ["./src/*"]
}
```

`vite.config.ts`：

```ts
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
```

可以删掉脚手架自带的 `src/App.css`。

#### 3. shadcn/ui

```bash
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button input card badge
```

`init` 时选和天气项目相同的 **base-nova**，其余项回车用默认值。

#### 4. 布局与三个路由

`src/layouts/BlogLayout.tsx`：

```tsx
import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/", label: "文章", end: true },
  { to: "/about", label: "关于", end: false },
];

export function BlogLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-6">
          <NavLink to="/" className="font-semibold">
            个人博客
          </NavLink>
          <nav className="flex gap-4 text-sm">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  isActive ? "text-foreground" : "text-muted-foreground"
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
```

首页链接要加 `end`，否则停在 `/about` 时「文章」也会一直处于激活状态。

`src/pages/HomePage.tsx`：

```tsx
export function HomePage() {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold">文章</h1>
      <p className="text-sm text-muted-foreground">路由已接通，下一步读取 Markdown。</p>
    </div>
  );
}
```

`src/pages/PostPage.tsx`：

```tsx
import { useParams } from "react-router-dom";

export function PostPage() {
  const { slug } = useParams();

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold">文章详情</h1>
      <p className="text-sm text-muted-foreground">当前 slug：{slug}</p>
    </div>
  );
}
```

`src/pages/AboutPage.tsx`：

```tsx
export function AboutPage() {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold">关于</h1>
      <p className="text-sm text-muted-foreground">这里以后放个人简介。</p>
    </div>
  );
}
```

`src/App.tsx`：

```tsx
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { BlogLayout } from "@/layouts/BlogLayout";
import { AboutPage } from "@/pages/AboutPage";
import { HomePage } from "@/pages/HomePage";
import { PostPage } from "@/pages/PostPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<BlogLayout />}>
          <Route index element={<HomePage />} />
          <Route path="posts/:slug" element={<PostPage />} />
          <Route path="about" element={<AboutPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

`src/main.tsx` 保持脚手架的写法即可，确认它引入了 `./index.css` 并渲染 `<App />`。这一步还不需要 `QueryClientProvider`。

#### 验证

```bash
pnpm exec tsc --noEmit
pnpm dev
```

打开页面后点「文章」和「关于」，地址分别是 `/` 和 `/about`。再手动打开 `/posts/hello`，页面应显示 `当前 slug：hello`。三处都能切换，第 1 步就完成了。

---

### V1 第 2 步：Markdown 文章组织与 Frontmatter 解析 ✅

要做的事：
1. 在 `src/content/posts/` 下新建 3 篇示例 `.md` 文章，每篇顶部包含 frontmatter（`title`、`date`、`summary`、`tags`、`draft`）。
2. 在 `src/types/blog.ts` 定义 `Post` 和 `TocItem`。
3. 在 `src/lib/posts.ts` 用 `import.meta.glob("../content/posts/*.md", { query: "?raw", import: "default", eager: true })` 读取所有文章，解析 frontmatter 与正文，按日期倒序排序，并过滤掉 `draft: true` 的文章；同时提供一个提取 `##` / `###` 标题生成目录（TOC）的工具函数。

完成标准：控制台或首页能打印出 3 篇文章的 `slug`、`title`、`date`、`tags` 和正文内容。


第 2 步把文章放进 `src/content/posts/`，用 Vite 在构建时读成字符串，再自己拆 frontmatter。站点列表用已发布文章；首页先把三篇都打出来，用来确认解析是否正确。

#### 1. 三篇示例文章

`src/content/posts/getting-started.md`：

```md
---
title: 用 Vite 搭一个博客
date: 2026-12-01
summary: 记录这个博客的技术选型和目录约定。
tags:
  - vite
  - react
draft: false
---

## 为什么用本地 Markdown

文章先放在仓库里，改完重新构建就能更新。

## 目录里有什么

### 文章文件

每篇文章一个 `.md` 文件，文件名就是 URL 里的 slug。

### 元信息

标题、日期和标签写在开头的 frontmatter 里。
```

`src/content/posts/react-router-notes.md`：

```md
---
title: React Router 笔记
date: 2026-12-10
summary: 嵌套路由和动态参数在这个项目里怎么用。
tags:
  - react
  - router
draft: false
---

## 嵌套路由

顶栏放在布局组件里，页面内容通过 `Outlet` 换。

## 动态参数

### slug

`/posts/:slug` 里的 `slug` 对应 Markdown 文件名。
```

`src/content/posts/draft-idea.md`：

```md
---
title: 一篇还没写完的草稿
date: 2026-12-14
summary: 这篇标记为草稿，正式列表里不应出现。
tags:
  - draft
draft: true
---

## 待整理

这里的内容还没准备好发布。
```

`draft: true` 的那篇解析得到，但 `getPublishedPosts()` 会把它去掉。

#### 2. `src/types/blog.ts`

```ts
export interface Post {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  draft: boolean;
  content: string;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}
```

#### 3. `src/lib/posts.ts`

`import.meta.glob` 的路径相对这个文件：`src/lib/posts.ts` 读 `src/content/posts/*.md`，所以是 `../content/posts/*.md`。`query: "?raw"` 拿到的是文件原文，不是被当成模块执行。

目录的 `id` 按后面 `rehype-slug` 的规则生成：小写、去掉标点、空格换成 `-`，重复标题依次加 `-1`、`-2`。这样第 4 步的标题锚点能和目录对上。

```ts
import type { Post, TocItem } from "@/types/blog";

const modules = import.meta.glob<string>("../content/posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function unquote(value: string) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseFrontmatter(raw: string) {
  const matched = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const data: Record<string, string | boolean | string[]> = {};
  if (!matched) return { data, content: raw };

  let listKey: string | null = null;
  for (const line of matched[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const item = line.match(/^\s*-\s+(.*)$/);
    if (item && listKey && Array.isArray(data[listKey])) {
      data[listKey].push(unquote(item[1]));
      continue;
    }
    listKey = null;
    const field = line.match(/^([\w-]+):\s*(.*)$/);
    if (!field) continue;
    const key = field[1];
    const value = field[2].trim();
    if (value === "") {
      data[key] = [];
      listKey = key;
    } else if (value === "true" || value === "false") {
      data[key] = value === "true";
    } else {
      data[key] = unquote(value);
    }
  }

  return { data, content: raw.slice(matched[0].length).trim() };
}

function toPost(path: string, raw: string): Post {
  const { data, content } = parseFrontmatter(raw);
  const slug = path.split("/").pop()?.replace(/\.md$/, "") ?? path;
  return {
    slug,
    title: String(data.title ?? slug),
    date: String(data.date ?? ""),
    summary: String(data.summary ?? ""),
    tags: Array.isArray(data.tags) ? data.tags : [],
    draft: data.draft === true,
    content,
  };
}

export function getAllPosts(): Post[] {
  return Object.entries(modules)
    .map(([path, raw]) => toPost(path, raw))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPublishedPosts(): Post[] {
  return getAllPosts().filter((post) => !post.draft);
}

function headingId(text: string, seen: Map<string, number>) {
  const base =
    text
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-") || "section";
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

export function getToc(content: string): TocItem[] {
  const seen = new Map<string, number>();
  const items: TocItem[] = [];
  for (const line of content.split(/\r?\n/)) {
    const matched = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!matched) continue;
    const text = matched[2].trim();
    items.push({
      id: headingId(text, seen),
      text,
      level: matched[1].length as 2 | 3,
    });
  }
  return items;
}
```

#### 4. 在首页临时确认

把 `src/pages/HomePage.tsx` 换成下面这样。第 3 步做正式列表时，页面改用 `getPublishedPosts()`，并删掉 `console.log`。

```tsx
import { getAllPosts, getPublishedPosts, getToc } from "@/lib/posts";

export function HomePage() {
  const posts = getAllPosts();
  console.log(
    posts.map((post) => ({
      slug: post.slug,
      title: post.title,
      date: post.date,
      tags: post.tags,
      draft: post.draft,
      toc: getToc(post.content),
      content: post.content,
    })),
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">文章</h1>
      <p className="text-sm text-muted-foreground">
        全部 {posts.length} 篇，已发布 {getPublishedPosts().length} 篇。
      </p>
      <ul className="space-y-3">
        {posts.map((post) => (
          <li key={post.slug}>
            <p className="font-medium">
              {post.title}
              {post.draft ? "（草稿）" : ""}
            </p>
            <p className="text-sm text-muted-foreground">
              {post.date} · {post.tags.join(" / ")}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

#### 验证

运行 `pnpm exec tsc --noEmit` 和 `pnpm dev`。首页应显示 3 篇，其中草稿那篇带「（草稿）」，已发布数量是 2。控制台里每篇都有 `slug`、`title`、`date`、`tags`、正文，以及从 `##` / `###` 提取出的目录。


---

### V1 第 3 步：首页文章列表（标签筛选 + 标题搜索 + URL 同步）✅

要做的事：
1. 在 `HomePage.tsx` 展示文章卡片列表（标题、日期、摘要、标签、预计阅读时间）。
2. 聚合所有文章的标签，支持点击标签筛选；支持输入关键词按标题/摘要筛选。
3. 把当前选中的 `tag` 和搜索词 `q` 同步到 URL（`useSearchParams`），刷新页面不丢筛选状态。

完成标准：点击标签或输入关键词可实时筛选列表，刷新浏览器后筛选结果保持不变。

第 3 步只替换 `src/pages/HomePage.tsx`。列表用 `getPublishedPosts()`，草稿不会出现。筛选条件放在地址栏的 `tag` 和 `q` 上，刷新后还在。

把整个文件换成下面的内容。第 2 步里的 `console.log` 和 `getAllPosts` 一并去掉。

```tsx
import { Link, useSearchParams } from "react-router-dom";
import { getPublishedPosts } from "@/lib/posts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function readingMinutes(content: string) {
  const length = content.replace(/\s/g, "").length;
  return Math.max(1, Math.ceil(length / 400));
}

export function HomePage() {
  const posts = getPublishedPosts();
  const [params, setParams] = useSearchParams();
  const tag = params.get("tag") ?? "";
  const q = params.get("q") ?? "";

  const tags = [...new Set(posts.flatMap((post) => post.tags))].sort();
  const keyword = q.trim().toLowerCase();
  const filtered = posts.filter((post) => {
    const matchesTag = !tag || post.tags.includes(tag);
    const matchesQuery =
      !keyword ||
      post.title.toLowerCase().includes(keyword) ||
      post.summary.toLowerCase().includes(keyword);
    return matchesTag && matchesQuery;
  });

  function setTag(next: string) {
    const following = new URLSearchParams(params);
    if (next) following.set("tag", next);
    else following.delete("tag");
    setParams(following, { replace: true });
  }

  function setQuery(next: string) {
    const following = new URLSearchParams(params);
    if (next) following.set("q", next);
    else following.delete("q");
    setParams(following, { replace: true });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">文章</h1>
        <Input
          value={q}
          placeholder="搜索标题或摘要"
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setTag("")}>
            <Badge variant={tag === "" ? "default" : "outline"}>全部</Badge>
          </button>
          {tags.map((item) => (
            <button key={item} type="button" onClick={() => setTag(item)}>
              <Badge variant={tag === item ? "default" : "outline"}>{item}</Badge>
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">没有匹配的文章。</p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((post) => (
            <li key={post.slug}>
              <Card>
                <CardHeader>
                  <CardTitle>
                    <Link to={`/posts/${post.slug}`} className="hover:underline">
                      {post.title}
                    </Link>
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {post.date} · {readingMinutes(post.content)} 分钟阅读
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{post.summary}</p>
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((item) => (
                      <button key={item} type="button" onClick={() => setTag(item)}>
                        <Badge variant="secondary">{item}</Badge>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

`useSearchParams` 读到的就是地址栏。输入「路由」时地址变成 `/?q=路由`；再点标签 `react`，变成 `/?q=路由&tag=react`。`replace: true` 会替换当前历史记录，避免每打一个字就多一条后退记录。清空输入或点「全部」时删掉对应参数，地址回到 `/`。

阅读时间按正文字数粗算：去掉空白后每 400 字 1 分钟，不足 1 分钟按 1 分钟。示例文章都很短，所以都会显示 1 分钟。

#### 验证

1. `pnpm exec tsc --noEmit` 通过。
2. 首页只有两篇已发布文章，草稿不在列表里。
3. 点 `react`，只剩带这个标签的文章，地址栏出现 `tag=react`。刷新后筛选还在。
4. 搜索框输入 `Vite`，列表按标题或摘要缩小。刷新后关键词还在。
5. 点文章标题能进入 `/posts/文件名`。详情页仍是第 1 步的占位内容，下一阶段再换成正文。

---

### V1 第 4 步：文章详情页（Markdown 渲染 + 目录 + 阅读进度 + 分享）✅

要做的事：
1. `MarkdownContent.tsx`：用 `react-markdown` + `remark-gfm` + `rehype-slug` + `rehype-highlight` 渲染正文，引入 `highlight.js` 代码高亮样式。
2. `TableOfContents.tsx`：展示文章目录，点击可平滑滚动到对应标题锚点。
3. `ReadingProgress.tsx`：页面顶部细进度条，监听滚动实时更新阅读百分比。
4. `ShareButton.tsx`：点击复制当前文章链接并给出「已复制」反馈。
5. `PostDetailPage.tsx`：根据 `:slug` 查找文章，找不到时展示友好 404 提示；动态更新 `document.title`。

完成标准：进入文章页能看到排版良好的 Markdown、代码高亮、可点击跳转的目录、随滚动变化的进度条，以及复制链接功能。

第 4 步直接改现有的 `src/pages/PostPage.tsx`，路由不用动。目录锚点沿用 `getToc` 已经生成的 `id`，和 `rehype-slug` 写到标题上的 `id` 是同一套规则。

示例文章都很短，页面几乎滚不动，进度条会停在 0，也看不到代码高亮。在 `getting-started.md` 正文末尾加上这一段再验证：

````md
## 一段示例代码

下面这段用来确认高亮：

```ts
export const blogName = "personal-blog";
```

多留几段文字，页面才滚得动。

多留几段文字，页面才滚得动。

多留几段文字，页面才滚得动。
````

#### 1. 加宽布局

`src/layouts/BlogLayout.tsx` 里顶栏和 `<main>` 的 `max-w-3xl` 都改成 `max-w-5xl`，详情页右侧才放得下目录。

#### 2. `src/components/MarkdownContent.tsx`

```tsx
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import "highlight.js/styles/github.css";

const components: Components = {
  h2: (props) => (
    <h2 className="mt-8 scroll-mt-20 text-xl font-semibold" {...props} />
  ),
  h3: (props) => (
    <h3 className="mt-6 scroll-mt-20 text-lg font-semibold" {...props} />
  ),
  p: (props) => <p className="mt-4 leading-7" {...props} />,
  ul: (props) => <ul className="mt-4 list-disc space-y-1 pl-6" {...props} />,
  ol: (props) => <ol className="mt-4 list-decimal space-y-1 pl-6" {...props} />,
  a: (props) => <a className="underline underline-offset-4" {...props} />,
  pre: (props) => <pre className="mt-4 overflow-x-auto rounded-lg text-sm" {...props} />,
  code: ({ className, children, ...props }) =>
    className ? (
      <code className={className} {...props}>
        {children}
      </code>
    ) : (
      <code className="rounded bg-muted px-1 py-0.5 text-sm" {...props}>
        {children}
      </code>
    ),
};

export function MarkdownContent({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeSlug, rehypeHighlight]}
      components={components}
    >
      {content}
    </ReactMarkdown>
  );
}
```

`scroll-mt-20` 给标题留出顶栏高度，点目录跳过去时标题不会被挡住。围栏代码块带 `className`，行内代码没有，所以两者样式分开。

#### 3. `src/components/TableOfContents.tsx`

```tsx
import type { TocItem } from "@/types/blog";

export function TableOfContents({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null;

  function scrollToHeading(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  }

  return (
    <nav className="text-sm lg:sticky lg:top-20">
      <p className="mb-2 font-medium">目录</p>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id} className={item.level === 3 ? "pl-3" : undefined}>
            <a
              href={`#${item.id}`}
              className="text-muted-foreground hover:text-foreground"
              onClick={(event) => {
                event.preventDefault();
                scrollToHeading(item.id);
              }}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
```

#### 4. `src/components/ReadingProgress.tsx`

滚动的是窗口，不是某个内部容器。文章比窗口短时，可滚动高度是 0，进度保持 0。

```tsx
import { useEffect, useState } from "react";

export function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function onScroll() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const next = scrollable <= 0 ? 0 : (window.scrollY / scrollable) * 100;
      setProgress(Math.min(100, Math.max(0, next)));
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-50 h-1">
      <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
    </div>
  );
}
```

#### 5. `src/components/ShareButton.tsx`

```tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ShareButton() {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <Button variant="outline" size="sm" onClick={copyLink}>
      {copied ? "已复制" : "复制链接"}
    </Button>
  );
}
```

#### 6. 替换 `src/pages/PostPage.tsx`

```tsx
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { MarkdownContent } from "@/components/MarkdownContent";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ShareButton } from "@/components/ShareButton";
import { TableOfContents } from "@/components/TableOfContents";
import { getPublishedPosts, getToc } from "@/lib/posts";

export function PostPage() {
  const { slug = "" } = useParams();
  const post = getPublishedPosts().find((item) => item.slug === slug);

  useEffect(() => {
    document.title = post ? `${post.title} · 个人博客` : "未找到文章";
    return () => {
      document.title = "个人博客";
    };
  }, [post?.title]);

  if (!post) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">没有这篇文章</h1>
        <p className="text-sm text-muted-foreground">它可能是草稿，或链接写错了。</p>
        <Link to="/" className="text-sm underline">
          返回首页
        </Link>
      </div>
    );
  }

  return (
    <>
      <ReadingProgress />
      <article className="space-y-6">
        <header className="space-y-3">
          <h1 className="text-3xl font-bold">{post.title}</h1>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">{post.date}</p>
            <ShareButton />
          </div>
        </header>
        <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_12rem]">
          <TableOfContents items={getToc(post.content)} />
          <div className="lg:order-first">
            <MarkdownContent content={post.content} />
          </div>
        </div>
      </article>
    </>
  );
}
```

窄屏时目录在正文上面。宽屏时 `lg:order-first` 把正文放到左栏，目录留在右栏并粘住。

#### 验证

1. `pnpm exec tsc --noEmit` 通过。
2. 从首页点进「用 Vite 搭一个博客」。能看到标题层级、代码块有高亮颜色。
3. 点目录里的「一段示例代码」，页面平滑滚到该标题，地址栏带上对应 `#`。
4. 向下滚动时，窗口最顶部的细条变长。
5. 点「复制链接」，按钮短暂变成「已复制」，粘贴出来是当前文章地址。
6. 打开 `/posts/draft-idea` 和 `/posts/missing`，都显示「没有这篇文章」，浏览器标题是「未找到文章」。

---

### V1 第 5 步：深色模式与关于页 ✅

要做的事：
1. 在 `src/stores/themeStore.ts` 用 Zustand + `persist` 管理 `light / dark` 主题，切换时给 `<html>` 增删 `dark` 类名。
2. 在 `BlogLayout.tsx` 顶栏加入主题切换按钮。
3. 完成 `AboutPage.tsx`（个人简介、技术栈、联系方式）。

完成标准：切换深色/浅色模式全局生效，刷新页面后主题选择保留。

第 5 步给 `<html>` 加上或去掉 `dark`。你的 `index.css` 里，深色变量写在 `.dark` 上，Tailwind 的 `dark:` 也只在这个类的子元素上生效，所以类名要加在 `document.documentElement` 上，不要加在页面里的某个 `div` 上。

#### 1. `src/stores/themeStore.ts`

```ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: "light",
      toggleTheme: () => {
        const theme = get().theme === "dark" ? "light" : "dark";
        applyTheme(theme);
        set({ theme });
      },
    }),
    {
      name: "blog-theme",
      onRehydrateStorage: () => (state) => {
        if (state) applyTheme(state.theme);
      },
    },
  ),
);
```

`persist` 会把选择存进 `localStorage` 的 `blog-theme`。刷新后 Zustand 先用默认的 `light`，再读出上次的值；`onRehydrateStorage` 负责在读完后立刻改 `<html>` 的类名。第一次打开深色时，页面可能先闪一下白色，这是这次读取顺序造成的。

#### 2. 顶栏按钮

`BlogLayout.tsx` 顶栏那一层现在是 `max-w-3xl`，正文是 `max-w-5xl`。把顶栏也改成 `max-w-5xl`，按钮才和内容对齐。导航旁边加上切换按钮：

```tsx
import { useEffect } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/themeStore";

const links = [
  { to: "/", label: "文章", end: true },
  { to: "/about", label: "关于", end: false },
];

export function BlogLayout() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <NavLink to="/" className="font-semibold">
            个人博客
          </NavLink>
          <div className="flex items-center gap-4">
            <nav className="flex gap-4 text-sm">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    isActive ? "text-foreground" : "text-muted-foreground"
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              {theme === "dark" ? "浅色" : "深色"}
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
```

按钮上的文字是「即将切过去的模式」。当前是浅色时显示「深色」。

代码块用的是 `highlight.js/styles/github.css`，这是一套浅色配色。页面切到深色后，代码块背景仍会是浅色。要跟着变的话，可以把 `MarkdownContent.tsx` 里的那行样式换成 `highlight.js/styles/github-dark.css`，但这样浅色模式下代码块会偏暗。这一步先保持原样即可。

#### 3. `src/pages/AboutPage.tsx`

简介、技术栈和联系方式先写成你自己的内容，下面只是结构：

```tsx
const stack = ["TypeScript", "React", "Vite", "React Router", "Tailwind CSS", "Zustand"];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">关于</h1>
        <p className="text-sm leading-7 text-muted-foreground">
          这里写一段个人简介：你在学什么、这个博客用来记录什么。
        </p>
      </header>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">技术栈</h2>
        <ul className="flex flex-wrap gap-2">
          {stack.map((item) => (
            <li key={item} className="rounded-full border px-3 py-1 text-sm">
              {item}
            </li>
          ))}
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold">联系</h2>
        <p className="text-sm text-muted-foreground">
          邮箱：you@example.com
        </p>
        <p className="text-sm">
          <a className="underline" href="https://github.com/your-name">
            GitHub
          </a>
        </p>
      </section>
    </div>
  );
}
```

#### 验证

1. `pnpm exec tsc --noEmit` 通过。
2. 点「深色」后，首页、文章页、关于页的背景和文字一起变暗。再点「浅色」恢复。
3. 停在深色模式，刷新页面。主题仍是深色。开发者工具 → Application → Local Storage 里能看到 `blog-theme`。

---

### V1 第 6 步：接入 Giscus 评论 ✅

要做的事：
1. 安装 `@giscus/react`。
2. 在 GitHub 上准备一个公开仓库并开启 Discussions，前往 [giscus.app](https://giscus.app/zh-CN) 获取 `repo`、`repoId`、`category`、`categoryId`。
3. 写 `src/components/GiscusComments.tsx`，接入文章详情页底部，并将当前深色/浅色主题同步传给 Giscus 的 `theme` 属性。

完成标准：文章页底部正常加载 Giscus 评论区，使用 GitHub 登录可发表评论，切换站点深色模式时评论区主题同步切换。

第 6 步安装评论组件，把 Giscus 配在 `.env.local` 里，再挂到文章正文下面。评论按文章地址分开，`/posts/getting-started` 和另一篇文章不会共用一条讨论。

#### 1. 安装

在 `personal-blog` 目录执行：

```bash
pnpm add @giscus/react
```

#### 2. 在 GitHub 上打开讨论区

1. 选一个**公开**仓库。Giscus 读不到私有仓库。
2. 打开仓库的 Settings → General → Features，勾选 **Discussions**。
3. 进入 Discussions，新建一个分类，名字用 `Comments`。分类类型选 **Announcement**。这种类型只有维护者能手工开新帖，页面上的评论由 Giscus 创建。

#### 3. 从 giscus.app 复制四个值

打开 [giscus.app/zh-CN](https://giscus.app/zh-CN)，按下面填写：

- 语言：中文
- 仓库：`你的用户名/仓库名`
- 页面与讨论的映射关系：**pathname**
- Discussion 分类：刚建的 `Comments`
- 主题先选「浅色」，代码里会改成跟随站点

```js
<script src="https://giscus.app/client.js"
        data-repo="liucf3995/my-personal-blog"
        data-repo-id="R_kgDOWTw3ug"
        data-category="Comments"
        data-category-id="DIC_kwDOWTw3us4DNfur"
        data-mapping="pathname"
        data-strict="0"
        data-reactions-enabled="1"
        data-emit-metadata="0"
        data-input-position="bottom"
        data-theme="preferred_color_scheme"
        data-lang="zh-CN"
        crossorigin="anonymous"
        async>
</script>
```

页面下方的配置里会给出四个值，对应：

| 配置项 | 环境变量 |
|---|---|
| `data-repo` | `VITE_GISCUS_REPO` |
| `data-repo-id` | `VITE_GISCUS_REPO_ID` |
| `data-category` | `VITE_GISCUS_CATEGORY` |
| `data-category-id` | `VITE_GISCUS_CATEGORY_ID` |

在项目根目录新建 `.env.local`（这个文件名匹配 `.gitignore` 里的 `*.local`，不会进 Git）：

```bash
VITE_GISCUS_REPO=你的用户名/仓库名
VITE_GISCUS_REPO_ID=R_kgD开头的那串
VITE_GISCUS_CATEGORY=Comments
VITE_GISCUS_CATEGORY_ID=DIC_kwD开头的那串
```

改完环境变量要**重新启动** `pnpm dev`，Vite 只在启动时读取 `.env.local`。

#### 4. `src/components/GiscusComments.tsx`

```tsx
import Giscus from "@giscus/react";
import { useThemeStore } from "@/stores/themeStore";

export function GiscusComments() {
  const theme = useThemeStore((state) => state.theme);
  const env = import.meta.env;
  const repo = env.VITE_GISCUS_REPO;
  const repoId = env.VITE_GISCUS_REPO_ID;
  const category = env.VITE_GISCUS_CATEGORY;
  const categoryId = env.VITE_GISCUS_CATEGORY_ID;

  if (!repo || !repoId || !category || !categoryId) {
    return (
      <p className="text-sm text-muted-foreground">
        评论区还没配置。请在 .env.local 中填入 Giscus 的仓库和分类。
      </p>
    );
  }

  return (
    <Giscus
      repo={repo}
      repoId={repoId}
      category={category}
      categoryId={categoryId}
      mapping="pathname"
      strict="0"
      reactionsEnabled="1"
      emitMetadata="0"
      inputPosition="bottom"
      lang="zh-CN"
      theme={theme}
    />
  );
}
```

`theme` 直接用 store 里的 `"light"` 或 `"dark"`。切换顶栏主题时，这个组件会把新主题发给评论 iframe，不用整页刷新。`mapping="pathname"` 表示用当前路径区分讨论串。`strict="0"` 表示这篇文章还没有讨论时，由 Giscus 新建一条。

#### 5. 放到文章正文下面

在 `PostPage.tsx` 里引入组件，放进左侧正文那一栏、`MarkdownContent` 后面，这样评论在文章下方，不会挤进右侧目录：

```tsx
import { GiscusComments } from "@/components/GiscusComments";
```

```tsx
<div className="space-y-10 lg:order-first">
  <MarkdownContent content={post.content} />
  <GiscusComments />
</div>
```

#### 验证

1. `pnpm exec tsc --noEmit` 通过。
2. 打开一篇已发布文章，底部出现 Giscus 评论框。用 GitHub 登录后发一条评论，仓库 Discussions 的 `Comments` 分类里能看到对应讨论。
3. 再打开另一篇文章，评论区是空的，不显示上一篇的评论。
4. 点顶栏「深色 / 浅色」，评论区背景跟着变。若没变，确认改过 `.env.local` 之后已经重启过开发服务器。

---

### V1 第 7 步：构建与部署上线（GitHub Pages）✅

要做的事：
1. 在 `vite.config.ts` 配好 `base`（若部署在子路径如 `/my-blog/`），或使用 `HashRouter` / GitHub Pages `404.html` 回退避免刷新文章页 404。
2. 执行 `pnpm build && pnpm preview` 本地验证生产包。
3. 部署到 GitHub Pages（或 Cloudflare Pages / Vercel），验证公网地址可正常打开文章、刷新不 404、Giscus 评论可用。

完成标准：拥有一个可公开访问的个人博客网址，V1 全部功能线上可用。


第 7 步把站点发布到 GitHub Pages。项目页面的地址会是 `https://liucf3995.github.io/my-personal-blog/`，所以构建时资源路径要带上 `/my-personal-blog/`。本地 `pnpm dev` 仍走根路径 `/`，不用改日常开发地址。

不要改成 `HashRouter`。Giscus 按路径区分文章，哈希路由会让所有文章共用同一条评论。

#### 1. 改 `vite.config.ts`

`base` 只在 `pnpm build` 时加上仓库名。`pnpm dev` 仍然是 `http://localhost:5173/`。

```ts
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  base: command === "build" ? "/my-personal-blog/" : "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
}));
```

#### 2. 改 `src/App.tsx` 的 `BrowserRouter`

`import.meta.env.BASE_URL` 会跟着上面的 `base` 走。开发时是 `/`，构建后是 `/my-personal-blog/`。React Router 的 `basename` 不要末尾斜杠。

```tsx
const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      {/* 路由不用改 */}
    </BrowserRouter>
  );
}
```

#### 3. 构建时复制一份 `404.html`

GitHub Pages 没有 `posts/某篇文章` 这个真实文件。刷新文章页时，它会去找 `404.html`。把 `index.html` 复制成 `404.html` 后，刷新仍能打开这套单页应用，地址栏里的路径也还在。

把 `package.json` 的 `build` 改成：

```json
"build": "tsc -b && vite build && cp dist/index.html dist/404.html"
```

然后在 `personal-blog` 目录执行：

```bash
pnpm build && pnpm preview
```

用终端里打印的地址，后面加上仓库名打开，例如 `http://localhost:4173/my-personal-blog/`。首页、关于页、文章页都能打开，再刷新文章页确认不是 Vite 的 404。

构建会读取 `.env.local`，Giscus 的四个配置会被写进打包结果。这个文件不用提交。

#### 4. 推到 `my-personal-blog` 的 `gh-pages` 分支

代码仍留在 `my-webs` 里。只把 `dist` 推到评论所用的那个公开仓库，不覆盖它的 `main`。

```bash
pnpm add -D gh-pages
```

在 `package.json` 的 `scripts` 里加上：

```json
"deploy": "pnpm build && gh-pages -d dist -r https://github.com/liucf3995/my-personal-blog.git"
```

执行：

```bash
pnpm deploy
```

第一次会要求登录 GitHub。完成后打开 `my-personal-blog` 仓库的 Settings → Pages：

- Source 选 **Deploy from a branch**
- Branch 选 **gh-pages**，目录选 **/ (root)**
- 保存

一两分钟后打开 `https://liucf3995.github.io/my-personal-blog/`。

#### 验证

1. 首页能看到两篇已发布文章，草稿不出现。
2. 打开一篇文章后刷新，页面仍在，不是 GitHub 的 404。
3. 深色模式切换后刷新，选择还在。
4. 评论框能加载。线上路径是 `/my-personal-blog/posts/getting-started`，和本地的 `/posts/getting-started` 不同，所以会新开一条 GitHub Discussion。你在 localhost 发的那条 `#2` 仍在，只是不会出现在线上这篇文章下面。

---

## 三、第二阶段（V2）：升级为 Supabase 动态博客

V1 完成后，再按以下 6 步把数据源从本地 `.md` 升级为 Supabase：

### V2 第 1 步：创建 Supabase 项目与数据库表 ✅

要做的事：
1. 在 Supabase 新建项目，获取 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`，写入 `.env.local`（不提交到 Git）。
2. 在 SQL Editor 创建 4 张表并开启 RLS（Row Level Security）：
   - `posts`（`id`、`slug` 唯一、`title`、`summary`、`content`、`tags`、`published`、`author_id`、`created_at`、`updated_at`）
   - `comments`（`id`、`post_id`、`user_id`、`author_name`、`content`、`created_at`）
   - `likes`（`post_id`、`user_id`，联合唯一索引防重复点赞）
   - `bookmarks`（`post_id`、`user_id`，联合唯一索引防重复收藏）
3. 配置 RLS 策略：所有人可读已发布文章与评论；仅作者可写/改/删文章；登录用户可增删自己的点赞、收藏与评论。

完成标准：4 张表和 RLS 策略在 Supabase 控制台生效，手动插入 1 篇测试文章。

第 1 步只在 Supabase 控制台里建项目和表，先不改博客代码。`.env.local` 里已有的 Giscus 配置保留，把 Supabase 的两行追加在后面。

#### 1. 建项目并拿到两个公开配置

1. 打开 [supabase.com/dashboard](https://supabase.com/dashboard)，新建一个项目，记下数据库密码。
2. 进入 Project Settings → API Keys。
3. 复制 **Project URL** 和 **anon public** key。anon key 会放进前端，用来在你稍后写的权限规则内访问数据库。不要复制 **service_role**，它能绕过所有权限，不能写进 `VITE_` 变量，也不能提交。

在 `personal-blog/.env.local` 末尾加上：

```bash
VITE_SUPABASE_URL=https://你的项目ref.supabase.co
VITE_SUPABASE_ANON_KEY=你的anon_key
```

改完后如果开发服务器正在跑，需要重启一次。这一步还不会用到这两个值。

#### 2. 在 SQL Editor 里整段执行

打开 Supabase 的 SQL Editor，新建查询，贴进去执行。四张表都会打开 RLS。没有对应策略时，浏览器里的匿名访问读不到、也写不进数据。

```sql
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  content text not null default '',
  tags text[] not null default '{}',
  published boolean not null default false,
  author_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null default '',
  content text not null,
  created_at timestamptz not null default now()
);

create table public.likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table public.bookmarks (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index comments_post_id_idx on public.comments (post_id);

alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.bookmarks enable row level security;

create policy "已发布文章所有人可读"
  on public.posts for select
  using (published = true or auth.uid() = author_id);

create policy "登录用户只能以自己的身份写文章"
  on public.posts for insert
  to authenticated
  with check (auth.uid() = author_id);

create policy "作者可以修改自己的文章"
  on public.posts for update
  to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

create policy "作者可以删除自己的文章"
  on public.posts for delete
  to authenticated
  using (auth.uid() = author_id);

create policy "评论所有人可读"
  on public.comments for select
  using (true);

create policy "登录用户只能发表自己的评论"
  on public.comments for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "用户可以删除自己的评论"
  on public.comments for delete
  to authenticated
  using (auth.uid() = user_id);

create policy "点赞所有人可读"
  on public.likes for select
  using (true);

create policy "登录用户只能给自己点赞"
  on public.likes for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "用户可以取消自己的点赞"
  on public.likes for delete
  to authenticated
  using (auth.uid() = user_id);

create policy "用户只能看自己的收藏"
  on public.bookmarks for select
  to authenticated
  using (auth.uid() = user_id);

create policy "登录用户只能收藏到自己名下"
  on public.bookmarks for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "用户可以取消自己的收藏"
  on public.bookmarks for delete
  to authenticated
  using (auth.uid() = user_id);
```

`likes` 和 `bookmarks` 的主键是 `(post_id, user_id)`，同一个人不能对同一篇文章点两次赞或收藏两次。`author_id` 允许先空着，因为你还没做登录。第 2 步有了账号之后，从网页保存的文章会写上当前用户的 id，策略只允许本人修改和删除。

#### 3. 插入一篇测试文章

SQL Editor 使用项目管理员身份，不受上面的 RLS 限制，所以现在就能插入。Table Editor 里也可以手动加一行。

```sql
insert into public.posts (slug, title, summary, content, tags, published)
values (
  'hello-supabase',
  '第一篇来自 Supabase 的文章',
  '用来确认表和读取权限已经生效。',
  E'## 写入成功\n\n如果首页以后能看到这篇，说明数据库已经接通。',
  array['supabase'],
  true
);
```

#### 验证

1. Table Editor 里能看到 `posts`、`comments`、`likes`、`bookmarks`。`posts` 中有 `hello-supabase`，`published` 为 true。
2. 打开 `posts` → RLS policies，上面的四条策略都在。另外三张表也能看到对应策略。
3. `.env.local` 里同时还有原来的 `VITE_GISCUS_*` 和这两行 Supabase 配置，且这个文件没有被 Git 跟踪。

---

### V2 第 2 步：接入 Supabase Auth 登录 ✅

要做的事：
1. 安装 `@supabase/supabase-js` 和 `@tanstack/react-query`，初始化 `src/lib/supabase.ts`。
2. 写 `useAuth` Hook 监听 `supabase.auth.onAuthStateChange`，在顶栏显示登录/退出按钮与当前用户头像/邮箱。
3. 完成 `/login` 页面（支持邮箱密码登录或 GitHub OAuth）。

完成标准：用户可正常登录、退出，刷新页面后登录态保持。

第 2 步先把邮箱登录做通。GitHub 登录要额外配 OAuth，放在最后，邮箱能登录、退出、刷新后仍在线，这一步就算完成。

#### 1. 安装依赖

在 `personal-blog` 目录执行：

```bash
pnpm add @supabase/supabase-js @tanstack/react-query
```

Supabase 控制台里先做两处设置，否则注册后登不进来：

1. **Authentication → Sign In / Providers → Email** 保持开启。学习阶段把 **Confirm email** 关掉，注册完会直接拿到登录态。若保持开启，就要先去邮箱点确认链接。
2. **Authentication → URL Configuration** 里，Site URL 填 `http://localhost:5173`。Redirect URLs 加上 `http://localhost:5173/**` 和 `https://liucf3995.github.io/my-personal-blog/**`。

#### 2. `src/lib/supabase.ts`

```ts
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error("缺少 VITE_SUPABASE_URL 或 VITE_SUPABASE_ANON_KEY");
}

export const supabase = createClient(url, key);
```

这里的 key 用 anon 或 Publishable key 都可以。Supabase 会把登录态存在浏览器的 `localStorage` 里，所以刷新后会话还在。

#### 3. `src/hooks/useAuth.ts`

```ts
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setLoading(false);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return {
    session,
    user: session?.user ?? null,
    loading,
  };
}
```

`getSession()` 负责刷新后的第一次读取。之后登录、退出都会走 `onAuthStateChange`。

#### 4. `src/main.tsx` 包上 QueryClient

这一步还不用它拉文章，先装上，下一步接 Supabase 数据时直接用。

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./App.tsx";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
```

#### 5. `src/pages/LoginPage.tsx`

```tsx
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    if (mode === "sign-in") {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      setSubmitting(false);
      if (signInError) {
        setError(signInError.message);
        return;
      }
      navigate("/");
      return;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });
    setSubmitting(false);
    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    if (data.session) {
      navigate("/");
      return;
    }
    setMessage("注册成功。请到邮箱确认后再登录。");
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">
        {mode === "sign-in" ? "登录" : "注册"}
      </h1>
      <Input
        type="email"
        required
        placeholder="邮箱"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Input
        type="password"
        required
        minLength={6}
        placeholder="密码，至少 6 位"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
      <Button type="submit" disabled={submitting}>
        {submitting ? "提交中…" : mode === "sign-in" ? "登录" : "注册"}
      </Button>
      <button
        type="button"
        className="block text-sm text-muted-foreground underline"
        onClick={() => {
          setMode(mode === "sign-in" ? "sign-up" : "sign-in");
          setError("");
          setMessage("");
        }}
      >
        {mode === "sign-in" ? "没有账号？去注册" : "已有账号？去登录"}
      </button>
    </form>
  );
}
```

在 `App.tsx` 的布局路由里加上：

```tsx
import { LoginPage } from "@/pages/LoginPage";

<Route path="login" element={<LoginPage />} />
```

#### 6. 顶栏显示邮箱和退出

`BlogLayout.tsx` 里，主题按钮左边加上这段：

```tsx
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";

const { user, loading } = useAuth();
const email = user?.email ?? "";
const initial = email.slice(0, 1).toUpperCase();
```

```tsx
{loading ? null : user ? (
  <div className="flex items-center gap-2 text-sm">
    <span className="flex size-7 items-center justify-center rounded-full bg-muted text-xs">
      {initial}
    </span>
    <span className="hidden text-muted-foreground sm:inline">{email}</span>
    <Button
      variant="outline"
      size="sm"
      onClick={() => supabase.auth.signOut()}
    >
      退出
    </Button>
  </div>
) : (
  <Button variant="outline" size="sm" render={<Link to="/login" />}>
    登录
  </Button>
)}
```

这个 `Button` 来自 Base UI。如果 `render` 类型报错，改成普通链接：

```tsx
<Link to="/login" className="text-sm underline">
  登录
</Link>
```

邮箱用户没有头像地址，所以用邮箱首字母做圆标。

#### 7. 可选：GitHub 登录

邮箱流程通过后再做。在 GitHub → Settings → Developer settings → OAuth Apps 新建应用：

- Homepage URL：`http://localhost:5173`
- Authorization callback URL：`https://你的项目ref.supabase.co/auth/v1/callback`

把 Client ID 和 Client Secret 填进 Supabase 的 **Authentication → Providers → GitHub**。登录页再加一个按钮，放在 `src/pages/LoginPage.tsx` 里，不要放进 `handleSubmit`。`handleSubmit` 只处理邮箱和密码。这段是另一个按钮的点击函数。

在 `handleSubmit` 后面、`return` 前面加这个函数：

```tsx
async function signInWithGitHub() {
  setError("");
  const { error: oauthError } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: {
      redirectTo: new URL(import.meta.env.BASE_URL, window.location.origin).toString(),
    },
  });
  if (oauthError) setError(oauthError.message);
}
```

然后在表单里，提交按钮和「没有账号？去注册」之间加一个按钮：

```tsx
<Button type="button" variant="outline" onClick={signInWithGitHub}>
  使用 GitHub 登录
</Button>
```

`type="button"` 必须写上。不写的话，它在 `<form>` 里会被当成提交，又去走邮箱登录。

点下去后页面会离开本站，跳到 GitHub 授权，再跳回 Supabase，最后回到 `redirectTo` 那个地址。本地开发时就是 `http://localhost:5173/`。顶栏的 `useAuth` 会在跳回后读到会话，不用在这个函数里再调用 `navigate`。

#### 验证

1. `pnpm exec tsc --noEmit` 通过，然后 `pnpm dev`。
2. 打开 `/login`，用邮箱注册。关掉了邮箱确认时，应直接回到首页，顶栏出现首字母、邮箱和「退出」。
3. 点「退出」，顶栏变回「登录」。
4. 再登录一次，刷新页面。邮箱还在，说明会话从 `localStorage` 恢复了。

---

### V2 第 3 步：文章读取切换为 TanStack Query + Supabase ✅

要做的事：
1. 封装 `src/api/posts.ts`（`getPublishedPosts`、`getPostBySlug`）。
2. `HomePage` 和 `PostDetailPage` 改用 `useQuery` 拉取 Supabase 数据，保留 V1 的标签筛选、搜索、目录、代码高亮和阅读进度。

完成标准：首页和详情页展示的是 Supabase 数据库里的文章。

第 3 步只改文章的来源。首页和详情页改成请求 Supabase 里 `published = true` 的行。标签筛选、搜索、目录、代码高亮和阅读进度都留着。本地 `src/content/posts` 里的文章不会再出现在页面上，除非你把它们插进 `posts` 表。

`src/main.tsx` 里还没有 `QueryClientProvider`。`useQuery` 必须包在它里面，否则页面会直接报错。先把它加上。

#### 1. `src/main.tsx`

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./App.tsx";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
```

#### 2. `src/api/posts.ts`

数据库里是 `created_at` 和 `published`，页面仍使用原来的 `Post` 类型。在这里做一次转换：`created_at` 变成 `date`，未发布变成 `draft`。

```ts
import { supabase } from "@/lib/supabase";
import type { Post } from "@/types/blog";

const columns = "slug, title, summary, content, tags, published, created_at";

interface PostRow {
  slug: string;
  title: string;
  summary: string;
  content: string;
  tags: string[] | null;
  published: boolean;
  created_at: string;
}

function toPost(row: PostRow): Post {
  const date = new Date(row.created_at);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return {
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    content: row.content,
    tags: row.tags ?? [],
    draft: !row.published,
    date: `${date.getFullYear()}-${month}-${day}`,
  };
}

export async function getPublishedPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select(columns)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(toPost);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const { data, error } = await supabase
    .from("posts")
    .select(columns)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) throw error;
  return data ? toPost(data) : null;
}
```

#### 3. 首页改为 `useQuery`

`HomePage.tsx` 顶部的导入换成：

```tsx
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { getPublishedPosts } from "@/api/posts";
```

组件里原来的 `const posts = getPublishedPosts();` 换成：

```tsx
const {
  data: posts = [],
  isPending,
  isError,
  error,
} = useQuery({
  queryKey: ["posts"],
  queryFn: getPublishedPosts,
});
```

在 `return` 里、标题那一块后面，先处理加载和失败。筛选逻辑不用改，它仍然作用在 `posts` 上。

```tsx
{isPending && <p className="text-sm text-muted-foreground">正在加载文章…</p>}
{isError && (
  <p className="text-sm text-destructive">
    {error instanceof Error ? error.message : "文章加载失败"}
  </p>
)}
```

原来的 `{filtered.length === 0 ? ...}` 改成加载结束后再判断：

```tsx
{!isPending && !isError && filtered.length === 0 ? (
  <p className="text-sm text-muted-foreground">没有匹配的文章。</p>
) : null}
{!isPending && !isError && filtered.length > 0 ? (
  <ul className="space-y-3">{/* 原来的卡片列表 */}</ul>
) : null}
```

#### 4. 详情页改为按 slug 查询

`PostPage.tsx` 的导入改为：

```tsx
import { useQuery } from "@tanstack/react-query";
import { getPostBySlug } from "@/api/posts";
import { getToc } from "@/lib/posts";
```

`getToc` 继续用本地那个函数，它只解析 Markdown 标题，不关心文章存在哪里。

用下面这段替换原来的 `const post = getPublishedPosts().find(...)`，并在 `if (!post)` 之前加上加载和错误：

```tsx
const {
  data: post,
  isPending,
  isError,
  error,
} = useQuery({
  queryKey: ["posts", slug],
  queryFn: () => getPostBySlug(slug),
  enabled: slug.length > 0,
});

if (isPending) {
  return <p className="text-sm text-muted-foreground">正在加载文章…</p>;
}

if (isError) {
  return (
    <p className="text-sm text-destructive">
      {error instanceof Error ? error.message : "文章加载失败"}
    </p>
  );
}
```

后面的 `if (!post)`、目录、`MarkdownContent`、阅读进度和 Giscus 保持不变。`useEffect` 里的 `post?.title` 也仍然有效。

#### 验证

1. `pnpm exec tsc --noEmit` 通过后执行 `pnpm dev`。
2. 首页应出现数据库里的 `hello-supabase`，不再出现「用 Vite 搭一个博客」这些本地 Markdown。
3. 点进这篇文章，能看到 `## 写入成功` 被渲染成标题，目录可以跳转。
4. 搜索 `Supabase`，或者点标签 `supabase`，列表会缩小。刷新后地址栏里的 `q` 和 `tag` 还在。
5. 打开 `/posts/不存在的-slug`，显示「没有这篇文章」。


#### 报错

##### 访问云端接口报错 403

```
GET https://iolpnzopfodldbufmqaq.supabase.co/rest/v1/posts?select=slug%2Ctitle%2Csummary%2Ccontent%2Ctags%2Cpublished%2Ccreated_at&published=eq.true&order=created_at.desc 403

```

```
{
    "code": "42501",
    "details": null,
    "hint": "Grant the required privileges to the current role with: GRANT SELECT ON public.posts TO authenticated;",
    "message": "permission denied for table posts"
}
```

原因 ：表的访问权限（GRANT）或 RLS 策略未生效
如果 Response 里写着 `permission denied for table posts`（code `42501`）：
- 在 Supabase **SQL Editor** 里执行下面语句，补上 `anon` 和 `authenticated` 角色的查询/操作权限：

```sql
grant usage on schema public to anon, authenticated;
grant select on public.posts, public.comments, public.likes to anon;
grant select, insert, update, delete on public.posts, public.comments, public.likes, public.bookmarks to authenticated;
```

（有 RLS 兜底，表级 `grant` 只是允许角色进入 RLS 策略检查，实际能不能读/写仍然由你在 V2 第 1 步建的 RLS 策略控制。）

---

### V2 第 4 步：网页端文章发布与编辑（作者后台） ✅

要做的事：
1. 新建 `/admin/posts`（文章管理列表，可看到草稿和已发布文章，支持发布/下架/删除）。
2. 新建 `/admin/editor` 和 `/admin/editor/:slug`：左右分栏（左侧编辑标题、slug、摘要、标签、Markdown 正文；右侧实时复用 `MarkdownContent` 预览），支持保存草稿和立即发布。
3. 非作者账号访问后台时重定向回首页。

完成标准：登录后可在网页里新建文章、修改已有文章、切换草稿/发布状态，首页实时生效。

第 4 步给作者加上网页端后台和 Markdown 编辑器。所有写操作（新建、修改、发布/下架、删除）都会走 Supabase RLS 校验（`auth.uid() = author_id`），前端再加一层 `RequireAuthor` 路由守卫把非作者重定向回首页。

#### 1. 在 `.env.local` 里指定作者邮箱（可选但推荐）

在 `personal-blog/.env.local` 末尾加上你用来登录写文章的邮箱（改完重启 `pnpm dev`）：

```bash
VITE_AUTHOR_EMAIL=你的登录邮箱
```

如果没配这个变量，默认**所有已登录用户**都可以进入 `/admin` 管理自己名下的文章；配了之后，只有这个邮箱能进后台。

---

#### 2. 扩展 `src/api/posts.ts`

保留已有的 `getPublishedPosts` 和 `getPostBySlug`，在文件末尾追加后台需要的 6 个函数（先确保顶部 `columns` 包含 `id`）：

```ts
// 把原来的 columns 改成带 id：
const columns = "id, slug, title, summary, content, tags, published, created_at";

// PostRow 也加上 id: string;
// 同时给后台单独导出一个带 id 的类型：
export interface AdminPost extends Post {
  id: string;
}

function toAdminPost(row: PostRow): AdminPost {
  return { id: row.id, ...toPost(row) };
}

export interface PostInput {
  slug: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  published: boolean;
}

export async function getMyPosts(authorId: string): Promise<AdminPost[]> {
  const { data, error } = await supabase
    .from("posts")
    .select(columns)
    .eq("author_id", authorId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(toAdminPost);
}

export async function getMyPostBySlug(
  slug: string,
  authorId: string
): Promise<AdminPost | null> {
  const { data, error } = await supabase
    .from("posts")
    .select(columns)
    .eq("slug", slug)
    .eq("author_id", authorId)
    .maybeSingle();

  if (error) throw error;
  return data ? toAdminPost(data) : null;
}

export async function createPost(input: PostInput, authorId: string) {
  const { error } = await supabase.from("posts").insert({
    ...input,
    author_id: authorId,
  });
  if (error) throw error;
}

export async function updatePost(id: string, input: PostInput) {
  const { error } = await supabase
    .from("posts")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function togglePostPublished(id: string, published: boolean) {
  const { error } = await supabase
    .from("posts")
    .update({ published, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function deletePost(id: string) {
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw error;
}
```

> 之前 V2 第 1 步手动插入的 `hello-supabase` 的 `author_id` 是 `null`，所以不会出现在「我的文章」列表里；你新建的文章都会自动带上当前用户的 `author_id`。

---

#### 3. 新建作者路由守卫 `src/components/RequireAuthor.tsx`

```tsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export function isAuthorEmail(email?: string | null) {
  const allowed = import.meta.env.VITE_AUTHOR_EMAIL?.trim().toLowerCase();
  if (!email) return false;
  if (!allowed) return true;
  return email.toLowerCase() === allowed;
}

export function RequireAuthor() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="text-sm text-muted-foreground">正在校验权限…</p>;
  }

  if (!user || !isAuthorEmail(user.email)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
```

---

#### 4. 新建后台文章管理页 `src/pages/AdminPostsPage.tsx`

```tsx
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { deletePost, getMyPosts, togglePostPublished } from "@/api/posts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

export function AdminPostsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: posts = [], isPending } = useQuery({
    queryKey: ["admin-posts", user?.id],
    queryFn: () => getMyPosts(user!.id),
    enabled: Boolean(user),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
    queryClient.invalidateQueries({ queryKey: ["posts"] });
  };

  const toggleMutation = useMutation({
    mutationFn: ({ id, published }: { id: string; published: boolean }) =>
      togglePostPublished(id, published),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: deletePost,
    onSuccess: invalidate,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">文章管理</h1>
        <Button render={<Link to="/admin/editor" />}>新建文章</Button>
      </div>

      {isPending && <p className="text-sm text-muted-foreground">加载中…</p>}

      {!isPending && posts.length === 0 && (
        <p className="text-sm text-muted-foreground">还没有文章，点击右上角新建一篇吧。</p>
      )}

      <ul className="space-y-3">
        {posts.map((post) => (
          <li key={post.id}>
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CardTitle>{post.title}</CardTitle>
                    <Badge variant={post.draft ? "outline" : "default"}>
                      {post.draft ? "草稿" : "已发布"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    /{post.slug} · {post.date}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link to={`/admin/editor/${post.slug}`} />}
                  >
                    编辑
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={toggleMutation.isPending}
                    onClick={() =>
                      toggleMutation.mutate({ id: post.id, published: post.draft })
                    }
                  >
                    {post.draft ? "发布" : "下架"}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      if (window.confirm(`确定删除《${post.title}》？`)) {
                        deleteMutation.mutate(post.id);
                      }
                    }}
                  >
                    删除
                  </Button>
                </div>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

---

#### 5. 新建左右分栏编辑器 `src/pages/AdminEditorPage.tsx`

左侧编辑字段和 Markdown 正文，右侧直接复用 V1 写好的 `MarkdownContent` 实时预览。

```tsx
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { createPost, getMyPostBySlug, updatePost } from "@/api/posts";
import { MarkdownContent } from "@/components/MarkdownContent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";

export function AdminEditorPage() {
  const { slug: editingSlug } = useParams();
  const isEditing = Boolean(editingSlug);
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: existing, isPending } = useQuery({
    queryKey: ["admin-post", editingSlug, user?.id],
    queryFn: () => getMyPostBySlug(editingSlug!, user!.id),
    enabled: isEditing && Boolean(user),
  });

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!existing) return;
    setTitle(existing.title);
    setSlug(existing.slug);
    setSummary(existing.summary);
    setTagsText(existing.tags.join(", "));
    setContent(existing.content);
  }, [existing]);

  const saveMutation = useMutation({
    mutationFn: async (published: boolean) => {
      const cleanSlug = slug.trim();
      const cleanTitle = title.trim();
      if (!cleanTitle || !cleanSlug) {
        throw new Error("标题和 slug 不能为空");
      }
      const tags = tagsText
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title: cleanTitle,
        slug: cleanSlug,
        summary: summary.trim(),
        content,
        tags,
        published,
      };

      if (existing) {
        await updatePost(existing.id, payload);
      } else {
        await createPost(payload, user!.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      navigate("/admin/posts");
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "保存失败");
    },
  });

  if (isEditing && isPending) {
    return <p className="text-sm text-muted-foreground">正在加载文章…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">
          {isEditing ? "编辑文章" : "新建文章"}
        </h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={saveMutation.isPending}
            onClick={() => {
              setError("");
              saveMutation.mutate(false);
            }}
          >
            保存草稿
          </Button>
          <Button
            disabled={saveMutation.isPending}
            onClick={() => {
              setError("");
              saveMutation.mutate(true);
            }}
          >
            立即发布
          </Button>
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <Input
            placeholder="文章标题"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Input
            placeholder="URL slug（如 my-first-post）"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
          <Input
            placeholder="摘要"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
          <Input
            placeholder="标签（用逗号分隔，如 react, supabase）"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
          />
          <textarea
            className="min-h-96 w-full rounded-lg border border-input bg-transparent p-3 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            placeholder="使用 Markdown 编写正文…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <div className="rounded-lg border p-4">
          <p className="mb-4 text-xs font-medium text-muted-foreground">实时预览</p>
          <h2 className="text-2xl font-bold">{title || "无标题"}</h2>
          <MarkdownContent content={content || "*暂无内容*"} />
        </div>
      </div>
    </div>
  );
}
```

---

#### 6. 挂载路由与顶栏入口

1. **`src/App.tsx`** 在 `<Route element={<BlogLayout />}>` 里加入受保护的后台路由：

```tsx
import { RequireAuthor } from "@/components/RequireAuthor";
import { AdminPostsPage } from "@/pages/AdminPostsPage";
import { AdminEditorPage } from "@/pages/AdminEditorPage";

// 放在 <Route element={<BlogLayout />}> 内部：
<Route element={<RequireAuthor />}>
  <Route path="admin/posts" element={<AdminPostsPage />} />
  <Route path="admin/editor" element={<AdminEditorPage />} />
  <Route path="admin/editor/:slug" element={<AdminEditorPage />} />
</Route>
```

2. **`src/layouts/BlogLayout.tsx`** 在 `<nav>` 里，当作者已登录时显示「管理」入口：

```tsx
import { isAuthorEmail } from "@/components/RequireAuthor";

// 在 <nav> 的 links.map(...) 后面加：
{user && isAuthorEmail(user.email) && (
  <NavLink
    to="/admin/posts"
    className={({ isActive }) =>
      isActive ? "text-foreground" : "text-muted-foreground"
    }
  >
    管理
  </NavLink>
)}
```

---

#### 验证

1. `pnpm exec tsc --noEmit` 通过。
2. 未登录时直接访问 `/admin/posts`，应自动跳回首页 `/`。
3. 登录后顶栏出现「管理」，点击进入 `/admin/posts` → 点「新建文章」。
4. 输入标题、slug、标签和 Markdown 正文，确认右侧实时预览正常；点「保存草稿」，回到首页确认草稿不显示。
5. 在 `/admin/posts` 点「发布」，回到首页确认新文章立即出现；点「编辑」修改内容并重新发布，详情页同步更新。

---

### V2 第 5 步：真实点赞、收藏与自有评论

要做的事：
1. 文章页接入点赞按钮（展示点赞数，登录用户可点赞/取消，用 `useMutation` + `invalidateQueries` 或乐观更新）。
2. 文章页接入收藏按钮，并在 `/bookmarks` 页面展示当前用户的收藏列表。
3. 用 Supabase `comments` 表实现自有评论区（发表评论、删除自己的评论），替换或并行于 Giscus。

完成标准：不同浏览器/设备打开同一篇文章，看到的是同一份点赞数和评论列表；同一用户无法重复点赞。

第 5 步把点赞、收藏和评论存进 Supabase。同一篇文章在不同浏览器里看到的是同一份数字。点赞和收藏的主键是 `(post_id, user_id)`，同一个人不能对一篇文章点两次。

公开文章现在的 `Post` 类型里没有 `id`，而这三张表都用文章的 uuid。先把 `id` 加回去。

#### 1. 让文章带上 `id`

`src/types/blog.ts` 的 `Post` 加上：

```ts
id: string;
```

`src/api/posts.ts` 的 `toPost` 返回值里加上 `id: row.id`。`getPostBySlug` 不用改查询，它已经选了 `id`。

#### 2. `src/api/engagement.ts`

```ts
import { supabase } from "@/lib/supabase";

export async function getLikeState(postId: string, userId?: string) {
  const { count, error } = await supabase
    .from("likes")
    .select("*", { count: "exact", head: true })
    .eq("post_id", postId);
  if (error) throw error;

  let liked = false;
  if (userId) {
    const { data, error: mineError } = await supabase
      .from("likes")
      .select("post_id")
      .eq("post_id", postId)
      .eq("user_id", userId)
      .maybeSingle();
    if (mineError) throw mineError;
    liked = Boolean(data);
  }

  return { count: count ?? 0, liked };
}

export async function addLike(postId: string, userId: string) {
  const { error } = await supabase.from("likes").insert({ post_id: postId, user_id: userId });
  if (error) throw error;
}

export async function removeLike(postId: string, userId: string) {
  const { error } = await supabase
    .from("likes")
    .delete()
    .eq("post_id", postId)
    .eq("user_id", userId);
  if (error) throw error;
}

export async function getBookmarkState(postId: string, userId?: string) {
  if (!userId) return false;
  const { data, error } = await supabase
    .from("bookmarks")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function addBookmark(postId: string, userId: string) {
  const { error } = await supabase
    .from("bookmarks")
    .insert({ post_id: postId, user_id: userId });
  if (error) throw error;
}

export async function removeBookmark(postId: string, userId: string) {
  const { error } = await supabase
    .from("bookmarks")
    .delete()
    .eq("post_id", postId)
    .eq("user_id", userId);
  if (error) throw error;
}

export interface BookmarkItem {
  slug: string;
  title: string;
  summary: string;
}

export async function getMyBookmarks(userId: string): Promise<BookmarkItem[]> {
  const { data, error } = await supabase
    .from("bookmarks")
    .select("posts(slug, title, summary)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (data ?? []).flatMap((row) => {
    const post = row.posts as BookmarkItem | null;
    return post ? [post] : [];
  });
}

export interface CommentItem {
  id: string;
  user_id: string;
  author_name: string;
  content: string;
  created_at: string;
}

export async function getComments(postId: string): Promise<CommentItem[]> {
  const { data, error } = await supabase
    .from("comments")
    .select("id, user_id, author_name, content, created_at")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function addComment(postId: string, userId: string, authorName: string, content: string) {
  const { error } = await supabase.from("comments").insert({
    post_id: postId,
    user_id: userId,
    author_name: authorName,
    content,
  });
  if (error) throw error;
}

export async function deleteComment(id: string) {
  const { error } = await supabase.from("comments").delete().eq("id", id);
  if (error) throw error;
}
```

收藏只有本人能读，这是之前的 RLS 定的。点赞所有人都能读，所以数字在未登录时也能显示。

#### 3. `src/components/PostActions.tsx`

```tsx
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  addBookmark,
  addLike,
  getBookmarkState,
  getLikeState,
  removeBookmark,
  removeLike,
} from "@/api/engagement";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export function PostActions({ postId }: { postId: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const likes = useQuery({
    queryKey: ["likes", postId, user?.id],
    queryFn: () => getLikeState(postId, user?.id),
  });
  const bookmark = useQuery({
    queryKey: ["bookmark", postId, user?.id],
    queryFn: () => getBookmarkState(postId, user?.id),
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      if (!user) return;
      if (likes.data?.liked) await removeLike(postId, user.id);
      else await addLike(postId, user.id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["likes", postId] }),
  });

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      if (!user) return;
      if (bookmark.data) await removeBookmark(postId, user.id);
      else await addBookmark(postId, user.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmark", postId] });
      queryClient.invalidateQueries({ queryKey: ["bookmarks", user?.id] });
    },
  });

  if (!user) {
    return (
      <p className="text-sm text-muted-foreground">
        {likes.data?.count ?? 0} 人点赞 · <Link to="/login" className="underline">登录后可以点赞和收藏</Link>
      </p>
    );
  }

  return (
    <div className="flex gap-2">
      <Button
        variant={likes.data?.liked ? "default" : "outline"}
        size="sm"
        disabled={likeMutation.isPending}
        onClick={() => likeMutation.mutate()}
      >
        {likes.data?.liked ? "已赞" : "点赞"} {likes.data?.count ?? 0}
      </Button>
      <Button
        variant={bookmark.data ? "default" : "outline"}
        size="sm"
        disabled={bookmarkMutation.isPending}
        onClick={() => bookmarkMutation.mutate()}
      >
        {bookmark.data ? "已收藏" : "收藏"}
      </Button>
    </div>
  );
}
```

点成功后用 `invalidateQueries` 重新拉一次。数据库主键会挡住重复插入，所以同一个账号再点一次会变成取消，而不是再加一。

#### 4. `src/components/CommentSection.tsx`

用这段替换文章页里的 `<GiscusComments />`。Giscus 可以留着，两套评论会同时出现。自有评论区已经能完成这一步，把 Giscus 那一行去掉即可。

```tsx
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { addComment, deleteComment, getComments } from "@/api/engagement";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export function CommentSection({ postId }: { postId: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  const comments = useQuery({
    queryKey: ["comments", postId],
    queryFn: () => getComments(postId),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      addComment(postId, user!.id, user!.email ?? "读者", content.trim()),
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
    },
    onError: (err) => setError(err instanceof Error ? err.message : "评论失败"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteComment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["comments", postId] }),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!content.trim()) return;
    createMutation.mutate();
  }

  return (
    <section className="space-y-4 border-t pt-8">
      <h2 className="text-lg font-semibold">评论</h2>
      {comments.isPending && <p className="text-sm text-muted-foreground">正在加载评论…</p>}
      <ul className="space-y-3">
        {(comments.data ?? []).map((comment) => (
          <li key={comment.id} className="rounded-lg border px-3 py-2">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium">{comment.author_name}</p>
              {user?.id === comment.user_id && (
                <button
                  type="button"
                  className="text-xs text-muted-foreground underline"
                  onClick={() => deleteMutation.mutate(comment.id)}
                >
                  删除
                </button>
              )}
            </div>
            <p className="mt-1 text-sm">{comment.content}</p>
          </li>
        ))}
      </ul>
      {user ? (
        <form onSubmit={handleSubmit} className="space-y-2">
          <textarea
            className="min-h-24 w-full rounded-lg border border-input bg-transparent p-3 text-sm outline-none"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="写下评论"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" size="sm" disabled={createMutation.isPending}>
            发表
          </Button>
        </form>
      ) : (
        <Link to="/login" className="text-sm underline">
          登录后发表评论
        </Link>
      )}
    </section>
  );
}
```

在 `PostPage.tsx` 里，分享按钮那一行下面放操作按钮，正文下面放评论：

```tsx
import { PostActions } from "@/components/PostActions";
import { CommentSection } from "@/components/CommentSection";

<PostActions postId={post.id} />
```

```tsx
<MarkdownContent content={post.content} />
<CommentSection postId={post.id} />
```

#### 5. 收藏列表

`src/pages/BookmarksPage.tsx`：

```tsx
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getMyBookmarks } from "@/api/engagement";
import { useAuth } from "@/hooks/useAuth";

export function BookmarksPage() {
  const { user, loading } = useAuth();
  const bookmarks = useQuery({
    queryKey: ["bookmarks", user?.id],
    queryFn: () => getMyBookmarks(user!.id),
    enabled: Boolean(user),
  });

  if (loading) return <p className="text-sm text-muted-foreground">正在加载…</p>;
  if (!user) {
    return (
      <Link to="/login" className="text-sm underline">
        登录后查看收藏
      </Link>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">我的收藏</h1>
      {bookmarks.data?.length === 0 && (
        <p className="text-sm text-muted-foreground">还没有收藏。</p>
      )}
      <ul className="space-y-3">
        {bookmarks.data?.map((post) => (
          <li key={post.slug}>
            <Link to={`/posts/${post.slug}`} className="font-medium hover:underline">
              {post.title}
            </Link>
            <p className="text-sm text-muted-foreground">{post.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

`App.tsx` 里，和关于页同级加一条路由，不要放进 `RequireAuthor`：

```tsx
<Route path="bookmarks" element={<BookmarksPage />} />
```

顶栏已登录的那一组里加一个链接：`<Link to="/bookmarks">收藏</Link>`。

### 验证

1. `pnpm exec tsc --noEmit` 通过。
2. 未登录时能看到点赞数，点击提示去登录。登录后点一次，按钮变成「已赞」，数字加 1。再点一次，数字回到原来。
3. 换一个浏览器打开同一篇文章，点赞数和评论与第一个浏览器一致。
4. 收藏后打开 `/bookmarks` 能看到这篇文章。取消收藏后，列表里消失。
5. 发表一条评论，另一个浏览器能看到。只能删除自己的那条。
---

