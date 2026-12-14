## 二、分步实现计划

### 第 1 步：初始化项目与基础工具链 ✅

要做的事：
1. 在 `demos/mini-webs` 下用 `pnpm create vite weather-dashboard --template react-ts` 创建项目。
2. 锁定 React 18，安装 `@tanstack/react-query`、`@tanstack/react-query-devtools`、`zustand`、`recharts`。
3. 装好 Tailwind CSS v4、路径别名 `@/*`（注意 TypeScript 7 不要写 `baseUrl`）和 shadcn/ui（先加 `button`、`input`、`card`、`badge`）。
4. 在 `main.tsx` 配好 `QueryClientProvider`（`staleTime: 10 * 60 * 1000`、`refetchOnWindowFocus: false`）。

完成标准：`pnpm exec tsc --noEmit` 和 `pnpm dev` 通过，页面正常渲染基础标题。

第 1 步按下面顺序在终端执行即可：

#### 1. 创建项目并锁定 React 18 + 安装依赖 

在 `demos/mini-webs` 目录下执行：

```bash
cd my-webs/demos/mini-webs/github-browser
pnpm create vite weather-dashboard --template react-ts
cd weather-dashboard
pnpm add react@^18.3.1 react-dom@^18.3.1 @tanstack/react-query @tanstack/react-query-devtools zustand recharts
pnpm add -D @types/react@^18.3.12 @types/react-dom@^18.3.1 tailwindcss @tailwindcss/vite @types/node
```

---

#### 2. 配置 Tailwind CSS v4 与路径别名 `@/*`

1. **`src/index.css`** 替换为：

```css
@import "tailwindcss";
```

2. **`tsconfig.json`**（TS7 不写 `baseUrl`）：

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

3. **`tsconfig.app.json`** 的 `compilerOptions` 中加入：

```json
"paths": {
  "@/*": ["./src/*"]
}
```

4. **`vite.config.ts`**（使用 `import.meta.dirname`）：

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

---

#### 3. 初始化 shadcn/ui 并添加基础组件

```bash
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button input card badge
```

（`init` 时按默认回车即可。）

---

#### 4. 配置 `QueryClientProvider` 与基础页面

1. **`src/main.tsx`**：

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import "./index.css";
import App from "./App.tsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>
);
```

2. **`src/App.tsx`**（先放一个最小骨架验证样式和组件）：

```tsx
import { Badge } from "@/components/ui/badge";

export default function App() {
  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">实时天气 Dashboard</h1>
          <Badge variant="secondary">Open-Meteo</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          工具链初始化完成，准备接入 Open-Meteo API。
        </p>
      </div>
    </div>
  );
}
```

---

#### 5. 验证

```bash
pnpm exec tsc --noEmit
pnpm dev
```

打开页面看到标题和 `Open-Meteo` 徽章，第 1 步就完成了。有任何报错直接贴出来就行。

---

### 第 2 步：定义类型与封装 Open-Meteo API ✅

要做的事：
1. 在 `src/types/weather.ts` 定义 `City`、`GeocodingResult`、`WeatherForecast`。
2. 在 `src/api/openMeteo.ts` 实现：
   - `searchCities(name)`：调用 Geocoding API。
   - `getWeather(lat, lon, unit)`：调用 Forecast API（支持 `temperature_unit=celsius | fahrenheit`）。
   - `getWeatherLabel(code)`：把 WMO `weather_code` 映射成中文描述（如晴、多云、小雨、雷阵雨等）。

完成标准：临时调用 `getWeather(39.9042, 116.4074, "celsius")`，控制台能打印出北京当前温度、逐小时数组和 7 日预报。

```bash
mkdir src/types src/api 
```

#### 1. 新建 `src/types/weather.ts`

```ts
export type TemperatureUnit = "celsius" | "fahrenheit";

export interface City {
  id: string;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  isCurrentLocation?: boolean;
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}

export interface CurrentWeatherData {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  weather_code: number;
  wind_speed_10m: number;
}

export interface HourlyWeatherData {
  time: string[];
  temperature_2m: number[];
  precipitation_probability: number[];
}

export interface DailyWeatherData {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
}

export interface WeatherForecast {
  latitude: number;
  longitude: number;
  timezone: string;
  current_units: {
    temperature_2m: string;
    wind_speed_10m: string;
  };
  current: CurrentWeatherData;
  hourly: HourlyWeatherData;
  daily: DailyWeatherData;
}
```

#### 2. 新建 `src/api/openMeteo.ts`

```ts
import type {
  GeocodingResponse,
  GeocodingResult,
  TemperatureUnit,
  WeatherForecast,
} from "@/types/weather";

const GEOCODING_BASE = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_BASE = "https://api.open-meteo.com/v1/forecast";

const WMO_WEATHER_LABELS: Record<number, string> = {
  0: "晴朗",
  1: "大部晴朗",
  2: "局部多云",
  3: "阴天",
  45: "雾",
  48: "冻雾",
  51: "毛毛雨",
  53: "中度毛毛雨",
  55: "浓毛毛雨",
  56: "冻毛毛雨",
  57: "强冻毛毛雨",
  61: "小雨",
  63: "中雨",
  65: "大雨",
  66: "小冻雨",
  67: "大冻雨",
  71: "小雪",
  73: "中雪",
  75: "大雪",
  77: "雪粒",
  80: "小阵雨",
  81: "中阵雨",
  82: "强阵雨",
  85: "小阵雪",
  86: "大阵雪",
  95: "雷阵雨",
  96: "雷阵雨伴小冰雹",
  99: "雷阵雨伴大冰雹",
};

export function getWeatherLabel(code: number): string {
  return WMO_WEATHER_LABELS[code] ?? `未知天气 (${code})`;
}

export async function searchCities(name: string): Promise<GeocodingResult[]> {
  const trimmed = name.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: "5",
    language: "zh",
    format: "json",
  });

  const res = await fetch(`${GEOCODING_BASE}?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`城市搜索失败 (${res.status})`);
  }

  const data: GeocodingResponse = await res.json();
  return data.results ?? [];
}

export async function getWeather(
  latitude: number,
  longitude: number,
  unit: TemperatureUnit = "celsius"
): Promise<WeatherForecast> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    hourly: "temperature_2m,precipitation_probability",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    temperature_unit: unit,
    timezone: "auto",
  });

  const res = await fetch(`${FORECAST_BASE}?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`获取天气失败 (${res.status})`);
  }

  return res.json();
}
```

#### 3. 临时验证

在 `src/App.tsx` 里加一段 `useEffect`，确认控制台能打出北京当前温度、逐小时条数和 7 日日期。验完删掉这段即可：

```tsx
import { useEffect } from "react";
import { getWeather, getWeatherLabel } from "@/api/openMeteo";

useEffect(() => {
  getWeather(39.9042, 116.4074, "celsius").then((data) => {
    console.log(
      "北京实时天气:",
      data.current.temperature_2m,
      getWeatherLabel(data.current.weather_code)
    );
    console.log("逐小时条数:", data.hourly.time.length);
    console.log("7日预报:", data.daily.time);
  });
}, []);
```

然后跑 `pnpm exec tsc --noEmit`，类型通过、控制台有数据，第 2 步就完成了。


---

### 第 3 步：Zustand 多城市管理（含 `persist` 持久化）与城市搜索 ✅

要做的事：
1. 在 `src/stores/weatherStore.ts` 建 store，使用 `persist` 中间件存到 `localStorage`（key 如 `weather-dashboard-store`）。
2. 默认预置北京、上海两个城市，实现 `addCity`（去重）、`removeCity`、`setActiveCity`、`toggleCompare`、`setUnit`。
3. 写 `src/hooks/useDebounce.ts` 和 `src/components/CitySearch.tsx`：输入城市名防抖搜索，点击下拉候选即可添加到城市列表并设为当前城市。
4. 写 `src/components/CityCardList.tsx`：展示所有城市卡片，支持切换主城市、删除、勾选参与对比。

完成标准：搜索「Tokyo」添加到列表，刷新页面后「Tokyo」和温度单位选择仍在。


第 3 步按下面 4 个文件来写。写完后把 `App.tsx` 里第 2 步的临时 `useEffect` 去掉，换成城市搜索、城市卡片和温度单位切换。

```bash
mkdir src/stores src/hooks
```

#### 1. `src/stores/weatherStore.ts`

用 Zustand 的 `persist` 把城市列表、当前城市、对比列表和温度单位存进 `localStorage`。预置北京、上海，并用 Open-Meteo 的地理编码 ID 作为 `id`，这样再搜索「北京」时会命中同一条，不会重复添加。

```ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { City, TemperatureUnit } from "@/types/weather";

interface WeatherState {
  cities: City[];
  activeCityId: string;
  compareIds: string[];
  unit: TemperatureUnit;
  addCity: (city: City) => void;
  removeCity: (id: string) => void;
  setActiveCity: (id: string) => void;
  toggleCompare: (id: string) => void;
  setUnit: (unit: TemperatureUnit) => void;
}

const BEIJING: City = {
  id: "1816670",
  name: "北京",
  country: "中国",
  admin1: "北京",
  latitude: 39.9075,
  longitude: 116.39723,
};

const SHANGHAI: City = {
  id: "1796236",
  name: "上海",
  country: "中国",
  admin1: "上海",
  latitude: 31.22222,
  longitude: 121.45806,
};

export const useWeatherStore = create<WeatherState>()(
  persist(
    (set) => ({
      cities: [BEIJING, SHANGHAI],
      activeCityId: BEIJING.id,
      compareIds: [BEIJING.id, SHANGHAI.id],
      unit: "celsius",

      addCity: (city) =>
        set((state) => {
          const exists = state.cities.some((item) => item.id === city.id);
          return {
            cities: exists ? state.cities : [...state.cities, city],
            activeCityId: city.id,
          };
        }),

      removeCity: (id) =>
        set((state) => {
          const cities = state.cities.filter((item) => item.id !== id);
          const compareIds = state.compareIds.filter((item) => item !== id);
          const activeCityId =
            state.activeCityId === id ? (cities[0]?.id ?? "") : state.activeCityId;
          return { cities, compareIds, activeCityId };
        }),

      setActiveCity: (id) => set({ activeCityId: id }),

      toggleCompare: (id) =>
        set((state) => ({
          compareIds: state.compareIds.includes(id)
            ? state.compareIds.filter((item) => item !== id)
            : [...state.compareIds, id],
        })),

      setUnit: (unit) => set({ unit }),
    }),
    { name: "weather-dashboard-store" }
  )
);
```

`create<WeatherState>()(persist(...))` 这个双调用是 Zustand 中间件的类型写法，少一层括号类型会对不上。

#### 2. `src/hooks/useDebounce.ts`

```ts
import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
```

#### 3. `src/components/CitySearch.tsx`

输入至少 1 个字符后，防抖 300ms 再请求地理编码。点候选城市就写入 store，并把它设为当前城市。

```tsx
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchCities } from "@/api/openMeteo";
import { useDebounce } from "@/hooks/useDebounce";
import { useWeatherStore } from "@/stores/weatherStore";
import type { GeocodingResult } from "@/types/weather";
import { Input } from "@/components/ui/input";

export function CitySearch() {
  const [keyword, setKeyword] = useState("");
  const debounced = useDebounce(keyword, 300);
  const addCity = useWeatherStore((state) => state.addCity);

  const { data = [], isFetching } = useQuery({
    queryKey: ["cities", debounced],
    queryFn: () => searchCities(debounced),
    enabled: debounced.trim().length > 0,
  });

  function handleSelect(result: GeocodingResult) {
    addCity({
      id: String(result.id),
      name: result.name,
      country: result.country,
      admin1: result.admin1,
      latitude: result.latitude,
      longitude: result.longitude,
    });
    setKeyword("");
  }

  return (
    <div className="relative w-full max-w-xs">
      <Input
        value={keyword}
        placeholder="搜索城市，如 Tokyo"
        onChange={(event) => setKeyword(event.target.value)}
      />
      {keyword.trim() && (
        <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border bg-popover text-sm shadow-md">
          {isFetching && (
            <li className="px-3 py-2 text-muted-foreground">搜索中…</li>
          )}
          {!isFetching && data.length === 0 && (
            <li className="px-3 py-2 text-muted-foreground">没有匹配城市</li>
          )}
          {data.map((result) => (
            <li key={result.id}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left hover:bg-muted"
                onClick={() => handleSelect(result)}
              >
                {result.name}
                {result.admin1 ? ` · ${result.admin1}` : ""}
                {result.country ? ` · ${result.country}` : ""}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

#### 4. `src/components/CityCardList.tsx`

卡片本身切换主城市，勾选框加入对比，删除按钮从列表里移除。删掉当前城市时，store 会自动落到剩下的第一个城市。

```tsx
import { useWeatherStore } from "@/stores/weatherStore";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export function CityCardList() {
  const cities = useWeatherStore((state) => state.cities);
  const activeCityId = useWeatherStore((state) => state.activeCityId);
  const compareIds = useWeatherStore((state) => state.compareIds);
  const setActiveCity = useWeatherStore((state) => state.setActiveCity);
  const toggleCompare = useWeatherStore((state) => state.toggleCompare);
  const removeCity = useWeatherStore((state) => state.removeCity);

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {cities.map((city) => {
        const active = city.id === activeCityId;
        const compared = compareIds.includes(city.id);
        return (
          <Card
            key={city.id}
            className={active ? "ring-2 ring-primary" : undefined}
          >
            <CardHeader className="gap-3">
              <button
                type="button"
                className="text-left"
                onClick={() => setActiveCity(city.id)}
              >
                <CardTitle>{city.name}</CardTitle>
                <p className="text-xs text-muted-foreground">
                  {[city.admin1, city.country].filter(Boolean).join(" · ")}
                </p>
              </button>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={compared}
                  onChange={() => toggleCompare(city.id)}
                />
                加入对比
              </label>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => removeCity(city.id)}
              >
                删除
              </Button>
            </CardHeader>
          </Card>
        );
      })}
    </div>
  );
}
```

#### 5. 接到 `src/App.tsx`

删掉第 2 步的 `useEffect`。顶栏放搜索框和 `°C / °F` 切换，下面放城市卡片。单位切换是为了验证 `persist`：刷新后选项还在。

```tsx
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CityCardList } from "@/components/CityCardList";
import { CitySearch } from "@/components/CitySearch";
import { useWeatherStore } from "@/stores/weatherStore";

export default function App() {
  const unit = useWeatherStore((state) => state.unit);
  const setUnit = useWeatherStore((state) => state.setUnit);

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">实时天气 Dashboard</h1>
            <Badge variant="secondary">Open-Meteo</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={unit === "celsius" ? "default" : "outline"}
              onClick={() => setUnit("celsius")}
            >
              °C
            </Button>
            <Button
              variant={unit === "fahrenheit" ? "default" : "outline"}
              onClick={() => setUnit("fahrenheit")}
            >
              °F
            </Button>
          </div>
        </div>
        <CitySearch />
        <CityCardList />
      </div>
    </div>
  );
}
```

#### 验证

1. 跑 `pnpm exec tsc --noEmit`。
2. `pnpm dev` 后搜索 `Tokyo`，点下拉项，卡片出现并带上主城市高亮。
3. 切到 `°F`，刷新页面。Tokyo 仍在列表里，单位仍是 `°F`。
4. 在开发者工具的 Application → Local Storage 里能看到 key `weather-dashboard-store`。

---

### 第 4 步：主城市实时天气 + Recharts 图表 ✅

要做的事：
1. `CurrentWeather`：展示当前温度、体感温度、湿度、风速、天气描述。
2. `HourlyChart`：截取从当前小时起的未来 24 小时数据，用 Recharts `ResponsiveContainer` + `AreaChart` 绘制温度曲线，并配好 `Tooltip`、`XAxis`、`YAxis`。
3. `DailyForecast`：展示未来 7 天日期、天气状况、最低/最高温。
4. 切换顶栏 `°C / °F` 时，图表和数字同步更新。

完成标准：切换不同城市，实时天气、24 小时曲线、7 日预报随之更新，窗口缩放时图表自适应宽度。

第 4 步只加展示，城市列表和搜索保持不动。三个组件都吃同一份预报：用一个 `useQuery` 拉当前城市的天气，`queryKey` 带上经纬度和温度单位，切换城市或 `°C / °F` 时会重新请求，同一组参数则直接用缓存。

#### 1. `src/hooks/useActiveWeather.ts`

```ts
import { useQuery } from "@tanstack/react-query";
import { getWeather } from "@/api/openMeteo";
import { useWeatherStore } from "@/stores/weatherStore";

export function useActiveWeather() {
  const cities = useWeatherStore((state) => state.cities);
  const activeCityId = useWeatherStore((state) => state.activeCityId);
  const unit = useWeatherStore((state) => state.unit);
  const city = cities.find((item) => item.id === activeCityId);

  const query = useQuery({
    queryKey: ["weather", city?.latitude, city?.longitude, unit],
    queryFn: () => getWeather(city!.latitude, city!.longitude, unit),
    enabled: Boolean(city),
  });

  return { city, unit, ...query };
}
```

`queryKey` 里的 `unit` 必须带上。Open-Meteo 会按 `temperature_unit` 直接返回华氏或摄氏温度，单位变了就不能复用上一份缓存。

#### 2. `src/components/CurrentWeather.tsx`

```tsx
import { getWeatherLabel } from "@/api/openMeteo";
import type { City, WeatherForecast } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CurrentWeather({
  city,
  forecast,
}: {
  city: City;
  forecast: WeatherForecast;
}) {
  const current = forecast.current;
  const tempUnit = forecast.current_units.temperature_2m;
  const windUnit = forecast.current_units.wind_speed_10m;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {city.name}
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            {getWeatherLabel(current.weather_code)}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-4">
        <p className="text-4xl font-semibold">
          {Math.round(current.temperature_2m)}
          {tempUnit}
        </p>
        <p className="text-sm text-muted-foreground">
          体感 {Math.round(current.apparent_temperature)}
          {tempUnit}
        </p>
        <p className="text-sm text-muted-foreground">
          湿度 {current.relative_humidity_2m}%
        </p>
        <p className="text-sm text-muted-foreground">
          风速 {current.wind_speed_10m} {windUnit}
        </p>
      </CardContent>
    </Card>
  );
}
```

#### 3. `src/components/HourlyChart.tsx`

Open-Meteo 的 `hourly` 从当天 0 点排起，不是从现在开始。用当前时间的 `YYYY-MM-DDTHH` 对齐到对应小时，再取后面 24 条。直接 `new Date("2026-12-14T14:00")` 会受浏览器时区影响，字符串前 13 位比较更稳。

```tsx
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeatherForecast } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface HourlyPoint {
  time: string;
  temperature: number;
  precipitation: number;
}

function next24Hours(forecast: WeatherForecast): HourlyPoint[] {
  const currentHour = forecast.current.time.slice(0, 13);
  const start = forecast.hourly.time.findIndex(
    (time) => time.slice(0, 13) === currentHour
  );
  const from = start === -1 ? 0 : start;

  return forecast.hourly.time.slice(from, from + 24).map((time, index) => ({
    time: time.slice(11, 16),
    temperature: forecast.hourly.temperature_2m[from + index],
    precipitation: forecast.hourly.precipitation_probability[from + index],
  }));
}

function HourlyTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ payload: HourlyPoint }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      <p>{label}</p>
      <p>温度 {Math.round(point.temperature)}°</p>
      <p>降水概率 {point.precipitation}%</p>
    </div>
  );
}

export function HourlyChart({ forecast }: { forecast: WeatherForecast }) {
  const data = next24Hours(forecast);

  return (
    <Card>
      <CardHeader>
        <CardTitle>未来 24 小时</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" tick={{ fontSize: 12 }} interval={2} />
            <YAxis
              tick={{ fontSize: 12 }}
              unit={forecast.current_units.temperature_2m}
              width={48}
            />
            <Tooltip content={<HourlyTooltip />} />
            <Area
              type="monotone"
              dataKey="temperature"
              name="温度"
              stroke="#0ea5e9"
              fill="#0ea5e9"
              fillOpacity={0.2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

`ResponsiveContainer` 的高度是父元素的 100%，所以外层 `CardContent` 要有固定高度（这里是 `h-72`）。缩窄窗口时图表会跟着变宽。

#### 4. `src/components/DailyForecast.tsx`

`daily.time` 是 `2026-12-14` 这种纯日期。用 `new Date(year, month - 1, day)` 按本地日历构造，避免 `new Date("2026-12-14")` 被当成 UTC 零点、在西时区显示成前一天。

```tsx
import { getWeatherLabel } from "@/api/openMeteo";
import type { WeatherForecast } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatDay(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("zh-CN", {
    weekday: "short",
    month: "numeric",
    day: "numeric",
  });
}

export function DailyForecast({ forecast }: { forecast: WeatherForecast }) {
  const unit = forecast.current_units.temperature_2m;
  const days = forecast.daily.time.map((time, index) => ({
    time,
    label: getWeatherLabel(forecast.daily.weather_code[index]),
    max: forecast.daily.temperature_2m_max[index],
    min: forecast.daily.temperature_2m_min[index],
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>未来 7 天</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {days.map((day) => (
          <div key={day.time} className="rounded-lg border px-3 py-2">
            <p className="text-sm font-medium">{formatDay(day.time)}</p>
            <p className="text-xs text-muted-foreground">{day.label}</p>
            <p className="mt-2 text-sm">
              {Math.round(day.min)}
              {unit} / {Math.round(day.max)}
              {unit}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
```

#### 5. 接到 `src/App.tsx`

在 `CityCardList` 下面加上这段。顶栏的 `°C / °F` 不用改，`setUnit` 会改 store，`useActiveWeather` 的 `queryKey` 跟着变。

```tsx
import { CurrentWeather } from "@/components/CurrentWeather";
import { DailyForecast } from "@/components/DailyForecast";
import { HourlyChart } from "@/components/HourlyChart";
import { useActiveWeather } from "@/hooks/useActiveWeather";

// 组件内部：
const { city, data, isPending, isError, error } = useActiveWeather();

// CityCardList 之后：
{!city && <p className="text-sm text-muted-foreground">请先选择一个城市。</p>}
{city && isPending && <p className="text-sm text-muted-foreground">正在加载天气…</p>}
{isError && (
  <p className="text-sm text-destructive">
    {error instanceof Error ? error.message : "天气加载失败"}
  </p>
)}
{city && data && (
  <>
    <CurrentWeather city={city} forecast={data} />
    <HourlyChart forecast={data} />
    <DailyForecast forecast={data} />
  </>
)}
```

#### 验证

1. `pnpm exec tsc --noEmit` 通过。
2. 点击北京、上海卡片，实时温度、24 小时曲线、7 日预报一起换。
3. 切换 `°F`，三处数字和 Y 轴单位一起变成华氏度；切回 `°C` 恢复。
4. 把浏览器窗口拉窄再拉宽，图表宽度跟着容器变，不出现横向撑破页面。


---

### 第 5 步：多城市并行对比（`useQueries` + 多折线图）✅

要做的事：
1. 在 `CityCompareChart.tsx` 中用 TanStack Query 的 `useQueries` 同时拉取 `compareIds` 对应城市的天气（复用同一个 `queryKey`：`["weather", city.latitude, city.longitude, unit]`，直接命中缓存）。
2. 把各城市的未来 24 小时温度合并成 Recharts 所需的数组格式：`[{ time: "14:00", 北京: 12, 上海: 16 }, ...]`。
3. 用 `LineChart` 渲染多条不同颜色的温度曲线，并在下方放一张各城市实时指标对比表。

完成标准：勾选 2～3 个城市对比，图表同时展示多条曲线，鼠标悬停 Tooltip 能同时看到各城市同时间点的温度。

第 5 步新增 `CityCompareChart`。`useQueries` 的 `queryKey` 与 `useActiveWeather` 完全一致，已经看过的城市会直接命中缓存，不会再打一遍接口。

#### 1. `src/components/CityCompareChart.tsx`

每条查询对应当前勾选的一个城市。返回值和 `queries` 数组顺序一致，所以可以用同一个下标把城市和天气配在一起。

横轴用的是「从各自当前小时起的第 n 小时」，不是把不同时区的钟点硬对齐。北京 14:00 和东京 15:00 在第 0 列是同一时刻。刻度文字取列表里第一座城市的当地时间。

```tsx
import { useQueries } from "@tanstack/react-query";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getWeather, getWeatherLabel } from "@/api/openMeteo";
import { useWeatherStore } from "@/stores/weatherStore";
import type { WeatherForecast } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const LINE_COLORS = ["#0ea5e9", "#f97316", "#22c55e", "#a855f7", "#e11d48", "#eab308"];

function slice24(forecast: WeatherForecast) {
  const currentHour = forecast.current.time.slice(0, 13);
  const start = forecast.hourly.time.findIndex(
    (time) => time.slice(0, 13) === currentHour
  );
  const from = start === -1 ? 0 : start;
  return {
    times: forecast.hourly.time.slice(from, from + 24),
    temps: forecast.hourly.temperature_2m.slice(from, from + 24),
  };
}

function seriesName(name: string, id: string, used: Set<string>) {
  const key = used.has(name) ? `${name} (${id})` : name;
  used.add(key);
  return key;
}

export function CityCompareChart() {
  const cities = useWeatherStore((state) => state.cities);
  const compareIds = useWeatherStore((state) => state.compareIds);
  const unit = useWeatherStore((state) => state.unit);
  const selected = cities.filter((city) => compareIds.includes(city.id));

  const results = useQueries({
    queries: selected.map((city) => ({
      queryKey: ["weather", city.latitude, city.longitude, unit],
      queryFn: () => getWeather(city.latitude, city.longitude, unit),
    })),
  });

  const usedNames = new Set<string>();
  const series = selected.flatMap((city, index) => {
    const forecast = results[index]?.data;
    if (!forecast) return [];
    return [
      {
        city,
        forecast,
        name: seriesName(city.name, city.id, usedNames),
        hourly: slice24(forecast),
      },
    ];
  });

  const chartData = (series[0]?.hourly.times ?? []).map((time, hour) => {
    const row: Record<string, string | number> = {
      time: time.slice(11, 16),
    };
    for (const item of series) {
      const temperature = item.hourly.temps[hour];
      if (temperature !== undefined) {
        row[item.name] = Math.round(temperature);
      }
    }
    return row;
  });

  const tempUnit = series[0]?.forecast.current_units.temperature_2m ?? "°";
  const loading = results.some((result) => result.isPending);

  return (
    <Card>
      <CardHeader>
        <CardTitle>多城市对比</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {selected.length < 2 && (
          <p className="text-sm text-muted-foreground">至少勾选 2 个城市。</p>
        )}
        {loading && (
          <p className="text-sm text-muted-foreground">正在加载对比数据…</p>
        )}
        {chartData.length > 0 && (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={{ fontSize: 12 }} interval={2} />
                <YAxis tick={{ fontSize: 12 }} unit={tempUnit} width={48} />
                <Tooltip />
                <Legend />
                {series.map((item, index) => (
                  <Line
                    key={item.city.id}
                    type="monotone"
                    dataKey={item.name}
                    stroke={LINE_COLORS[index % LINE_COLORS.length]}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {series.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3 font-medium">城市</th>
                  <th className="py-2 pr-3 font-medium">天气</th>
                  <th className="py-2 pr-3 font-medium">当前</th>
                  <th className="py-2 pr-3 font-medium">今日最低</th>
                  <th className="py-2 pr-3 font-medium">今日最高</th>
                  <th className="py-2 pr-3 font-medium">湿度</th>
                  <th className="py-2 font-medium">风速</th>
                </tr>
              </thead>
              <tbody>
                {series.map((item) => {
                  const current = item.forecast.current;
                  const daily = item.forecast.daily;
                  const windUnit = item.forecast.current_units.wind_speed_10m;
                  return (
                    <tr key={item.city.id} className="border-t">
                      <td className="py-2 pr-3">{item.name}</td>
                      <td className="py-2 pr-3">
                        {getWeatherLabel(current.weather_code)}
                      </td>
                      <td className="py-2 pr-3">
                        {Math.round(current.temperature_2m)}
                        {tempUnit}
                      </td>
                      <td className="py-2 pr-3">
                        {Math.round(daily.temperature_2m_min[0])}
                        {tempUnit}
                      </td>
                      <td className="py-2 pr-3">
                        {Math.round(daily.temperature_2m_max[0])}
                        {tempUnit}
                      </td>
                      <td className="py-2 pr-3">{current.relative_humidity_2m}%</td>
                      <td className="py-2">
                        {current.wind_speed_10m} {windUnit}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```

这里用 Recharts 默认的 `Tooltip`。悬停某个时刻时，它会把这一列里每条线的温度都列出来。不要复用 `HourlyChart` 里那个只读 `payload[0]` 的自定义提示框。

城市名作为 `dataKey`。如果两个结果同名，`seriesName` 会在后面加上 id，避免两条线写成同一个字段。

#### 2. 接到 `src/App.tsx`

`CityCompareChart` 自己读 store 和缓存，放在主城市预报下面即可：

```tsx
import { CityCompareChart } from "@/components/CityCompareChart";

// DailyForecast 后面，仍在页面容器内：
<CityCompareChart />
```

#### 验证

1. `pnpm exec tsc --noEmit` 通过。
2. 勾选北京和上海。两条曲线同时出现，图例能区分城市。打开 Network，这两次请求不应重复发出（主城市那次已经进了缓存）。
3. 再勾选 Tokyo。第三条线出现，悬停 Tooltip 同时显示三个城市在该时刻的温度。
4. 取消勾选后对应曲线和表格行消失。切换 `°F` 后曲线和表格数字一起变成华氏度。

---

### 第 6 步：Geolocation 自动定位 ✅

要做的事：
1. 写 `src/hooks/useGeolocation.ts`：封装 `navigator.geolocation.getCurrentPosition`，处理不支持定位、用户拒绝授权、超时等错误态。
2. 顶栏加「定位当前位置」按钮：获取经纬度后，调用 `addCity` 添加一个名为「当前位置」的城市卡片（重复定位时更新坐标而不是重复新增），并设为当前城市。

完成标准：点击定位按钮并允许浏览器权限后，页面自动展示当前所在地的天气；拒绝权限时给出清晰提示而不是报错崩溃。

第 6 步做两处改动：先让已存在的城市可以更新坐标，再加定位 hook 和顶栏按钮。「当前位置」使用固定 id `current-location`，再次定位时走更新，不会多出一张卡片。

#### 1. 调整 `addCity`

现在的 `addCity` 发现相同 id 时会留下旧对象。第二次定位拿到新经纬度后，卡片仍是上一次的坐标，天气也不会变。改成按 id 替换：

```ts
addCity: (city) =>
  set((state) => {
    const exists = state.cities.some((item) => item.id === city.id);
    return {
      cities: exists
        ? state.cities.map((item) => (item.id === city.id ? city : item))
        : [...state.cities, city],
      activeCityId: city.id,
    };
  }),
```

搜索添加的城市 id 来自地理编码，再点一次同一个结果也只是写回同一条数据。

#### 2. `src/hooks/useGeolocation.ts`

`getCurrentPosition` 失败时只走错误回调，不会抛到 React。把三种失败写成文案，成功时返回坐标，失败时返回 `null`。

```ts
import { useState } from "react";

export interface GeoCoords {
  latitude: number;
  longitude: number;
}

function locationErrorMessage(code: number) {
  if (code === 1) return "定位权限被拒绝，请在浏览器设置中允许位置访问";
  if (code === 3) return "定位超时，请稍后重试";
  return "暂时无法获取当前位置";
}

export function useGeolocation() {
  const [coords, setCoords] = useState<GeoCoords | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function locate(): Promise<GeoCoords | null> {
    if (!("geolocation" in navigator)) {
      setError("当前浏览器不支持定位");
      return Promise.resolve(null);
    }

    setLoading(true);
    setError(null);

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const next = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setCoords(next);
          setLoading(false);
          resolve(next);
        },
        (err) => {
          setError(locationErrorMessage(err.code));
          setLoading(false);
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 }
      );
    });
  }

  return { coords, loading, error, locate };
}
```

`code === 1` 是用户拒绝，`3` 是超时，其余（含 `2`）是暂时拿不到位置。定位只能在安全上下文里用，`localhost` 上的 Vite 开发服务满足这个条件。

#### 3. 顶栏按钮

`App` 里已经有天气请求的 `error`，定位错误用 `locationError` 这个名字，避免盖住它。

```tsx
import { useGeolocation } from "@/hooks/useGeolocation";

const addCity = useWeatherStore((state) => state.addCity);
const { loading: locating, error: locationError, locate } = useGeolocation();

async function handleLocate() {
  const coords = await locate();
  if (!coords) return;
  addCity({
    id: "current-location",
    name: "当前位置",
    latitude: coords.latitude,
    longitude: coords.longitude,
    isCurrentLocation: true,
  });
}
```

把按钮放在 `°C / °F` 前面：

```tsx
<Button variant="outline" disabled={locating} onClick={handleLocate}>
  {locating ? "定位中…" : "定位当前位置"}
</Button>
```

在顶栏那一块下面显示失败原因：

```tsx
{locationError && (
  <p className="text-sm text-destructive">{locationError}</p>
)}
```

`addCity` 会把这座城市设为当前城市。`useActiveWeather` 的 `queryKey` 含有经纬度，坐标一变就会重新请求，页面接着显示当地天气。

#### 验证

1. `pnpm exec tsc --noEmit` 通过。
2. 点击「定位当前位置」并允许权限。城市卡片里出现「当前位置」，主天气区换成当地温度。
3. 再点一次。卡片仍然只有一张，「当前位置」的经纬度变成新值。
4. 拒绝权限。页面不崩溃，顶栏出现「定位权限被拒绝…」。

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
第 7 步只给操作说明。Service Worker 在 `pnpm dev` 里默认不会注册，离线效果要用 `pnpm build && pnpm preview` 看。

#### 1. 安装插件

在 `weather-dashboard` 目录执行：

```bash
pnpm add -D vite-plugin-pwa
```

#### 2. 准备两张图标

在项目目录执行下面这段脚本，它会在 `public/` 里生成纯色占位图 `pwa-192x192.png` 和 `pwa-512x512.png`：

```bash
node --input-type=module <<'EOF'
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

function crc32(buf) {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function png(size, [r, g, b]) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const row = Buffer.alloc(1 + size * 3, 0);
  for (let x = 0; x < size; x += 1) {
    row[1 + x * 3] = r;
    row[2 + x * 3] = g;
    row[3 + x * 3] = b;
  }
  const raw = Buffer.concat(Array.from({ length: size }, () => row));
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

writeFileSync("public/pwa-192x192.png", png(192, [14, 165, 233]));
writeFileSync("public/pwa-512x512.png", png(512, [14, 165, 233]));
EOF
```

#### 3. 改 `vite.config.ts`

`registerType: "autoUpdate"` 时，插件会在构建产物里自动注入 Service Worker 注册代码，不用再在 `main.tsx` 里手动 `registerSW`。

```ts
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const openMeteoCache = {
  options: {
    expiration: { maxEntries: 32, maxAgeSeconds: 60 * 60 * 24 },
    cacheableResponse: { statuses: [0, 200] },
    networkTimeoutSeconds: 5,
  },
};

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "实时天气 Dashboard",
        short_name: "天气",
        description: "基于 Open-Meteo 的多城市天气",
        theme_color: "#0ea5e9",
        background_color: "#ffffff",
        display: "standalone",
        lang: "zh-CN",
        start_url: "/",
        icons: [
          { src: "/pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "/pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.open-meteo\.com\/.*/i,
            handler: "NetworkFirst",
            options: { ...openMeteoCache.options, cacheName: "open-meteo-forecast" },
          },
          {
            urlPattern: /^https:\/\/geocoding-api\.open-meteo\.com\/.*/i,
            handler: "NetworkFirst",
            options: { ...openMeteoCache.options, cacheName: "open-meteo-geocoding" },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
```

`NetworkFirst` 会先请求网络，失败再用 Cache Storage 里上一次的响应。页面资源（HTML、JS、CSS）由 Workbox 预缓存，所以断网后应用本身还能打开。

### 4. `src/hooks/useOnlineStatus.ts`

```ts
import { useEffect, useState } from "react";

export function useOnlineStatus() {
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  return online;
}
```

### 5. 顶栏徽章

在 `App.tsx` 标题那一组 `Badge` 旁边加上离线提示：

```tsx
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

const online = useOnlineStatus();
```

```tsx
<Badge variant="secondary">Open-Meteo</Badge>
{!online && <Badge variant="destructive">离线模式</Badge>}
```

### 验证

1. `pnpm exec tsc --noEmit` 通过后执行 `pnpm build && pnpm preview`，用终端里打印的本地地址打开（不要用 `pnpm dev` 的地址）。
2. DevTools → Application → Service Workers 里能看到已激活的 worker；Manifest 里名称是「实时天气 Dashboard」，图标为 192 和 512。
3. 先在线打开北京、上海，确认天气已经显示。Application → Cache Storage 里应出现 `open-meteo-forecast`。
4. Network 面板勾选 Offline，再普通刷新（不要用 Disable cache，也不要在 Service Workers 里勾选 Bypass for network）。页面仍能打开，之前看过的城市天气还在，顶栏出现「离线模式」。
