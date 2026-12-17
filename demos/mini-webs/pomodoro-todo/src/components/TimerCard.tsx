import { useEffect, useState } from "react";
import { Maximize2, Minimize2, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatMs } from "@/lib/time";
import { getModeDurationMs, useTimerStore } from "@/stores/timerStore";
import { useTodoStore } from "@/stores/todoStore";
import type { TimerMode } from "@/types/pomodoro";
import { sendTimerNotification } from "@/lib/notify";
import { playBell, unlockAudio } from "@/lib/sound";


const MODES: { value: TimerMode; label: string }[] = [
  { value: "focus", label: "专注" },
  { value: "shortBreak", label: "短休息" },
  { value: "longBreak", label: "长休息" },
];

const MODE_TITLE_MAP: Record<TimerMode, string> = {
  focus: "专注中",
  shortBreak: "短休息",
  longBreak: "长休息",
};

const RING_SIZE = 240;
const STROKE_WIDTH = 10;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface TimerCardProps {
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export function TimerCard({ isFullscreen = false, onToggleFullscreen }: TimerCardProps) {
  const mode = useTimerStore((state) => state.mode);
  const status = useTimerStore((state) => state.status);
  const endsAt = useTimerStore((state) => state.endsAt);
  const remainingMs = useTimerStore((state) => state.remainingMs);
  const settings = useTimerStore((state) => state.settings);
  const start = useTimerStore((state) => state.start);
  const pause = useTimerStore((state) => state.pause);
  const resume = useTimerStore((state) => state.resume);
  const reset = useTimerStore((state) => state.reset);
  const skip = useTimerStore((state) => state.skip);
  const switchMode = useTimerStore((state) => state.switchMode);
  const completeCurrentCycle = useTimerStore((state) => state.completeCurrentCycle);

  const todos = useTodoStore((state) => state.todos);
  const activeTodoId = useTodoStore((state) => state.activeTodoId);
  const incrementPomodoro = useTodoStore((state) => state.incrementPomodoro);
  const activeTodo = todos.find((item) => item.id === activeTodoId) ?? null;

  const [now, setNow] = useState(() => Date.now());

  // 250ms 刷新一次 UI，并检查是否到点
  useEffect(() => {
    if (status !== "running" || !endsAt) return;

    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= endsAt) {
        if (document.visibilityState !== "visible") return;
        const { finishedMode } = completeCurrentCycle({
          todoId: activeTodo?.id ?? null,
          todoTitle: activeTodo?.title ?? "自由专注",
          tag: activeTodo?.tag,
        });
        playBell(settings.soundVolume);
        if (finishedMode === "focus") {
          if (activeTodo) incrementPomodoro(activeTodo.id);
          sendTimerNotification("专注完成", `已完成「${activeTodo?.title ?? "自由专注"}」，休息一下吧。`);
        } else {
          sendTimerNotification("休息结束", "准备好开始下一轮专注了吗？");
        }
      }
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [status, endsAt, activeTodo, completeCurrentCycle, incrementPomodoro]);

  const totalMs = getModeDurationMs(mode, settings);
  const displayMs =
    status === "running" && endsAt ? Math.max(0, endsAt - now) : remainingMs;
  const formatted = formatMs(displayMs);
  const progress = totalMs > 0 ? Math.min(1, Math.max(0, 1 - displayMs / totalMs)) : 0;
  const dashOffset = CIRCUMFERENCE * (1 - progress);

  // 同步浏览器标签页标题
  useEffect(() => {
    if (status === "running") {
      document.title = `${formatted} · ${MODE_TITLE_MAP[mode]}`;
    } else if (status === "paused") {
      document.title = `${formatted} · 已暂停`;
    } else {
      document.title = "番茄钟";
    }
    return () => {
      document.title = "番茄钟";
    };
  }, [status, mode, formatted]);

  // 同步倒计时到 Electron 菜单栏 / 托盘
  useEffect(() => {
    window.desktopAPI?.updateTray({ formatted, status, mode });
  }, [formatted, status, mode]);

  // 监听桌面端全局快捷键 (CommandOrControl+Shift+Space)
  useEffect(() => {
    return window.desktopAPI?.onToggleTimer(() => {
      if (status === "running") {
        pause();
      } else {
        unlockAudio();
        if (status === "paused") resume();
        else start();
      }
    });
  }, [status, start, pause, resume]);

  // 空格快捷键：开始 / 暂停 / 继续
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space") return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      if (status === "idle") {
        unlockAudio();
        start();
      } else if (status === "running") {
        pause();
      } else {
        unlockAudio();
        resume();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [status, start, pause, resume]);

  return (
    <Card>
      <CardHeader className="relative flex flex-row items-center justify-center gap-2 pb-2">
        {MODES.map((item) => (
          <Button
            key={item.value}
            variant={mode === item.value ? "default" : "ghost"}
            size="sm"
            onClick={() => switchMode(item.value)}
          >
            {item.label}
          </Button>
        ))}
        {onToggleFullscreen && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 h-8 w-8"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? "退出全屏专注" : "全屏专注"}
            title={isFullscreen ? "退出全屏专注 (Esc)" : "全屏专注"}
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
        )}
      </CardHeader>

      <CardContent className="flex flex-col items-center gap-6 pt-4">
        <div className="relative flex items-center justify-center">
          <svg
            width={RING_SIZE}
            height={RING_SIZE}
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE_WIDTH}
              className="text-muted"
            />
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              className="text-primary transition-[stroke-dashoffset] duration-200"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-5xl font-semibold tracking-tight tabular-nums">
              {formatted}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              {MODE_TITLE_MAP[mode]}
            </span>
          </div>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          当前任务：
          <span className="font-medium text-foreground">
            {activeTodo ? activeTodo.title : "未选择（自由专注）"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={reset} aria-label="重置">
            <RotateCcw className="h-4 w-4" />
          </Button>

          {status === "running" ? (
            <Button size="lg" className="min-w-28" onClick={pause}>
              <Pause className="mr-2 h-4 w-4" />
              暂停
            </Button>
          ) : (
            <Button
              size="lg"
              className="min-w-28"
              onClick={() => {
                unlockAudio();
                if (status === "paused") resume();
                else start();
              }}
            >
              <Play className="mr-2 h-4 w-4" />
              {status === "paused" ? "继续" : "开始"}
            </Button>
          )}

          <Button variant="outline" size="icon" onClick={skip} aria-label="跳过">
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          按 <kbd className="rounded border px-1.5 py-0.5 font-mono">Space</kbd> 快速开始 / 暂停
        </p>
      </CardContent>
    </Card>
  );
}
