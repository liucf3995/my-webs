import { supabase } from "@/lib/supabase";
import type { Post } from "@/types/blog";

const columns = "id, slug, title, summary, content, tags, published, created_at";

interface PostRow {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  tags: string[] | null;
  published: boolean;
  created_at: string;
}


function toPost(row: PostRow): Post {
  const date = new Date(row.created_at);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    content: row.content,
    tags: row.tags ?? [],
    draft: !row.published,
    date: `${date.getFullYear()}-${month}-${day}`,
  };
}

export async function getPublishedPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select(columns)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(toPost);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const { data, error } = await supabase
    .from("posts")
    .select(columns)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) throw error;
  return data ? toPost(data) : null;
}

export interface AdminPost extends Post {
  id: string;
}

function toAdminPost(row: PostRow): AdminPost {
  return { id: row.id, ...toPost(row) };
}

export interface PostInput {
  slug: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  published: boolean;
}

export async function getMyPosts(authorId: string): Promise<AdminPost[]> {
  const { data, error } = await supabase
    .from("posts")
    .select(columns)
    .eq("author_id", authorId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map(toAdminPost);
}

export async function getMyPostBySlug(
  slug: string,
  authorId: string
): Promise<AdminPost | null> {
  const { data, error } = await supabase
    .from("posts")
    .select(columns)
    .eq("slug", slug)
    .eq("author_id", authorId)
    .maybeSingle();

  if (error) throw error;
  return data ? toAdminPost(data) : null;
}

export async function createPost(input: PostInput, authorId: string) {
  const { error } = await supabase.from("posts").insert({
    ...input,
    author_id: authorId,
  });
  if (error) throw error;
}

export async function updatePost(id: string, input: PostInput) {
  const { error } = await supabase
    .from("posts")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function togglePostPublished(id: string, published: boolean) {
  const { error } = await supabase
    .from("posts")
    .update({ published, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function deletePost(id: string) {
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw error;
}

