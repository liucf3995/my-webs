# 任务 X：番茄钟 + TODO List（完整产品版）— 设计与分步实现计划

这是一个面向日常使用的完整小产品，按三个版本演进：

- **V1（核心产品闭环 + PWA）**：精准计时器（`endsAt` 时间戳）、待办与预估番茄数、预计完成时刻、拖拽排序、提示音与系统通知、深色模式、PWA 离线可用。
- **V2（专注氛围与数据复盘）**：Web Audio 白噪音、极简全屏专注模式、Recharts 复盘统计（日/周/月、标签占比、热力图）与 JSON/CSV 导入导出。
- **V3（多端同步与桌面端）**：Supabase Local-First 多端同步（含实时计时器状态）+ Electron PC 桌面端（菜单栏倒计时、全局快捷键、迷你置顶窗口）。

应用放在 `demos/mini-webs/pomodoro-todo`，本计划放在 `demos/mini-webs/docs/plan-x.md`。

---

## 一、整体设计

### 1. 技术栈

- **核心框架**：TypeScript + React 18 + Vite（`pnpm`）+ Tailwind CSS v4 + shadcn/ui（`base-nova`）
- **状态与持久化**：Zustand v5 + `persist` 中间件（本地 `localStorage` 秒开）
- **交互与可视化**：`@dnd-kit/core` + `@dnd-kit/sortable`（待办拖拽排序）、`recharts`（V2 统计图表）
- **离线与跨端**：`vite-plugin-pwa`（V1 离线与手机主屏幕安装）、`@supabase/supabase-js`（V3 云端同步）、`electron`（V3 PC 桌面端）

### 2. 核心数据模型（提前为 V2/V3 留好字段）

```ts
export type TimerMode = "focus" | "shortBreak" | "longBreak";
export type TimerStatus = "idle" | "running" | "paused";
export type TodoPriority = "low" | "medium" | "high";

export interface TodoItem {
  id: string;
  title: string;
  completed: boolean;
  priority: TodoPriority;
  tag?: string;
  estimatedPomodoros: number; // 预估番茄数，默认 1
  completedPomodoros: number; // 已完成番茄数，默认 0
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface PomodoroSession {
  id: string;
  todoId: string | null;
  todoTitle: string;
  tag?: string;
  startedAt: string; // ISO UTC
  endedAt: string;   // ISO UTC
  durationMinutes: number;
}

export interface TimerSettings {
  focusMinutes: number;        // 默认 25
  shortBreakMinutes: number;   // 默认 5
  longBreakMinutes: number;    // 默认 15
  longBreakInterval: number;   // 默认 4
  autoStartBreak: boolean;
  autoStartFocus: boolean;
  soundVolume: number;         // 0 ~ 1
}
```

### 3. 计时器核心规则

- 运行中只存 `endsAt: number`（目标结束时刻的毫秒时间戳），显示剩余时间用 `Math.max(0, endsAt - Date.now())`。
- 暂停时将当前剩余毫秒写入 `remainingMs`，并将 `endsAt` 置 `null`；继续时用 `Date.now() + remainingMs` 重新计算 `endsAt`。
- 只有 `focus` 完整结束时，才向 `sessions` 追加一条记录，并给当前绑定待办的 `completedPomodoros + 1`；跳过与休息不计入。

### 4. 目录规划（V1 起步，V2/V3 增量扩展）

```text
src/
├── types/
│   └── pomodoro.ts           # TodoItem、PomodoroSession、TimerSettings 等类型
├── stores/
│   ├── todoStore.ts          # 待办列表 CRUD、拖拽重排、当前选中待办（persist）
│   ├── timerStore.ts         # 计时器状态机、设置、专注日志（persist）
│   └── themeStore.ts         # 深色/浅色主题（persist）
├── lib/
│   ├── sound.ts              # Web Audio 合成提示音（V2 扩展白噪音生成器）
│   ├── notify.ts             # Notification API 权限申请与弹窗封装
│   └── time.ts               # 倒计时格式化、本地日期 key、预计完成时刻计算
└── components/
    ├── TimerCard.tsx         # 环形进度条、模式切换、开始/暂停/重置/跳过
    ├── SettingsDialog.tsx    # 自定义时长、自动流转开关、音量调节
    ├── TodoPanel.tsx         # 待办新增、筛选、预计完成时刻、拖拽列表
    ├── TodoRow.tsx           # 单条待办（勾选、已完成/预估、优先级、编辑/删除）
    ├── TodaySummary.tsx      # 今日番茄数与专注时长概览
    ├── AmbientSoundBar.tsx   # V2：白噪音控制栏
    └── StatsPanel.tsx        # V2：Recharts 统计图表与热力图
```

---

## 二、V1：核心产品闭环 + PWA（7 步）

### V1 第 1 步：初始化项目与基础工具链

要做的事：
1. 在 `demos/mini-webs` 下用 `pnpm create vite pomodoro-todo --template react-ts` 创建项目。
2. 锁定 React 18，安装 `zustand`、`lucide-react`、`@dnd-kit/core`、`@dnd-kit/sortable`、`@dnd-kit/utilities`。
3. 配好 Tailwind CSS v4、路径别名 `@/*`（TS7 不写 `baseUrl`、`vite.config.ts` 用 `import.meta.dirname`）和 shadcn/ui（`base-nova`，先加 `button`、`input`、`card`、`badge`）。
4. 搭好响应式双栏主布局（宽屏左计时器 + 右待办，窄屏上下单栏）与深色模式切换。

完成标准：`pnpm exec tsc --noEmit` 和 `pnpm dev` 通过，宽窄屏布局和深色模式切换正常。

---

### V1 第 2 步：定义类型与 Zustand Store（待办 + 计时器状态机）

要做的事：
1. 在 `src/types/pomodoro.ts` 定义 `TodoItem`、`PomodoroSession`、`TimerSettings`、`TimerMode`、`TimerStatus`。
2. 在 `src/stores/todoStore.ts` 实现待办增删改、勾选完成、选中「当前专注待办」、拖拽排序 `reorderTodos`、以及 `incrementPomodoro(todoId)`，用 `persist` 持久化。
3. 在 `src/stores/timerStore.ts` 实现基于 `endsAt` 的状态机：`start`、`pause`、`resume`、`reset`、`skip`、`switchMode`、`completeCurrentCycle`、`updateSettings`，以及 `sessions` 持久化。

完成标准：通过 `tsc --noEmit`，状态机核心方法逻辑清晰且支持刷新恢复。

---

### V1 第 3 步：番茄钟界面、环形进度条与精准倒计时

要做的事：
1. 写 `src/lib/time.ts`：格式化 `mm:ss`、获取设备本地日期 `YYYY-MM-DD`。
2. 写 `src/components/TimerCard.tsx`：
   - 顶部三模式切换（专注 / 短休息 / 长休息）
   - SVG 环形进度条 + 大号倒计时数字
   - 显示当前绑定的待办标题
   - 开始 / 暂停 / 继续 / 重置 / 跳过按钮
3. 用 `setInterval(..., 250)` 驱动 UI 刷新，剩余时间始终按 `endsAt - Date.now()` 计算；到 `0` 时调用 `completeCurrentCycle`。
4. 同步更新 `document.title`（如 `24:35 · 专注中`），并绑定快捷键 `Space`（在输入框聚焦时不触发）。

完成标准：开始计时后刷新页面或切走标签页 1 分钟再切回，剩余时间精准无漂移；标签页标题实时显示倒计时。

---

### V1 第 4 步：待办列表、预估番茄数、预计完成时刻与拖拽排序

要做的事：
1. 写 `src/components/TodoPanel.tsx` 和 `src/components/TodoRow.tsx`：
   - 新增待办表单（标题、预估番茄数、优先级、可选标签）
   - 展示 `已完成 / 预估`（如 `1/4`），点击待办卡片设为当前专注任务
   - 支持编辑、勾选完成、删除、按「全部 / 未完成 / 已完成」筛选
2. 接入 `@dnd-kit` 实现未完成待办的拖拽排序。
3. 在待办列表底部计算并展示：**剩余总番茄数**与**预计完成时刻**（根据当前时间和未完成任务的剩余预估番茄数 + 休息时间推算）。

完成标准：新增带预估数的待办、拖拽排序、刷新后顺序和数据保留；选中待办完成一轮专注后，该待办番茄数自动 `+1`。

---

### V1 第 5 步：自定义设置、Web Audio 提示音与系统通知

要做的事：
1. 写 `src/lib/sound.ts`：使用浏览器原生 Web Audio API 合成清脆提示音（支持音量控制，无需外部音频文件），并在用户点击「开始」时解锁 `AudioContext`。
2. 写 `src/lib/notify.ts`：封装 `Notification.requestPermission()` 与到点通知发送（支持点击通知切回窗口）。
3. 写 `src/components/SettingsDialog.tsx`：修改专注/短休/长休时长、长休间隔、自动开始休息/下一轮开关、提示音量、开启通知权限按钮。
4. 在 `TodaySummary.tsx` 展示今日完成番茄数、今日专注分钟数与本轮进度（如 `第 2/4 轮`）。

完成标准：将专注时长临时改为 1 分钟（或加测试模式），倒计时归零时正常响铃、弹出系统通知、按设置自动进入休息并记录今日统计。

---

### V1 第 6 步：PWA 离线支持与移动端适配

要做的事：
1. 安装 `vite-plugin-pwa`，准备 `public/pwa-192x192.png`、`public/pwa-512x512.png`。
2. 在 `vite.config.ts` 配置 `VitePWA`（`registerType: "autoUpdate"`、`display: "standalone"`、预缓存静态资源）。
3. 检查手机窄屏下的按钮大小、触摸区域与滚动体验（支持在手机和鸿蒙浏览器「添加到主屏幕」）。

完成标准：`pnpm build && pnpm preview` 下 Service Worker 注册成功，勾选 Offline 刷新后番茄钟与待办全部正常可用。

---

### V1 第 7 步：V1 自检与上线（可选）

- [ ] 计时器切后台/刷新均精准，支持自定义时长与自动流转。
- [ ] 待办支持预估番茄数、预计完成时刻、优先级、标签和拖拽排序。
- [ ] 提示音、系统通知、深色模式、PWA 离线均正常。
- [ ] `pnpm exec tsc --noEmit` 和 `pnpm build` 通过。

---

## 三、V2：专注氛围与数据复盘（4 步）

### V2 第 1 步：内置白噪音（Web Audio 合成）
- 扩展 `src/lib/sound.ts`，支持棕色噪音、粉红噪音、雨声/风声滤波效果。
- 写 `AmbientSoundBar.tsx`：选择音效、独立音量调节、支持「仅在专注时自动播放，休息/暂停自动静音」。

### V2 第 2 步：专注极简全屏模式
- 计时器卡片加「全屏专注」按钮（Fullscreen API 或极简遮罩视图），隐藏待办与导航，只保留倒计时、当前任务名和白噪音开关，`Esc` 退出。

### V2 第 3 步：Recharts 复盘统计面板
- 安装 `recharts`，新建 `StatsPanel.tsx`（顶栏可切换「专注 / 统计」视图）：
  - 今日 / 最近 7 天 / 最近 30 天专注时长柱状图
  - 按标签/任务分布的专注占比图
  - 最近 12 周每日专注热力图 + 连续专注天数

### V2 第 4 步：本地数据导出与导入备份
- 支持一键导出全部待办、设置与历史记录为 JSON（可重新导入恢复），以及导出专注日志为 CSV 表格。

---

## 四、V3：多端同步与 Electron PC 桌面端（4 步）

### V3 第 1 步：Supabase 建表与登录
- 复用博客项目的 Supabase 经验，建 `todos`、`pomodoro_sessions`、`user_timer_state` 三张表并开启 RLS（仅本人可读写），接入 Auth 登录。

### V3 第 2 步：Local-First 多端同步
- 保持本地 `localStorage` 优先响应，登录后将待办变更、新完成的番茄日志及正在运行的 `user_timer_state` 同步到 Supabase，实现电脑和手机看到同一轮剩余时间。

### V3 第 3 步：接入 Electron 桌面端
- 引入 `electron` + `electron-builder`，主进程加载本地构建的 Vite 产物（开发时连 `http://localhost:5173`）。
- 补上桌面端专属能力：
  - **系统菜单栏 / 托盘实时倒计时**（通过 IPC 同步剩余时间）
  - **全局快捷键**（任意应用下按快捷键开始/暂停）
  - **窗口置顶**（迷你悬浮计时器模式）

### V3 第 4 步：打包桌面安装包与最终验收
- 打包 macOS `.dmg`（及按需 Windows 安装包），验收桌面端、Web 端、手机浏览器三端数据互通。
