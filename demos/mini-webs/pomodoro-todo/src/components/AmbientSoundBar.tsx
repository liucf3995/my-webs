import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  setAmbientVolume,
  startAmbient,
  stopAmbient,
  unlockAudio,
  type AmbientSoundType,
} from "@/lib/sound";
import { useTimerStore } from "@/stores/timerStore";

const SOUND_OPTIONS: { value: AmbientSoundType; label: string }[] = [
  { value: "off", label: "关闭" },
  { value: "brown", label: "棕色噪音" },
  { value: "pink", label: "粉红噪音" },
  { value: "rain", label: "雨声" },
  { value: "wind", label: "风声" },
];

const STORAGE_KEY = "pomodoro-ambient";

interface SavedAmbient {
  type: AmbientSoundType;
  volume: number;
  onlyDuringFocus: boolean;
}

function loadSaved(): SavedAmbient {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as SavedAmbient;
  } catch {
    // 忽略损坏数据
  }
  return { type: "off", volume: 0.5, onlyDuringFocus: true };
}

export function AmbientSoundBar() {
  const mode = useTimerStore((state) => state.mode);
  const status = useTimerStore((state) => state.status);

  const [saved, setSaved] = useState<SavedAmbient>(() => loadSaved());
  const { type, volume, onlyDuringFocus } = saved;

  const update = (patch: Partial<SavedAmbient>) => {
    setSaved((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const shouldPlay =
    type !== "off" && (!onlyDuringFocus || (mode === "focus" && status === "running"));

  useEffect(() => {
    if (shouldPlay) {
      startAmbient(type, volume);
    } else {
      stopAmbient();
    }
  }, [shouldPlay, type]);

  useEffect(() => {
    if (shouldPlay) {
      setAmbientVolume(volume);
    }
  }, [shouldPlay, volume]);

  useEffect(() => {
    return () => stopAmbient();
  }, []);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-1.5 text-sm font-medium">
            {shouldPlay ? (
              <Volume2 className="h-4 w-4 text-primary" />
            ) : (
              <VolumeX className="h-4 w-4 text-muted-foreground" />
            )}
            专注白噪音
          </CardTitle>
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={onlyDuringFocus}
              onChange={(e) => update({ onlyDuringFocus: e.target.checked })}
              className="h-3.5 w-3.5 accent-primary"
            />
            仅专注时播放
          </label>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {SOUND_OPTIONS.map((item) => (
            <Button
              key={item.value}
              type="button"
              variant={type === item.value ? "default" : "outline"}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => {
                unlockAudio();
                update({ type: item.value });
              }}
            >
              {item.label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>音量</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => update({ volume: Number(e.target.value) })}
            className="flex-1 accent-primary"
            aria-label="白噪音音量"
          />
          <span className="w-8 text-right tabular-nums">
            {Math.round(volume * 100)}%
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
