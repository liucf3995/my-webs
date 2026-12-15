import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { MarkdownContent } from "@/components/MarkdownContent";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ShareButton } from "@/components/ShareButton";
import { TableOfContents } from "@/components/TableOfContents";
import { getPublishedPosts, getToc } from "@/lib/posts";
import { GiscusComments } from "@/components/GiscusComments";

export function PostPage() {
  const { slug = "" } = useParams();
  const post = getPublishedPosts().find((item) => item.slug === slug);

  useEffect(() => {
    document.title = post ? `${post.title} · 个人博客` : "未找到文章";
    return () => {
      document.title = "个人博客";
    };
  }, [post?.title]);

  if (!post) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">没有这篇文章</h1>
        <p className="text-sm text-muted-foreground">它可能是草稿，或链接写错了。</p>
        <Link to="/" className="text-sm underline">
          返回首页
        </Link>
      </div>
    );
  }

  return (
    <>
      <ReadingProgress />
      <article className="space-y-6">
        <header className="space-y-3">
          <h1 className="text-3xl font-bold">{post.title}</h1>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">{post.date}</p>
            <ShareButton />
          </div>
        </header>
        <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_12rem]">
          <TableOfContents items={getToc(post.content)} />
          <div className="space-y-10 lg:order-first">
            <MarkdownContent content={post.content} />
            <GiscusComments />
          </div>
        </div>
      </article>
    </>
  );
}
