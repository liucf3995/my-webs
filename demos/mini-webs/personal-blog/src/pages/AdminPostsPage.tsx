import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { deletePost, getMyPosts, togglePostPublished } from "@/api/posts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

export function AdminPostsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: posts = [], isPending } = useQuery({
    queryKey: ["admin-posts", user?.id],
    queryFn: () => getMyPosts(user!.id),
    enabled: Boolean(user),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
    queryClient.invalidateQueries({ queryKey: ["posts"] });
  };

  const toggleMutation = useMutation({
    mutationFn: ({ id, published }: { id: string; published: boolean }) =>
      togglePostPublished(id, published),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: deletePost,
    onSuccess: invalidate,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">文章管理</h1>
        <Button render={<Link to="/admin/editor" />}>新建文章</Button>
      </div>

      {isPending && <p className="text-sm text-muted-foreground">加载中…</p>}

      {!isPending && posts.length === 0 && (
        <p className="text-sm text-muted-foreground">还没有文章，点击右上角新建一篇吧。</p>
      )}

      <ul className="space-y-3">
        {posts.map((post) => (
          <li key={post.id}>
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CardTitle>{post.title}</CardTitle>
                    <Badge variant={post.draft ? "outline" : "default"}>
                      {post.draft ? "草稿" : "已发布"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    /{post.slug} · {post.date}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link to={`/admin/editor/${post.slug}`} />}
                  >
                    编辑
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={toggleMutation.isPending}
                    onClick={() =>
                      toggleMutation.mutate({ id: post.id, published: post.draft })
                    }
                  >
                    {post.draft ? "发布" : "下架"}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      if (window.confirm(`确定删除《${post.title}》？`)) {
                        deleteMutation.mutate(post.id);
                      }
                    }}
                  >
                    删除
                  </Button>
                </div>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
