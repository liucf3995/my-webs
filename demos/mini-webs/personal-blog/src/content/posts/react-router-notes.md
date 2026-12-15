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
