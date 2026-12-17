import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { getLocalDateKey } from "@/lib/time";
import { useTimerStore } from "@/stores/timerStore";

export function TodaySummary() {
  const sessions = useTimerStore((state) => state.sessions);
  const completedFocusInCycle = useTimerStore((state) => state.completedFocusInCycle);
  const longBreakInterval = useTimerStore((state) => state.settings.longBreakInterval);

  const { todayCount, todayMinutes } = useMemo(() => {
    const todayKey = getLocalDateKey();
    const todaySessions = sessions.filter(
      (item) => getLocalDateKey(new Date(item.endedAt)) === todayKey,
    );
    return {
      todayCount: todaySessions.length,
      todayMinutes: todaySessions.reduce((sum, item) => sum + item.durationMinutes, 0),
    };
  }, [sessions]);

  const currentRound = (completedFocusInCycle % longBreakInterval) + 1;

  return (
    <Card>
      <CardContent className="grid grid-cols-3 divide-x py-4 text-center">
        <div>
          <div className="text-2xl font-semibold tabular-nums">{todayCount}</div>
          <div className="text-xs text-muted-foreground">今日番茄</div>
        </div>
        <div>
          <div className="text-2xl font-semibold tabular-nums">{todayMinutes}</div>
          <div className="text-xs text-muted-foreground">专注分钟</div>
        </div>
        <div>
          <div className="text-2xl font-semibold tabular-nums">
            {currentRound}/{longBreakInterval}
          </div>
          <div className="text-xs text-muted-foreground">本轮进度</div>
        </div>
      </CardContent>
    </Card>
  );
}
