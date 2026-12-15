import type { Post, TocItem } from "@/types/blog";

const modules = import.meta.glob<string>("../content/posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function unquote(value: string) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseFrontmatter(raw: string) {
  const matched = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const data: Record<string, string | boolean | string[]> = {};
  if (!matched) return { data, content: raw };

  let listKey: string | null = null;
  for (const line of matched[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const item = line.match(/^\s*-\s+(.*)$/);
    const list = listKey ? data[listKey] : undefined;
    if (item && Array.isArray(list)) {
      list.push(unquote(item[1]));
      continue;
    }
    listKey = null;
    const field = line.match(/^([\w-]+):\s*(.*)$/);
    if (!field) continue;
    const key = field[1];
    const value = field[2].trim();
    if (value === "") {
      data[key] = [];
      listKey = key;
    } else if (value === "true" || value === "false") {
      data[key] = value === "true";
    } else {
      data[key] = unquote(value);
    }
  }

  return { data, content: raw.slice(matched[0].length).trim() };
}

function toPost(path: string, raw: string): Post {
  const { data, content } = parseFrontmatter(raw);
  const slug = path.split("/").pop()?.replace(/\.md$/, "") ?? path;
  return {
    slug,
    title: String(data.title ?? slug),
    date: String(data.date ?? ""),
    summary: String(data.summary ?? ""),
    tags: Array.isArray(data.tags) ? data.tags : [],
    draft: data.draft === true,
    content,
  };
}

export function getAllPosts(): Post[] {
  return Object.entries(modules)
    .map(([path, raw]) => toPost(path, raw))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPublishedPosts(): Post[] {
  return getAllPosts().filter((post) => !post.draft);
}

function headingId(text: string, seen: Map<string, number>) {
  const base =
    text
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-") || "section";
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

export function getToc(content: string): TocItem[] {
  const seen = new Map<string, number>();
  const items: TocItem[] = [];
  for (const line of content.split(/\r?\n/)) {
    const matched = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!matched) continue;
    const text = matched[2].trim();
    items.push({
      id: headingId(text, seen),
      text,
      level: matched[1].length as 2 | 3,
    });
  }
  return items;
}
