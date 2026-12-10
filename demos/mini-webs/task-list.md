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
