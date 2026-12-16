import { supabase } from "@/lib/supabase";

export async function getLikeState(postId: string, userId?: string) {
  const { count, error } = await supabase
    .from("likes")
    .select("*", { count: "exact", head: true })
    .eq("post_id", postId);
  if (error) throw error;

  let liked = false;
  if (userId) {
    const { data, error: mineError } = await supabase
      .from("likes")
      .select("post_id")
      .eq("post_id", postId)
      .eq("user_id", userId)
      .maybeSingle();
    if (mineError) throw mineError;
    liked = Boolean(data);
  }

  return { count: count ?? 0, liked };
}

export async function addLike(postId: string, userId: string) {
  const { error } = await supabase.from("likes").insert({ post_id: postId, user_id: userId });
  if (error) throw error;
}

export async function removeLike(postId: string, userId: string) {
  const { error } = await supabase
    .from("likes")
    .delete()
    .eq("post_id", postId)
    .eq("user_id", userId);
  if (error) throw error;
}

export async function getBookmarkState(postId: string, userId?: string) {
  if (!userId) return false;
  const { data, error } = await supabase
    .from("bookmarks")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function addBookmark(postId: string, userId: string) {
  const { error } = await supabase
    .from("bookmarks")
    .insert({ post_id: postId, user_id: userId });
  if (error) throw error;
}

export async function removeBookmark(postId: string, userId: string) {
  const { error } = await supabase
    .from("bookmarks")
    .delete()
    .eq("post_id", postId)
    .eq("user_id", userId);
  if (error) throw error;
}

export interface BookmarkItem {
  slug: string;
  title: string;
  summary: string;
}

export async function getMyBookmarks(userId: string): Promise<BookmarkItem[]> {
  const { data, error } = await supabase
    .from("bookmarks")
    .select("posts(slug, title, summary)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;

  return (data ?? []).flatMap((row) => {
    const post = row.posts as BookmarkItem | null;
    return post ? [post] : [];
  });
}

export interface CommentItem {
  id: string;
  user_id: string;
  author_name: string;
  content: string;
  created_at: string;
}

export async function getComments(postId: string): Promise<CommentItem[]> {
  const { data, error } = await supabase
    .from("comments")
    .select("id, user_id, author_name, content, created_at")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function addComment(postId: string, userId: string, authorName: string, content: string) {
  const { error } = await supabase.from("comments").insert({
    post_id: postId,
    user_id: userId,
    author_name: authorName,
    content,
  });
  if (error) throw error;
}

export async function deleteComment(id: string) {
  const { error } = await supabase.from("comments").delete().eq("id", id);
  if (error) throw error;
}
