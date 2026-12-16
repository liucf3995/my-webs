import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export function isAuthorEmail(email?: string | null) {
  const allowed = import.meta.env.VITE_AUTHOR_EMAIL?.trim().toLowerCase();
  if (!email) return false;
  if (!allowed) return true;
  return email.toLowerCase() === allowed;
}

export function RequireAuthor() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="text-sm text-muted-foreground">正在校验权限…</p>;
  }

  if (!user || !isAuthorEmail(user.email)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
