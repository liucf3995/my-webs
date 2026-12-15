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


