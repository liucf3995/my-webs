import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { addComment, deleteComment, getComments } from "@/api/engagement";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export function CommentSection({ postId }: { postId: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  const comments = useQuery({
    queryKey: ["comments", postId],
    queryFn: () => getComments(postId),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      addComment(postId, user!.id, user!.email ?? "读者", content.trim()),
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
    },
    onError: (err) => setError(err instanceof Error ? err.message : "评论失败"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteComment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["comments", postId] }),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!content.trim()) return;
    createMutation.mutate();
  }

  return (
    <section className="space-y-4 border-t pt-8">
      <h2 className="text-lg font-semibold">评论</h2>
      {comments.isPending && <p className="text-sm text-muted-foreground">正在加载评论…</p>}
      <ul className="space-y-3">
        {(comments.data ?? []).map((comment) => (
          <li key={comment.id} className="rounded-lg border px-3 py-2">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium">{comment.author_name}</p>
              {user?.id === comment.user_id && (
                <button
                  type="button"
                  className="text-xs text-muted-foreground underline"
                  onClick={() => deleteMutation.mutate(comment.id)}
                >
                  删除
                </button>
              )}
            </div>
            <p className="mt-1 text-sm">{comment.content}</p>
          </li>
        ))}
      </ul>
      {user ? (
        <form onSubmit={handleSubmit} className="space-y-2">
          <textarea
            className="min-h-24 w-full rounded-lg border border-input bg-transparent p-3 text-sm outline-none"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="写下评论"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" size="sm" disabled={createMutation.isPending}>
            发表
          </Button>
        </form>
      ) : (
        <Link to="/login" className="text-sm underline">
          登录后发表评论
        </Link>
      )}
    </section>
  );
}
