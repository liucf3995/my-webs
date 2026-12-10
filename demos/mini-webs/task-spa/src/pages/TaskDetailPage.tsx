import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { addComment, getTask, listComments, updateTask } from "@/api/mock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function TaskDetailPage() {
  const { id = "" } = useParams();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [completed, setCompleted] = useState(false);
  const [commentBody, setCommentBody] = useState("");

  const { data: task, isPending, isError, error } = useQuery({
    queryKey: ['task', id],
    queryFn: () => getTask(id),
    enabled: id.length > 0,
  });

  const {
    data: comments = [],
    isPending: commentsPending,
    isError: commentsIsError,
    error: commentsError,
  } = useQuery({
    queryKey: ["comments", id],
    queryFn: () => listComments(id),
    enabled: id.length > 0,
  });

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setCompleted(task.completed);
  }, [task]);


  const saveMutation = useMutation({
    mutationFn: (patch: { title: string, completed: boolean }) => updateTask(id, patch),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['task', id] });
      await queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: (body: string) => addComment(id, body),
    onSuccess: async () => {
      setCommentBody("");
      await queryClient.invalidateQueries({ queryKey: ["comments", id] });
    },
  });


  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle || saveMutation.isPending) return;
    saveMutation.mutate({ title: nextTitle, completed });
  }

  function handleCommentSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = commentBody.trim();
    if (!body || commentMutation.isPending) return;
    commentMutation.mutate(body);
  }

  if (!id) {
    return <p className="text-sm text-muted-foreground">找不到任务</p>;
  }

  if (isPending) {
    return <p className="text-sm text-muted-foreground">加载中...</p>;
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        加载失败：{error instanceof Error ? error.message : "未知错误"}
      </p>
    );
  }

  if (!task) {
    return <p className="text-sm text-muted-foreground">找不到任务</p>;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link to="/tasks" className="text-sm text-muted-foreground hover:underline">
          返回任务列表
        </Link>
        <h1 className="text-2xl font-bold">任务详情</h1>
      </div>

      <form className="max-w-md space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="task-title">
            标题
          </label>
          <Input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={completed}
            onChange={(event) => setCompleted(event.target.checked)}
          />
          已完成
        </label>

        {saveMutation.isError && (
          <p className="text-sm text-destructive">
            保存失败：
            {saveMutation.error instanceof Error
              ? saveMutation.error.message
              : "未知错误"}
          </p>
        )}

        <Button type="submit" disabled={saveMutation.isPending || title.trim().length === 0}>
          {saveMutation.isPending ? "保存中..." : "保存"}
        </Button>
      </form>
      <section className="max-w-md space-y-4">
        <h2 className="text-lg font-semibold">评论</h2>

        {commentsPending && (
          <p className="text-sm text-muted-foreground">评论加载中...</p>
        )}

        {commentsIsError && (
          <p className="text-sm text-destructive">
            评论加载失败：
            {commentsError instanceof Error ? commentsError.message : "未知错误"}
          </p>
        )}

        {!commentsPending && !commentsIsError && comments.length === 0 && (
          <p className="text-sm text-muted-foreground">还没有评论</p>
        )}

        {!commentsPending && !commentsIsError && comments.length > 0 && (
          <ul className="divide-y rounded-md border">
            {comments.map((comment) => (
              <li key={comment.id} className="space-y-1 px-4 py-3 text-sm">
                <p>{comment.body}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(comment.createdAt).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}

        <form className="space-y-2" onSubmit={handleCommentSubmit}>
          <label className="text-sm font-medium" htmlFor="comment-body">
            新增评论
          </label>
          <Input
            id="comment-body"
            value={commentBody}
            placeholder="写下评论"
            onChange={(event) => setCommentBody(event.target.value)}
          />

          {commentMutation.isError && (
            <p className="text-sm text-destructive">
              发送失败：
              {commentMutation.error instanceof Error
                ? commentMutation.error.message
                : "未知错误"}
            </p>
          )}

          <Button
            type="submit"
            disabled={commentMutation.isPending || commentBody.trim().length === 0}
          >
            {commentMutation.isPending ? "发送中..." : "发送"}
          </Button>
        </form>
      </section>
    </div>
  );
}