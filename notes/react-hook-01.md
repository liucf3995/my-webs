
# react hooks

番茄钟里主要是 React 自带 Hook 和 Zustand。`useQuery` 在个人博客项目里，用来请求 Supabase。可以按「页面自己的状态 → 跨组件共享 → 刷新后还在 → 服务器数据」这条线学。

## 1. React 自带 Hook

官方文档（React 18，和你项目一致）：[react.dev/reference/react](https://react.dev/reference/react)

| Hook | 用在哪 | 记什么 |
| --- | --- | --- |
| `useState` | `AuthButton` 的邮箱、密码；`SettingsDialog` 的开关 | 只影响当前组件。`setX` 会重新渲染 |
| `useEffect` | `TimerCard` 的倒计时、`App` 的深色 class、`useAuth` 订阅登录 | 和外部系统打交道：定时器、`document`、订阅。必须在清理函数里关掉 |
| `useMemo` | `StatsPanel`、`TodaySummary` | 数据没变就不要重算统计 |
| `useCallback` | `App` 的 `toggleFullscreen` | 把函数传给子组件或放进 `useEffect` 依赖时，避免每次渲染都换一个新函数 |
| `useRef` | `DataBackupCard` 的文件输入 | 拿到 DOM，改它不会触发渲染 |

`useState` 的最小例子就是登录弹层：

```9:12:demos/mini-webs/pomodoro-todo/src/components/AuthButton.tsx
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
```

`open` 是现在开没开，`setOpen(true)` 才会让弹层出现。不要直接写 `open = true`。

`useEffect` 看倒计时这段：组件挂上时 `setInterval`，卸下或 `endsAt` 变了就 `clearInterval`。副作用和清理成对出现。

入门顺序建议：先通读 [useState](https://react.dev/reference/react/useState)、[useEffect](https://react.dev/reference/react/useEffect)，再看 [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)。很多「算出来就能得到的值」不该放进 `useEffect`。

## 2. Zustand：多个组件共用的状态

待办、计时器、主题不在某一个组件里，所以用 Zustand，而不是一层层 props。文档：[zustand.docs.pmnd.rs](https://zustand.docs.pmnd.rs/getting-started/introduction)

组件里只订阅自己要的字段，这个字段变了才重渲染：

```tsx
const theme = useThemeStore((state) => state.theme);
const toggleTheme = useThemeStore((state) => state.toggleTheme);
```

`persist` 把 store 写进 `localStorage`。刷新后待办和设置还在，键名是 `pomodoro-todos`、`pomodoro-timer`。可以在浏览器开发者工具 → Application → Local Storage 里直接看到。

和 `useState` 的分工：弹层开合、输入框内容用 `useState`；待办列表、倒计时、主题用 Zustand。

## 3. `useQuery`：服务器上的数据

个人博客用 TanStack Query 拉文章、评论。文档：[tanstack.com/query/latest](https://tanstack.com/query/latest/docs/framework/react/overview)

它解决的是「请求中、成功、失败、缓存、过期后重新请求」。本地 Zustand 已经有数据时不要再用 `useQuery` 包一层。番茄钟的待办在本地，同步是自己写的 `useSync`，所以这里没有 `useQuery`。

典型写法：

```tsx
const { data, isPending, error } = useQuery({
  queryKey: ["posts"],
  queryFn: () => supabase.from("posts").select("*"),
});
```

`queryKey` 是缓存名字，`queryFn` 是真正发请求的函数。

## 4. 三种存储对照

| 存什么 | 用什么 | 项目里的例子 |
| --- | --- | --- |
| 刷新要保留、只在这台浏览器 | Zustand `persist` → `localStorage` | 待办、计时设置、主题 |
| 登录会话 | Supabase Auth（内部也用本地存储） | `useAuth` |
| 多台设备同一份 | Supabase 表 | `src/lib/sync.ts` |
| 用户主动备份 | 导出 JSON / CSV 文件 | `src/lib/backup.ts` |

建议先改 `themeStore.ts`：它最短，能同时看懂 `create`、`persist` 和组件里怎么取 `theme`。然后看 `useAuth.ts`（`useState` + `useEffect` + 清理订阅），最后看 `todoStore.ts` 的增删改。

## react-router useParams + useSearchParams

指的应该是 React Router 里的 **`useParams`** 和 **`useSearchParams`**（之前在个人博客、GitHub 浏览器项目里用过），它们专门用来**读写 URL 里的信息**。

把一个网址拆开看，一眼就能分清两者的分工：

```text
https://example.com/posts/hello-world?tag=react&page=2
                         └────┬────┘ └──────┬──────┘
                          useParams    useSearchParams
                         （路径参数）     （查询参数）
```

---

### 1. `useParams`：读取「路径参数」（决定**看哪一条资源**）
- 路由定义里带冒号的动态片段，如 `/posts/:slug` 或 `/repos/:owner/:repo`。
- 用法（只读）：
  ```tsx
  import { useParams } from "react-router-dom";

  const { slug } = useParams(); // 访问 /posts/hello-world 时，slug === "hello-world"
  ```
- **适用场景**：文章详情页、用户主页、商品详情页等「唯一标识一条数据」的场景。

---

### 2. `useSearchParams`：读写「查询参数」（决定**怎么筛选/分页/排序**）
- URL 里 `?` 后面的键值对，如 `?tag=react&page=2`。
- 用法和 `useState` 非常像，返回 `[searchParams, setSearchParams]`：
  ```tsx
  import { useSearchParams } from "react-router-dom";

  const [searchParams, setSearchParams] = useSearchParams();
  const tag = searchParams.get("tag") ?? "all";

  // 修改参数（会自动更新浏览器地址栏，且不刷新页面）
  setSearchParams({ tag: "react", page: "1" });
  ```
- **为什么不用 `useState`，而要放进 URL？**
  1. **刷新不丢**：用户按 F5，筛选条件和当前页码还在。
  2. **可分享**：把链接发给别人，对方打开就是同一筛选结果。
  3. **支持前进/后退**：浏览器后退按钮能回到上一次筛选。

---

### 3. 顺手补齐 React Router 另两个高频 Hook
- **`useNavigate`**：代码里主动跳转页面（比如登录成功后 `navigate("/")`）。
- **`useLocation`**：读取当前完整地址信息（`pathname`、`search`、`hash`）。

官方文档：[React Router · Hooks](https://reactrouter.com/en/main/hooks/use-params)（侧边栏里 `useParams`、`useSearchParams`、`useNavigate`、`useLocation` 都在一起）。
