import type { TimerMode, TimerStatus } from "@/types/pomodoro";

export interface DesktopAPI {
  updateTray: (payload: { formatted: string; status: TimerStatus; mode: TimerMode }) => void;
  setMiniMode: (enabled: boolean) => Promise<boolean>;
  onToggleTimer: (callback: () => void) => () => void;
}

declare global {
  const __APP_VERSION__: string;

  interface Window {
    desktopAPI?: DesktopAPI;
  }
}
