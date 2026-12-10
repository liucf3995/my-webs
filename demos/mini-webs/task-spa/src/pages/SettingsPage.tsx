import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useUiStore } from "@/stores/uiStore";


export function SettingsPage() {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const [notifications, setNotifications] = useLocalStorage("notifications", false);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">用户设置</h1>

      <section className="space-y-2">
        <h2 className="text-sm font-medium">主题</h2>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={theme === "light" ? "default" : "outline"}
            onClick={() => setTheme("light")}
          >
            浅色
          </Button>
          <Button
            type="button"
            variant={theme === "dark" ? "default" : "outline"}
            onClick={() => setTheme("dark")}
          >
            深色
          </Button>
        </div>
      </section>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={notifications}
          onChange={(event) => setNotifications(event.target.checked)}
        />
        开启通知
      </label>
    </div>
  );
}
