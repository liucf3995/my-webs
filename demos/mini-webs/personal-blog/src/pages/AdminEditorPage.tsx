import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { createPost, getMyPostBySlug, updatePost } from "@/api/posts";
import { MarkdownContent } from "@/components/MarkdownContent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";

export function AdminEditorPage() {
  const { slug: editingSlug } = useParams();
  const isEditing = Boolean(editingSlug);
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: existing, isPending } = useQuery({
    queryKey: ["admin-post", editingSlug, user?.id],
    queryFn: () => getMyPostBySlug(editingSlug!, user!.id),
    enabled: isEditing && Boolean(user),
  });

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!existing) return;
    setTitle(existing.title);
    setSlug(existing.slug);
    setSummary(existing.summary);
    setTagsText(existing.tags.join(", "));
    setContent(existing.content);
  }, [existing]);

  const saveMutation = useMutation({
    mutationFn: async (published: boolean) => {
      const cleanSlug = slug.trim();
      const cleanTitle = title.trim();
      if (!cleanTitle || !cleanSlug) {
        throw new Error("标题和 slug 不能为空");
      }
      const tags = tagsText
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title: cleanTitle,
        slug: cleanSlug,
        summary: summary.trim(),
        content,
        tags,
        published,
      };

      if (existing) {
        await updatePost(existing.id, payload);
      } else {
        await createPost(payload, user!.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      navigate("/admin/posts");
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "保存失败");
    },
  });

  if (isEditing && isPending) {
    return <p className="text-sm text-muted-foreground">正在加载文章…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">
          {isEditing ? "编辑文章" : "新建文章"}
        </h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={saveMutation.isPending}
            onClick={() => {
              setError("");
              saveMutation.mutate(false);
            }}
          >
            保存草稿
          </Button>
          <Button
            disabled={saveMutation.isPending}
            onClick={() => {
              setError("");
              saveMutation.mutate(true);
            }}
          >
            立即发布
          </Button>
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <Input
            placeholder="文章标题"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Input
            placeholder="URL slug（如 my-first-post）"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
          <Input
            placeholder="摘要"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
          <Input
            placeholder="标签（用逗号分隔，如 react, supabase）"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
          />
          <textarea
            className="min-h-96 w-full rounded-lg border border-input bg-transparent p-3 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            placeholder="使用 Markdown 编写正文…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <div className="rounded-lg border p-4">
          <p className="mb-4 text-xs font-medium text-muted-foreground">实时预览</p>
          <h2 className="text-2xl font-bold">{title || "无标题"}</h2>
          <MarkdownContent content={content || "*暂无内容*"} />
        </div>
      </div>
    </div>
  );
}
