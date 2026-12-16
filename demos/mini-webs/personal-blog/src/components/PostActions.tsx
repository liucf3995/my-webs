import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  addBookmark,
  addLike,
  getBookmarkState,
  getLikeState,
  removeBookmark,
  removeLike,
} from "@/api/engagement";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export function PostActions({ postId }: { postId: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const likes = useQuery({
    queryKey: ["likes", postId, user?.id],
    queryFn: () => getLikeState(postId, user?.id),
  });
  const bookmark = useQuery({
    queryKey: ["bookmark", postId, user?.id],
    queryFn: () => getBookmarkState(postId, user?.id),
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      if (!user) return;
      if (likes.data?.liked) await removeLike(postId, user.id);
      else await addLike(postId, user.id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["likes", postId] }),
  });

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      if (!user) return;
      if (bookmark.data) await removeBookmark(postId, user.id);
      else await addBookmark(postId, user.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmark", postId] });
      queryClient.invalidateQueries({ queryKey: ["bookmarks", user?.id] });
    },
  });

  if (!user) {
    return (
      <p className="text-sm text-muted-foreground">
        {likes.data?.count ?? 0} 人点赞 · <Link to="/login" className="underline">登录后可以点赞和收藏</Link>
      </p>
    );
  }

  return (
    <div className="flex gap-2">
      <Button
        variant={likes.data?.liked ? "default" : "outline"}
        size="sm"
        disabled={likeMutation.isPending}
        onClick={() => likeMutation.mutate()}
      >
        {likes.data?.liked ? "已赞" : "点赞"} {likes.data?.count ?? 0}
      </Button>
      <Button
        variant={bookmark.data ? "default" : "outline"}
        size="sm"
        disabled={bookmarkMutation.isPending}
        onClick={() => bookmarkMutation.mutate()}
      >
        {bookmark.data ? "已收藏" : "收藏"}
      </Button>
    </div>
  );
}
