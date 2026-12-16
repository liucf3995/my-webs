import { useEffect } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/themeStore";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { isAuthorEmail } from "@/components/RequireAuthor";

const links = [
  { to: "/", label: "文章", end: true },
  { to: "/about", label: "关于", end: false },
];

export function BlogLayout() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const { user, loading } = useAuth();
  const email = user?.email ?? "";
  const initial = email.slice(0, 1).toUpperCase();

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
              {user && isAuthorEmail(user.email) && (
                <NavLink
                  to="/admin/posts"
                  className={({ isActive }) =>
                    isActive ? "text-foreground" : "text-muted-foreground"
                  }
                >
                  管理
                </NavLink>
              )}
            </nav>
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              {theme === "dark" ? "浅色" : "深色"}
            </Button>
            {loading ? null : user ? (
              <div className="flex items-center gap-2 text-sm">
                <span className="flex size-7 items-center justify-center rounded-full bg-muted text-xs">
                  {initial}
                </span>
                <span className="hidden text-muted-foreground sm:inline">{email}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => supabase.auth.signOut()}
                >
                  退出
                </Button>
              </div>
            ) : (
              <Button variant="outline" size="sm" render={<Link to="/login" />}>
                登录
              </Button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
