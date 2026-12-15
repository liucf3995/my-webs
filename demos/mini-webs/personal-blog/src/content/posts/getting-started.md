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

## 一段示例代码

下面这段用来确认高亮：

```ts
export const blogName = "personal-blog";
```

多留几段文字，页面才滚得动。

多留几段文字，页面才滚得动。

多留几段文字，页面才滚得动。
