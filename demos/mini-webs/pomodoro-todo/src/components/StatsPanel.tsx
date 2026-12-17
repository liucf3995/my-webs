import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getLocalDateKey } from "@/lib/time";
import { useTimerStore } from "@/stores/timerStore";
import { DataBackupCard } from "@/components/DataBackupCard";

type RangeKey = "today" | "7d" | "30d";

const RANGES: { value: RangeKey; label: string; days: number }[] = [
  { value: "today", label: "今日", days: 1 },
  { value: "7d", label: "最近 7 天", days: 7 },
  { value: "30d", label: "最近 30 天", days: 30 },
];

const PIE_COLORS = ["#e11d48", "#f97316", "#eab308", "#22c55e", "#0ea5e9", "#8b5cf6", "#64748b"];
const HEAT_LEVELS = [
  "bg-muted",
  "bg-rose-200 dark:bg-rose-950",
  "bg-rose-300 dark:bg-rose-800",
  "bg-rose-500",
  "bg-rose-700",
];

function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function calcStreak(activeDays: Set<string>): number {
  let cursor = startOfDay(new Date());
  if (!activeDays.has(getLocalDateKey(cursor))) {
    cursor = addDays(cursor, -1);
  }
  let streak = 0;
  while (activeDays.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function StatsPanel() {
  const sessions = useTimerStore((state) => state.sessions);
  const [range, setRange] = useState<RangeKey>("7d");

  const stats = useMemo(() => {
    const today = startOfDay(new Date());
    const days = RANGES.find((item) => item.value === range)?.days ?? 7;
    const rangeStart = addDays(today, -(days - 1));

    const inRange = sessions.filter((item) => {
      const ended = new Date(item.endedAt);
      return ended >= rangeStart && ended < addDays(today, 1);
    });

    const byDay = new Map<string, number>();
    const byHour = new Array(24).fill(0) as number[];
    const byGroup = new Map<string, number>();

    for (const item of inRange) {
      const ended = new Date(item.endedAt);
      const dayKey = getLocalDateKey(ended);
      byDay.set(dayKey, (byDay.get(dayKey) ?? 0) + item.durationMinutes);
      byHour[ended.getHours()] += item.durationMinutes;
      const group = item.tag?.trim() || item.todoTitle || "自由专注";
      byGroup.set(group, (byGroup.get(group) ?? 0) + item.durationMinutes);
    }

    const barData =
      range === "today"
        ? byHour.map((minutes, hour) => ({
            label: `${String(hour).padStart(2, "0")}`,
            minutes,
          }))
        : Array.from({ length: days }, (_, index) => {
            const date = addDays(rangeStart, index);
            return {
              label: `${date.getMonth() + 1}/${date.getDate()}`,
              minutes: byDay.get(getLocalDateKey(date)) ?? 0,
            };
          });

    const sortedGroups = [...byGroup.entries()].sort((a, b) => b[1] - a[1]);
    const top = sortedGroups.slice(0, 6);
    const restMinutes = sortedGroups.slice(6).reduce((sum, [, minutes]) => sum + minutes, 0);
    const pieData = top.map(([name, minutes]) => ({ name, minutes }));
    if (restMinutes > 0) pieData.push({ name: "其他", minutes: restMinutes });

    const activeDays = new Set(
      sessions.map((item) => getLocalDateKey(new Date(item.endedAt))),
    );
    const weekdayOffset = (today.getDay() + 6) % 7;
    const heatmapStart = addDays(today, -weekdayOffset - 77);
    const heatmap = Array.from({ length: 84 }, (_, index) => {
      const date = addDays(heatmapStart, index);
      const key = getLocalDateKey(date);
      return {
        key,
        minutes: sessions
          .filter((item) => getLocalDateKey(new Date(item.endedAt)) === key)
          .reduce((sum, item) => sum + item.durationMinutes, 0),
        label: `${date.getMonth() + 1}/${date.getDate()}`,
        future: date > today,
      };
    });
    const maxHeat = Math.max(1, ...heatmap.map((item) => item.minutes));

    return {
      totalMinutes: inRange.reduce((sum, item) => sum + item.durationMinutes, 0),
      totalSessions: inRange.length,
      barData,
      pieData,
      heatmap,
      maxHeat,
      streak: calcStreak(activeDays),
    };
  }, [sessions, range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1">
          {RANGES.map((item) => (
            <Button
              key={item.value}
              size="sm"
              variant={range === item.value ? "default" : "outline"}
              onClick={() => setRange(item.value)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <span>
            专注 <strong className="text-foreground">{stats.totalMinutes}</strong> 分钟
          </span>
          <span>
            <strong className="text-foreground">{stats.totalSessions}</strong> 个番茄
          </span>
          <span>
            连续 <strong className="text-foreground">{stats.streak}</strong> 天
          </span>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {range === "today" ? "今日各小时专注时长" : "每日专注时长"}
          </CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.barData}>
              <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={range === "30d" ? 4 : 0} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={32} />
              <Tooltip formatter={(value) => [`${value} 分钟`, "专注"]} />
              <Bar dataKey="minutes" fill="#e11d48" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">标签 / 任务占比</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {stats.pieData.length === 0 ? (
              <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                这个时间段还没有专注记录。
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.pieData} dataKey="minutes" nameKey="name" innerRadius={48} outerRadius={80}>
                    {stats.pieData.map((item, index) => (
                      <Cell key={item.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [`${value} 分钟`, name]} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">最近 12 周</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[10px] text-muted-foreground">
              {["一", "二", "三", "四", "五", "六", "日"].map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {stats.heatmap.map((day) => {
                const level = day.future || day.minutes === 0
                  ? 0
                  : Math.min(4, Math.ceil((day.minutes / stats.maxHeat) * 4));
                return (
                  <div
                    key={day.key}
                    title={`${day.label} · ${day.minutes} 分钟`}
                    className={`aspect-square rounded-sm ${day.future ? "bg-transparent" : HEAT_LEVELS[level]}`}
                  />
                );
              })}

            </div>
          </CardContent>
        </Card>
      </div>
      <DataBackupCard />
    </div>
  );
}
