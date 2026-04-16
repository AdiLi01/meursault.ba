import { supabase } from "@/lib/supabase";

export interface ArticleComment {
  id: string;
  articleId: string;
  userId: string;
  authorName: string | null;
  authorAvatarUrl: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

class CommentsService {
  async listByArticle(articleId: string): Promise<ArticleComment[]> {
    const { data: rows, error } = await supabase
      .from("blog_article_comments")
      .select("id, article_id, user_id, content, created_at, updated_at")
      .eq("article_id", articleId)
      .order("created_at", { ascending: true });

    if (error) throw new Error(`Komentari: ${error.message}`);
    if (!rows?.length) return [];

    const userIds = [...new Set(rows.map((r) => r.user_id))];
    const { data: profiles } = await supabase
      .from("blog_profiles")
      .select("id, full_name, avatar_url")
      .in("id", userIds);

    type P = { id: string; full_name: string | null; avatar_url: string | null };
    const profileById = new Map((profiles as P[] | null)?.map((p) => [p.id, p]) ?? []);

    return rows.map((r) => {
      const p = profileById.get(r.user_id);
      return {
        id: r.id,
        articleId: r.article_id,
        userId: r.user_id,
        authorName: p?.full_name ?? null,
        authorAvatarUrl: p?.avatar_url ?? null,
        content: r.content,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      };
    });
  }

  async create(articleId: string, content: string): Promise<ArticleComment> {
    const trimmed = content.trim();
    if (!trimmed) throw new Error("Komentar ne može biti prazan.");

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();
    if (userErr || !user) throw new Error("Morate biti prijavljeni.");

    const { data, error } = await supabase
      .from("blog_article_comments")
      .insert({ article_id: articleId, user_id: user.id, content: trimmed })
      .select("id, article_id, user_id, content, created_at, updated_at")
      .single();

    if (error) throw new Error(`Slanje komentara: ${error.message}`);

    const { data: prof } = await supabase
      .from("blog_profiles")
      .select("full_name, avatar_url")
      .eq("id", user.id)
      .single();

    return {
      id: data.id,
      articleId: data.article_id,
      userId: data.user_id,
      authorName: prof?.full_name ?? null,
      authorAvatarUrl: prof?.avatar_url ?? null,
      content: data.content,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async update(commentId: string, content: string): Promise<ArticleComment> {
    const trimmed = content.trim();
    if (!trimmed) throw new Error("Komentar ne može biti prazan.");

    const { data, error } = await supabase
      .from("blog_article_comments")
      .update({ content: trimmed, updated_at: new Date().toISOString() })
      .eq("id", commentId)
      .select("id, article_id, user_id, content, created_at, updated_at")
      .single();

    if (error) throw new Error(`Izmjena komentara: ${error.message}`);

    const { data: prof } = await supabase
      .from("blog_profiles")
      .select("full_name, avatar_url")
      .eq("id", data.user_id)
      .single();

    return {
      id: data.id,
      articleId: data.article_id,
      userId: data.user_id,
      authorName: prof?.full_name ?? null,
      authorAvatarUrl: prof?.avatar_url ?? null,
      content: data.content,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async delete(commentId: string): Promise<void> {
    const { error } = await supabase.from("blog_article_comments").delete().eq("id", commentId);
    if (error) throw new Error(`Brisanje komentara: ${error.message}`);
  }
}

export const commentsService = new CommentsService();
