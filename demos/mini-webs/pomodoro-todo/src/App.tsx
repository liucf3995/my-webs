import { useCallback, useEffect, useState } from "react";
import { AmbientSoundBar } from "@/components/AmbientSoundBar";
import { SettingsDialog } from "@/components/SettingsDialog";
import { TimerCard } from "@/components/TimerCard";
import { TodaySummary } from "@/components/TodaySummary";
import { TodoPanel } from "@/components/TodoPanel";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/themeStore";
import { StatsPanel } from "@/components/StatsPanel";
import { AuthButton } from "@/components/AuthButton";
import { useAuth } from "@/hooks/useAuth";
import { useSync } from "@/hooks/useSync";
import { Pin, PinOff } from "lucide-react";

export default function App() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [view, setView] = useState<"focus" | "stats">("focus");
  const { user } = useAuth();
  useSync(user?.id);

  const [miniMode, setMiniMode] = useState(false);
  const isDesktop = Boolean(window.desktopAPI);

  const toggleMiniMode = useCallback(async () => {
    if (!window.desktopAPI) return;
    const next = !miniMode;
    await window.desktopAPI.setMiniMode(next);
    setMiniMode(next);
  }, [miniMode]);


  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const enterFullscreen = useCallback(() => {
    setIsFullscreen(true);
    void document.documentElement.requestFullscreen?.().catch(() => { });
  }, []);

  const exitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => { });
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) exitFullscreen();
    else enterFullscreen();
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") exitFullscreen();
    };
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, [isFullscreen, exitFullscreen]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {!isFullscreen && (
        <header className="border-b">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
            <h1 className="font-semibold">番茄钟</h1>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Button
                  variant={view === "focus" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setView("focus")}
                >
                  专注
                </Button>
                <Button
                  variant={view === "stats" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setView("stats")}
                >
                  统计
                </Button>
              </div>
              {isDesktop && (
                <Button
                  variant={miniMode ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => void toggleMiniMode()}
                  title="迷你悬浮置顶窗口"
                >
                  {miniMode ? <PinOff className="mr-1 h-4 w-4" /> : <Pin className="mr-1 h-4 w-4" />}
                  {miniMode ? "还原" : "置顶"}
                </Button>
              )}
              <AuthButton />
              <SettingsDialog />
              <Button variant="outline" size="sm" onClick={toggleTheme}>
                {theme === "dark" ? "浅色" : "深色"}
              </Button>
            </div>
          </div>
        </header>
      )}

      {isFullscreen || miniMode ? (
        <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-4 py-4">
          <TimerCard
            isFullscreen={isFullscreen}
            onToggleFullscreen={miniMode ? undefined : toggleFullscreen}
          />
          {isFullscreen && <AmbientSoundBar />}
        </main>
      ) : (
        <main className="mx-auto max-w-5xl px-4 py-6">
          {view === "stats" ? (
            <StatsPanel />
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
              <div className="space-y-6">
                <TimerCard onToggleFullscreen={toggleFullscreen} />
                <TodaySummary />
                <AmbientSoundBar />
              </div>
              <TodoPanel />
            </div>
          )}
        </main>
      )}
    </div>
  );
}
