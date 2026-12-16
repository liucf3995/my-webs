import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getMyBookmarks } from "@/api/engagement";
import { useAuth } from "@/hooks/useAuth";

export function BookmarksPage() {
  const { user, loading } = useAuth();
  const bookmarks = useQuery({
    queryKey: ["bookmarks", user?.id],
    queryFn: () => getMyBookmarks(user!.id),
    enabled: Boolean(user),
  });

  if (loading) return <p className="text-sm text-muted-foreground">正在加载…</p>;
  if (!user) {
    return (
      <Link to="/login" className="text-sm underline">
        登录后查看收藏
      </Link>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">我的收藏</h1>
      {bookmarks.data?.length === 0 && (
        <p className="text-sm text-muted-foreground">还没有收藏。</p>
      )}
      <ul className="space-y-3">
        {bookmarks.data?.map((post) => (
          <li key={post.slug}>
            <Link to={`/posts/${post.slug}`} className="font-medium hover:underline">
              {post.title}
            </Link>
            <p className="text-sm text-muted-foreground">{post.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
