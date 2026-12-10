import { useEffect } from "react";
import { NavLink, Outlet } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { SearchDialog } from "@/components/SearchDialog";
import { THEME_STORAGE_KEY, useUiStore } from "@/stores/uiStore";
import { useLocalStorage } from "@/hooks/useLocalStorage";

const navItems = [
  { to: "/tasks", label: "Tasks", end: true },
  { to: "/tasks/1", label: "Task Detail" },
  { to: "/projects", label: "Projects" },
  { to: "/settings", label: "Settings" },
];

export function AppLayout() {
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const theme = useUiStore((state) => state.theme);
  const [, setStoredTheme] = useLocalStorage(THEME_STORAGE_KEY, "light");
  const toggleTheme = useUiStore((state) => state.toggleTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    setStoredTheme(theme);
  }, [theme, setStoredTheme]);


  return (
    <div className="flex min-h-screen">
      {sidebarOpen && (
        <aside className="w-56 border-r p-4">
          <div className="mb-6 text-lg font-bold">Task SPA</div>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm transition-colors ${isActive
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-muted-foreground hover:bg-muted"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>
      )}

      <main className="flex-1 p-6">
        <div className="mb-4 flex gap-2">
          <Button type="button" variant="outline" onClick={toggleSidebar}>
            {sidebarOpen ? "收起侧边栏" : "展开侧边栏"}
          </Button>
          <Button type="button" variant="outline" onClick={toggleTheme}>
            {theme === "light" ? "切换深色" : "切换浅色"}
          </Button>
        </div>
        <Outlet />
      </main>
      <SearchDialog />
    </div>
  );
}
