# 任务 A：任务管理 SPA — 分步计划

按顺序做。每一步做完，用「完成标准」自测通过后，再进入下一步。卡住时只看当前步，不要提前把后面的库接进来。

应用放在 `demos/mini-webs/task-spa`。这份计划和 `task-list.md` 留在上一级目录。

技术栈以 `task-list.md` 为准：TypeScript、React 18、Vite、React Router v6、TanStack Query、Zustand、Tailwind CSS、shadcn/ui。没有真实后端，用一个返回 `Promise` 的假 API 代替服务端。

## 完成时页面上要有什么

- `/tasks`：任务列表，能按状态筛选、按关键词搜索、分页、切换排序。
- `/tasks/:id`：任务详情，能改标题和完成状态，能新增评论。
- `/projects`：按项目分列的看板，列内任务可以拖拽排序。
- `/settings`：切换浅色/深色主题，切换通知开关。主题刷新后还在。
- `Ctrl+K`（macOS 上 `Cmd+K`）打开搜索。

状态分工不要混：

- TanStack Query：任务、项目、评论这些「服务器数据」。
- Zustand：侧边栏是否展开、状态筛选、当前主题。
- URL（`useSearchParams`）：搜索词、页码、排序。

至少写出这三个 Hook：`useDebounceSearch`、`useLocalStorage`、`useKeyboardShortcut`。

---

## 第 1 步：空项目能打开

要做的事：

1. 在 `demos/mini-webs` 下用 Vite 的 `react-ts` 模板创建 `task-spa`。
2. React 版本锁定在 18。安装 `react-router-dom@6`。
3. `npm run dev`，浏览器能看到 Vite 默认页。
4. 删掉模板里的计数器示例，改成一个只显示「Task SPA」的页面组件。

完成标准：终端没有类型错误，页面只显示你自己的标题。

先不要做：Tailwind、路由、任何业务组件。

## 第 2 步：Tailwind 和 shadcn/ui

要做的事：

1. 按 Vite 文档给这个项目装上 Tailwind CSS。
2. 用 shadcn/ui 的 Vite 指引初始化，先只加 `button` 和 `input`。
3. 页面上放一个按钮和一个输入框，确认样式来自这两套工具，而不是手写 CSS。

完成标准：改 Tailwind 类名，页面立刻变化。`src/index.css` 里能看到 Tailwind 的入口。

先不要做：页面布局、深色主题。主题留到设置页。

## 第 3 步：四条路由和空壳布局

要做的事：

1. 加一个 `AppLayout`：左侧导航，右侧 `<Outlet />`。
2. 注册四条路由：`/tasks`、`/tasks/:id`、`/projects`、`/settings`。`/` 重定向到 `/tasks`。
3. 每个页面先只写自己的标题，例如「任务列表」。
4. 导航用 `<NavLink>`，当前页有可辨认的高亮。

完成标准：点四个链接，地址栏和标题一起变。手动输入 `/tasks/1` 能打开详情页，哪怕内容还是占位文字。

先不要做：读 URL 参数以外的数据。详情页只需把 `:id` 打印出来。

## 第 4 步：类型和假 API

要做的事：

1. 定义类型，字段至少包括：
   - `Task`：`id`、`title`、`completed`、`projectId`、`order`。
   - `Project`：`id`、`name`。
   - `Comment`：`id`、`taskId`、`body`、`createdAt`。
   - `TaskListQuery`：搜索词、页码、每页条数、排序字段、排序方向。
2. 在 `src/api/mock.ts` 写内存数据，以及这些函数，每个函数用 `setTimeout` 延迟约 300ms 再 resolve：
   - `listTasks(query)`：按搜索词过滤，再排序，再分页，返回 `{ items, total }`。
   - `getTask(id)`、`updateTask(id, patch)`。
   - `listComments(taskId)`、`addComment(taskId, body)`。
   - `listProjects()`、`reorderTasks(projectId, orderedIds)`。
3. 准备大约 25 条任务、3 个项目，保证分页和筛选能看出区别。

完成标准：在一个临时按钮里调用 `listTasks`，控制台能看到延迟后的结果。页面还不用正式接上。

先不要做：TanStack Query。这一步只证明数据类型和异步函数是通的。

## 第 5 步：用本地状态把任务列表画出来

要做的事：

1. `/tasks` 在组件内用 `useState` + `useEffect` 调用 `listTasks`。
2. 渲染标题、所属项目名、完成状态。加载中和空列表各有一行提示。
3. 请求失败时把错误信息显示出来。可以临时让 mock 抛一次错，确认这条路径看得到。

完成标准：刷新页面，先看到加载提示，再看到任务。这是你已经学过的 React 写法，用来对照下一步。

先不要做：搜索框、分页、筛选。

## 第 6 步：列表改成 TanStack Query

要做的事：

1. 在应用根上包 `QueryClientProvider`。
2. 用 `useQuery` 替换第 5 步的 `useEffect`。`queryKey` 先用固定的 `['tasks']`。
3. 删掉手写的 loading / error / data 状态，改用 Query 返回的 `isPending`、`isError`、`data`。

完成标准：列表外观和第 5 步一致，但组件里不再自己 `useEffect` 拉列表。React Query Devtools 里能看到 `['tasks']` 这条查询。

## 第 7 步：搜索、分页、排序进 URL

要做的事：

1. 用 `useSearchParams` 读写三个参数：`q`、`page`、`sort`。`sort` 用 `title` 或 `created` 这类固定取值。
2. 把这三个值放进 `queryKey`，例如 `['tasks', { q, page, sort }]`。参数变化时 Query 会自己重新请求。
3. 搜索框、上一页/下一页、排序下拉框都只改 URL，不另开一份 React 状态保存它们。
4. 翻到没有数据的页时显示空状态。改搜索词时把 `page` 重置为 1。

完成标准：刷新浏览器，搜索词、页码、排序还在。地址栏就是这份状态的唯一来源。

先不要做：防抖。可以先让输入每次变化都改 URL，下一步再收。

## 第 8 步：`useDebounceSearch`

要做的事：

1. 写 `useDebounceSearch(delay)`。输入框用本地 state 立即显示正在打的字；延迟结束后再把值写入 URL 的 `q`。
2. Hook 的文件放在 `src/hooks/useDebounceSearch.ts`。组件里不要再手写 `setTimeout`。

完成标准：连续打字时 URL 不会每个字母都变；停止输入约 `delay` 毫秒后才变，并且列表只请求一次。

## 第 9 步：任务详情和编辑

要做的事：

1. `/tasks/:id` 用 `useQuery(['task', id])` 调 `getTask`。id 不存在时显示「找不到任务」。
2. 用 `useMutation` 调 `updateTask`。成功后让 `['task', id]` 和任务列表的查询失效并重新获取。
3. 编辑项先做两件：改标题、切换完成状态。用 shadcn 的表单控件即可。

完成标准：在详情页改完标题，回到 `/tasks` 能看到新标题。快速连点保存不会把旧标题盖回来。

## 第 10 步：评论

要做的事：

1. 详情页再用一个 `useQuery(['comments', id])` 列出评论。
2. 提交新评论走 `useMutation`。成功后清空输入框，并刷新评论列表。
3. 空评论有提示。正文去掉首尾空格后为空时，不发送请求。

完成标准：新增一条评论后立刻出现在列表里。刷新页面，评论还在（存在 mock 的内存里，重启 dev server 会丢，这是预期的）。

## 第 11 步：Zustand 管界面状态

要做的事：

1. 建一个 store，只放三件事：侧边栏是否展开、任务状态筛选（全部 / 未完成 / 已完成）、主题（`light` / `dark`）。
2. 侧边栏按钮只改 store。筛选条件传给 `listTasks`，并进入对应的 `queryKey`。
3. 筛选不要写进 URL。搜索词、页码、排序仍然只来自 URL。

完成标准：收起侧边栏、切换筛选，再在四个页面之间跳转，这些选择还在。点浏览器刷新之前它们可以丢，持久化是下一步的事。

## 第 12 步：设置页和 `useLocalStorage`

要做的事：

1. `/settings` 提供主题切换和通知开关。通知开关可以只存不用，用来证明布尔值也能持久化。
2. 写 `useLocalStorage(key, initialValue)`。主题通过它写入 `localStorage`。
3. 应用启动时读出主题，给根节点加上对应的 class，让 Tailwind 的 `dark:` 生效。设置页和顶栏切换主题，效果要一致。

完成标准：选深色，刷新页面，仍然是深色。换浏览器配置文件或清空该 key 后，回到默认浅色。

## 第 13 步：`useKeyboardShortcut`

要做的事：

1. 写 `useKeyboardShortcut(combo, handler)`。组合键至少支持 `mod+k`，`mod` 在 macOS 上是 Meta，在其他系统上是 Ctrl。
2. 按下后打开一个搜索对话框（可用 shadcn 的 dialog），聚焦输入框。
3. 这个搜索与 `/tasks` 的 `q` 共用同一套防抖和 URL 逻辑。在其他页面按快捷键时，跳到 `/tasks?q=...`。
4. 在输入框、文本域里按 `Ctrl+K` 不要误触发。组件卸载时移除监听。

完成标准：在列表页和设置页都能用快捷键打开搜索。在详情页的评论框里打字时不会被抢走。

## 第 14 步：项目看板和拖拽排序

要做的事：

1. `/projects` 用 `useQuery` 取项目和任务，按 `projectId` 分成列。
2. 列内按 `order` 排列。用 `@dnd-kit` 做列内拖拽。
3. 放下时调用 `reorderTasks`，并用乐观更新先改缓存，失败时回滚并提示。

完成标准：拖动后顺序立即变化，刷新后顺序仍保持。断网或让 mock 失败时，顺序回到拖动之前。

先不要做：跨列拖动。列内排序完成即达到要求。

## 第 15 步：按要求自检

逐项核对，不要靠记忆：

- 四个路由都能从导航进入，详情页刷新不会 404。
- 列表的搜索、分页、排序刷新后还在，并且只写在 URL 里。
- 筛选、侧边栏、主题不在 URL 里；主题另外写在 `localStorage`。
- 列表、详情、评论、项目都走 TanStack Query，组件里没有留下「拉服务器数据」的 `useEffect`。
- `src/hooks/` 里能找到那三个自定义 Hook，页面代码没有把它们的逻辑内联回去。
- `npx tsc --noEmit` 通过。

---

## 建议节奏

每一步控制在能一次做完的大小。第 1–4 步是骨架，第 5–6 步专门体会 Query 替换 `useEffect`，第 7–8 步专门体会 URL 和防抖，第 9–10 步做修改数据，第 11–13 步补齐 Zustand 和三个 Hook，第 14 步是最难的一块。

做完一步后把结果留在工作区，再开始下一步。需要对照某一格是否做对时，把对应文件发过来即可。
