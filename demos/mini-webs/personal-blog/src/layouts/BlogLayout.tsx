import { useEffect } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/themeStore";

const links = [
  { to: "/", label: "文章", end: true },
  { to: "/about", label: "关于", end: false },
];

export function BlogLayout() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <NavLink to="/" className="font-semibold">
            个人博客
          </NavLink>
          <div className="flex items-center gap-4">
            <nav className="flex gap-4 text-sm">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    isActive ? "text-foreground" : "text-muted-foreground"
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              {theme === "dark" ? "浅色" : "深色"}
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
