import { useEffect, useState } from "react";
import { Bell, Settings, Volume2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getNotificationPermission,
  requestNotificationPermission,
  type NotifyPermission,
} from "@/lib/notify";
import { playBell, unlockAudio } from "@/lib/sound";
import { useTimerStore } from "@/stores/timerStore";

export function SettingsDialog() {
  const settings = useTimerStore((state) => state.settings);
  const updateSettings = useTimerStore((state) => state.updateSettings);

  const [open, setOpen] = useState(false);
  const [permission, setPermission] = useState<NotifyPermission>(() =>
    getNotificationPermission(),
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleRequestNotify = async () => {
    const next = await requestNotificationPermission();
    setPermission(next);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label="打开设置"
      >
        <Settings className="mr-1.5 h-4 w-4" />
        设置
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border bg-background p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">计时器设置</h2>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setOpen(false)}
                aria-label="关闭设置"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="text-xs text-muted-foreground">专注（分钟）</span>
                  <Input
                    type="number"
                    min={1}
                    max={120}
                    value={settings.focusMinutes}
                    onChange={(e) =>
                      updateSettings({ focusMinutes: Number(e.target.value) || 1 })
                    }
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-muted-foreground">短休（分钟）</span>
                  <Input
                    type="number"
                    min={1}
                    max={60}
                    value={settings.shortBreakMinutes}
                    onChange={(e) =>
                      updateSettings({ shortBreakMinutes: Number(e.target.value) || 1 })
                    }
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-muted-foreground">长休（分钟）</span>
                  <Input
                    type="number"
                    min={1}
                    max={60}
                    value={settings.longBreakMinutes}
                    onChange={(e) =>
                      updateSettings({ longBreakMinutes: Number(e.target.value) || 1 })
                    }
                  />
                </label>
              </div>

              <label className="flex items-center justify-between gap-4">
                <span>长休息间隔（每 N 轮专注）</span>
                <Input
                  type="number"
                  min={2}
                  max={10}
                  value={settings.longBreakInterval}
                  onChange={(e) =>
                    updateSettings({ longBreakInterval: Number(e.target.value) || 4 })
                  }
                  className="w-20"
                />
              </label>

              <label className="flex items-center justify-between">
                <span>专注结束后自动开始休息</span>
                <input
                  type="checkbox"
                  checked={settings.autoStartBreak}
                  onChange={(e) => updateSettings({ autoStartBreak: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
              </label>

              <label className="flex items-center justify-between">
                <span>休息结束后自动开始专注</span>
                <input
                  type="checkbox"
                  checked={settings.autoStartFocus}
                  onChange={(e) => updateSettings({ autoStartFocus: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
              </label>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Volume2 className="h-4 w-4 text-muted-foreground" />
                    提示音量（{Math.round(settings.soundVolume * 100)}%）
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => {
                      unlockAudio();
                      playBell(settings.soundVolume);
                    }}
                  >
                    试听
                  </Button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.soundVolume}
                  onChange={(e) =>
                    updateSettings({ soundVolume: Number(e.target.value) })
                  }
                  className="w-full accent-primary"
                />
              </div>

              <div className="flex items-center justify-between border-t pt-3">
                <span className="flex items-center gap-1.5">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  系统桌面通知
                </span>
                {permission === "granted" ? (
                  <span className="text-xs text-muted-foreground">已开启</span>
                ) : permission === "unsupported" ? (
                  <span className="text-xs text-muted-foreground">浏览器不支持</span>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRequestNotify}
                  >
                    {permission === "denied" ? "已被拒绝" : "开启通知"}
                  </Button>
                )}
              </div>
              <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                <span>版本</span>
                <span className="font-mono">v{__APP_VERSION__}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
