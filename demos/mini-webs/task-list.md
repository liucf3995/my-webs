## 学习里程碑：推荐项目方案

### 选项 A：任务管理 SPA（推荐）

```
技术栈：TypeScript + React 18 + Vite + React Router v6
       TanStack Query + Zustand + Tailwind CSS + shadcn/ui

功能模块：
  /tasks          → 任务列表（筛选/搜索/分页）
  /tasks/:id      → 任务详情（编辑/评论）
  /projects       → 项目看板（拖拽排序）
  /settings       → 用户设置（主题/通知）

状态设计：
  TanStack Query  → 所有服务端数据（任务/项目/用户）
  Zustand         → UI 状态（侧边栏展开/筛选条件/当前主题）
  URL State       → 搜索关键词/分页/排序（用 useSearchParams）

自定义 Hook 要求（至少 3 个）：
  useDebounceSearch()  — 防抖搜索
  useLocalStorage()    — 主题持久化
  useKeyboardShortcut() — 快捷键（Ctrl+K 打开搜索）
```

### 选项 B：GitHub 仓库浏览器
- 接入 GitHub REST API（Public，无需 token 基础功能可用）
- TanStack Query + 分页/无限滚动
- 仓库搜索 + 防抖 + URL 同步
- 用户主页 + 仓库列表 + README 渲染
- React Router v6 嵌套路由

### 选项 C：实时天气 Dashboard
- Open-Meteo API（免费无需 key）
- 多城市对比（Zustand 管理城市列表）
- Recharts 或 Visx 图表
- Geolocation + 自动定位
- PWA 支持（离线缓存）

### 选项 D：个人博客（两阶段）
- **V1（静态博客 + Giscus + 上线）**：本地 Markdown + frontmatter、文章列表（标签筛选 + 搜索）、详情页（目录 + 代码高亮 + 阅读进度 + 分享）、深色模式、Giscus 评论、部署到 GitHub Pages
- **V2（Supabase 动态博客）**：接入 Supabase Postgres + Auth，支持网页端发布/修改/草稿、真实点赞、收藏、自有评论系统

### 选项 E：记账本
- 记收入 / 支出：金额、分类、日期、备注
- Zod 表单校验（金额为正数、日期必填）
- 月度收支汇总，Recharts 画分类占比和每日趋势
- 本地持久化，支持导出 CSV
- 按月份、分类筛选

### 选项 F：习惯打卡
- 每周习惯列表，点击记一次打卡
- 月历热力图，连续天数统计
- Notification API 到点提醒
- 处理同一天重复打卡、漏打、时区变化

### 选项 G：菜谱收藏
- 添加菜谱：封面、用料、步骤、耗时、难度
- 收藏、评分、按食材或难度筛选
- 做菜模式：步骤全屏，一次只显示一步
- 本地保存，之后可接免费菜谱 API 做搜索

### 选项 H：电影 / 书单货架
- TMDB 或 Open Library 搜索（免费额度）
- 加入「想看 / 在看 / 看过」
- 打分、短评，海报墙展示
- 搜索词和分类同步到 URL，刷新后仍在

### 选项 I：问卷生成器
- 新建问卷，题目支持单选、多选、填空
- 拖拽调整题目顺序（`@dnd-kit`）
- 编辑页和填写页分开
- 提交后用图表看每题统计
- 问卷存在本地，用链接中的 id 打开

### 选项 J：双人井字棋或聊天室
- WebSocket 连接两个浏览器
- 用房间号加入同一局
- 棋盘或消息状态以服务端为准，刷新后能恢复
- 一方断开时给出提示
