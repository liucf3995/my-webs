import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { getPublishedPosts } from "@/api/posts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function readingMinutes(content: string) {
  const length = content.replace(/\s/g, "").length;
  return Math.max(1, Math.ceil(length / 400));
}

export function HomePage() {
  const {
    data: posts = [],
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["posts"],
    queryFn: getPublishedPosts,
  });
  const [params, setParams] = useSearchParams();
  const tag = params.get("tag") ?? "";
  const q = params.get("q") ?? "";

  const tags = [...new Set(posts.flatMap((post) => post.tags))].sort();
  const keyword = q.trim().toLowerCase();
  const filtered = posts.filter((post) => {
    const matchesTag = !tag || post.tags.includes(tag);
    const matchesQuery =
      !keyword ||
      post.title.toLowerCase().includes(keyword) ||
      post.summary.toLowerCase().includes(keyword);
    return matchesTag && matchesQuery;
  });

  function setTag(next: string) {
    const following = new URLSearchParams(params);
    if (next) following.set("tag", next);
    else following.delete("tag");
    setParams(following, { replace: true });
  }

  function setQuery(next: string) {
    const following = new URLSearchParams(params);
    if (next) following.set("q", next);
    else following.delete("q");
    setParams(following, { replace: true });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">文章</h1>
        {isPending && <p className="text-sm text-muted-foreground">正在加载文章…</p>}
        {isError && (
          <p className="text-sm text-destructive">
            {error instanceof Error ? error.message : "文章加载失败"}
          </p>
        )}
        <Input
          value={q}
          placeholder="搜索标题或摘要"
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setTag("")}>
            <Badge variant={tag === "" ? "default" : "outline"}>全部</Badge>
          </button>
          {tags.map((item) => (
            <button key={item} type="button" onClick={() => setTag(item)}>
              <Badge variant={tag === item ? "default" : "outline"}>{item}</Badge>
            </button>
          ))}
        </div>
      </div>

      {!isPending && !isError && filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">没有匹配的文章。</p>
      ) : null}
      {!isPending && !isError && filtered.length > 0 ? (
        <ul className="space-y-3">
          {filtered.map((post) => (
            <li key={post.slug}>
              <Card>
                <CardHeader>
                  <CardTitle>
                    <Link to={`/posts/${post.slug}`} className="hover:underline">
                      {post.title}
                    </Link>
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {post.date} · {readingMinutes(post.content)} 分钟阅读
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{post.summary}</p>
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((item) => (
                      <button key={item} type="button" onClick={() => setTag(item)}>
                        <Badge variant="secondary">{item}</Badge>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
