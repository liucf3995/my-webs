# 任务 C：实时天气 Dashboard — 设计与分步实现计划

前两个项目分别练了**本地状态/路由/拖拽**（任务 A）和**真实 REST API/嵌套路由/无限滚动/Markdown**（任务 B）。这个项目重点练四个新能力：**多城市并行查询（`useQueries`）**、**数据可视化图表（Recharts）**、**浏览器定位（Geolocation API）**和 **PWA 离线缓存（Service Worker + Manifest）**。

应用放在 `demos/mini-webs/weather-dashboard`，本计划放在 `demos/mini-webs/docs/plan-c.md`。

---

## 一、整体设计

### 1. 技术栈

- 核心：TypeScript + React 18 + Vite（包管理使用 `pnpm`）
- 数据层：TanStack Query v5（`useQuery` + `useQueries` 并行拉取多城市天气）
- 状态管理：Zustand v5（使用内置 `persist` 中间件持久化城市列表与温度单位）
- 图表：`recharts`（声明式 React 图表库，适合快速做响应式折线图/柱状图）
- 样式：Tailwind CSS v4 + shadcn/ui
- PWA：`vite-plugin-pwa`（自动生成 Manifest 和 Workbox Service Worker）

### 2. 接入的 Open-Meteo API（完全免费、无需 Key、无 CORS 限制）

| 场景 | Endpoint | 说明 |
|---|---|---|
| 城市搜索（地理编码） | `GET https://geocoding-api.open-meteo.com/v1/search?name=Beijing&count=5&language=zh` | 返回匹配城市的 `name`、`country`、`latitude`、`longitude` |
| 实时 + 逐小时 + 7 日预报 | `GET https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto` | 一次请求拿到当前天气、24 小时趋势、未来 7 天预报 |

> WMO `weather_code`（如 `0` 晴、`1-3` 多云、`61-65` 雨、`71-75` 雪）在本地写一个映射表，转成中文描述和图标。

### 3. 页面与功能模块

单页 Dashboard 结构（不需要复杂多级路由，聚焦数据展示与交互）：

- **顶栏**：应用标题、离线状态徽章（`离线模式`）、温度单位切换（`°C / °F`）、定位按钮（「使用当前位置」）、城市搜索添加框。
- **城市卡片栏（多城市管理）**：
  - 展示已添加的城市列表（默认预置 2 个城市，如北京、上海），点击卡片切换当前主城市，支持删除和勾选「加入对比」。
- **主城市详情区**：
  - 当前天气概览（温度、体感温度、湿度、风速、天气状况）。
  - **24 小时温度与降水概率图表**（Recharts `ResponsiveContainer` + `ComposedChart` / `AreaChart`）。
  - **未来 7 天高低温预报**（卡片列表或柱状/折线图）。
- **多城市对比区**：
  - 使用 `useQueries` 并行拉取所有已选城市的天气，用一条多折线图（Recharts `LineChart`）对比各城市未来 24 小时的温度曲线，并配一张横向指标对比表（当前温度、今日最高/最低、湿度、风速）。

### 4. 状态分工

- **TanStack Query**：所有 Open-Meteo 返回的数据（城市搜索结果、各城市天气预报）。`staleTime: 10 * 60 * 1000`（10 分钟内复用缓存）。
- **Zustand + `persist`**：
  - `cities: City[]`（已保存的城市列表）
  - `activeCityId: string`（当前主城市）
  - `compareIds: string[]`（参与对比的城市 ID）
  - `unit: "celsius" | "fahrenheit"`（温度单位）
- **自定义 Hook**：
  - `useDebounce`（城市搜索防抖）
  - `useGeolocation`（封装 `navigator.geolocation.getCurrentPosition` 的加载、成功、拒权/超时错误态）
  - `useOnlineStatus`（监听 `window` 的 `online` / `offline` 事件）

### 5. 目录规划

```text
src/
├── api/
│   └── openMeteo.ts         # 城市搜索、天气预报请求与 WMO weather_code 映射
├── types/
│   └── weather.ts           # City、WeatherForecast 等类型定义
├── stores/
│   └── weatherStore.ts      # Zustand + persist（城市列表、当前城市、对比列表、单位）
├── hooks/
│   ├── useDebounce.ts
│   ├── useGeolocation.ts
│   └── useOnlineStatus.ts
└── components/
    ├── CitySearch.tsx       # 顶栏城市搜索与添加下拉
    ├── CityCardList.tsx     # 多城市卡片切换/删除/勾选对比
    ├── CurrentWeather.tsx   # 主城市实时天气概览
    ├── HourlyChart.tsx      # 24 小时温度/降水图表（Recharts）
    ├── DailyForecast.tsx    # 未来 7 天高低温预报
    └── CityCompareChart.tsx # 多城市 24 小时温度对比折线图 + 对比表
```

---

## 二、分步实现计划

### 第 1 步：初始化项目与基础工具链

要做的事：
1. 在 `demos/mini-webs` 下用 `pnpm create vite weather-dashboard --template react-ts` 创建项目。
2. 锁定 React 18，安装 `@tanstack/react-query`、`@tanstack/react-query-devtools`、`zustand`、`recharts`。
3. 装好 Tailwind CSS v4、路径别名 `@/*`（注意 TypeScript 7 不要写 `baseUrl`）和 shadcn/ui（先加 `button`、`input`、`card`、`badge`）。
4. 在 `main.tsx` 配好 `QueryClientProvider`（`staleTime: 10 * 60 * 1000`、`refetchOnWindowFocus: false`）。

完成标准：`pnpm exec tsc --noEmit` 和 `pnpm dev` 通过，页面正常渲染基础标题。

---

### 第 2 步：定义类型与封装 Open-Meteo API

要做的事：
1. 在 `src/types/weather.ts` 定义 `City`、`GeocodingResult`、`WeatherForecast`。
2. 在 `src/api/openMeteo.ts` 实现：
   - `searchCities(name)`：调用 Geocoding API。
   - `getWeather(lat, lon, unit)`：调用 Forecast API（支持 `temperature_unit=celsius | fahrenheit`）。
   - `getWeatherLabel(code)`：把 WMO `weather_code` 映射成中文描述（如晴、多云、小雨、雷阵雨等）。

完成标准：临时调用 `getWeather(39.9042, 116.4074, "celsius")`，控制台能打印出北京当前温度、逐小时数组和 7 日预报。

---

### 第 3 步：Zustand 多城市管理（含 `persist` 持久化）与城市搜索

要做的事：
1. 在 `src/stores/weatherStore.ts` 建 store，使用 `persist` 中间件存到 `localStorage`（key 如 `weather-dashboard-store`）。
2. 默认预置北京、上海两个城市，实现 `addCity`（去重）、`removeCity`、`setActiveCity`、`toggleCompare`、`setUnit`。
3. 写 `src/hooks/useDebounce.ts` 和 `src/components/CitySearch.tsx`：输入城市名防抖搜索，点击下拉候选即可添加到城市列表并设为当前城市。
4. 写 `src/components/CityCardList.tsx`：展示所有城市卡片，支持切换主城市、删除、勾选参与对比。

完成标准：搜索「Tokyo」添加到列表，刷新页面后「Tokyo」和温度单位选择仍在。

---

### 第 4 步：主城市实时天气 + Recharts 图表

要做的事：
1. `CurrentWeather`：展示当前温度、体感温度、湿度、风速、天气描述。
2. `HourlyChart`：截取从当前小时起的未来 24 小时数据，用 Recharts `ResponsiveContainer` + `AreaChart` 绘制温度曲线，并配好 `Tooltip`、`XAxis`、`YAxis`。
3. `DailyForecast`：展示未来 7 天日期、天气状况、最低/最高温。
4. 切换顶栏 `°C / °F` 时，图表和数字同步更新。

完成标准：切换不同城市，实时天气、24 小时曲线、7 日预报随之更新，窗口缩放时图表自适应宽度。

---

### 第 5 步：多城市并行对比（`useQueries` + 多折线图）

要做的事：
1. 在 `CityCompareChart.tsx` 中用 TanStack Query 的 `useQueries` 同时拉取 `compareIds` 对应城市的天气（复用同一个 `queryKey`：`["weather", city.latitude, city.longitude, unit]`，直接命中缓存）。
2. 把各城市的未来 24 小时温度合并成 Recharts 所需的数组格式：`[{ time: "14:00", 北京: 12, 上海: 16 }, ...]`。
3. 用 `LineChart` 渲染多条不同颜色的温度曲线，并在下方放一张各城市实时指标对比表。

完成标准：勾选 2～3 个城市对比，图表同时展示多条曲线，鼠标悬停 Tooltip 能同时看到各城市同时间点的温度。

---

### 第 6 步：Geolocation 自动定位

要做的事：
1. 写 `src/hooks/useGeolocation.ts`：封装 `navigator.geolocation.getCurrentPosition`，处理不支持定位、用户拒绝授权、超时等错误态。
2. 顶栏加「定位当前位置」按钮：获取经纬度后，调用 `addCity` 添加一个名为「当前位置」的城市卡片（重复定位时更新坐标而不是重复新增），并设为当前城市。

完成标准：点击定位按钮并允许浏览器权限后，页面自动展示当前所在地的天气；拒绝权限时给出清晰提示而不是报错崩溃。

---

### 第 7 步：PWA 支持与离线缓存

要做的事：
1. 安装 `vite-plugin-pwa`。
2. 准备应用图标（`public/pwa-192x192.png`、`public/pwa-512x512.png`，或用简单 SVG/PNG 占位）。
3. 在 `vite.config.ts` 配置 `VitePWA`：
   - `registerType: "autoUpdate"`
   - `manifest`（`name`、`short_name`、`theme_color`、`display: "standalone"`、icons）
   - `workbox.runtimeCaching`：为 `https://api.open-meteo.com/` 和 `https://geocoding-api.open-meteo.com/` 配置 `NetworkFirst` 缓存策略，离线时自动回退到最近一次缓存的天气数据。
4. 写 `src/hooks/useOnlineStatus.ts`，在顶栏显示离线状态徽章。

完成标准：
- 执行 `pnpm build && pnpm preview`。
- 在浏览器 DevTools → Application → Service Workers 和 Manifest 中能看到已注册的 SW 和合法的 Manifest。
- 在 DevTools → Network 勾选 **Offline** 后刷新页面，应用仍能打开，且之前看过的城市天气仍可显示，顶栏出现「离线模式」提示。

---

### 第 8 步：最终自检清单

- [ ] Open-Meteo 搜索和天气预报全程无需 API Key。
- [ ] 支持多城市增删、持久化（刷新不丢）与并行对比图表。
- [ ] Recharts 图表在桌面和窄屏下均正常自适应显示。
- [ ] Geolocation 定位正常，拒绝权限有友好提示。
- [ ] `pnpm build && pnpm preview` 下 Service Worker 注册成功，勾选 Offline 刷新后页面与缓存数据仍可展示。
- [ ] `pnpm exec tsc --noEmit` 和 `pnpm build` 均通过。
