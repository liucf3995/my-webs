import Giscus from "@giscus/react";
import { useThemeStore } from "@/stores/themeStore";

export function GiscusComments() {
  const theme = useThemeStore((state) => state.theme);
  const env = import.meta.env;
  const repo = env.VITE_GISCUS_REPO;
  const repoId = env.VITE_GISCUS_REPO_ID;
  const category = env.VITE_GISCUS_CATEGORY;
  const categoryId = env.VITE_GISCUS_CATEGORY_ID;

  if (!repo || !repoId || !category || !categoryId) {
    return (
      <p className="text-sm text-muted-foreground">
        评论区还没配置。请在 .env.local 中填入 Giscus 的仓库和分类。
      </p>
    );
  }

  return (
    <Giscus
      repo={repo}
      repoId={repoId}
      category={category}
      categoryId={categoryId}
      mapping="pathname"
      strict="0"
      reactionsEnabled="1"
      emitMetadata="0"
      inputPosition="bottom"
      lang="zh-CN"
      theme={theme}
    />
  );
}
