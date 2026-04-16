import { supabase } from "@/lib/supabase";
import { slugify } from "@/lib/slug";

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  imageUrl: string | null;
  authorId: string | null;
  authorName: string | null;
  /** URL profilne slike autora (blog_profiles.avatar_url) */
  authorAvatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  likes: number;
  comments: number;
}

export interface ArticleListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  imageUrl: string | null;
  createdAt: string;
  likes: number;
  comments: number;
}

export interface PaginatedArticles {
  data: ArticleListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

type BlogProfileRow = { full_name: string | null; avatar_url: string | null } | null;

type ArticleRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  author_id: string | null;
  created_at: string;
  updated_at: string;
  likes: number | null;
  comments: number | null;
  blog_profiles: BlogProfileRow;
};

class ArticlesService {
  private mapListItem(a: ArticleRow): ArticleListItem {
    return {
      id: a.id,
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt ?? "",
      imageUrl: a.image_url,
      createdAt: a.created_at,
      likes: a.likes ?? 0,
      comments: a.comments ?? 0,
    };
  }

  private mapArticle(row: ArticleRow): Article {
    const authorName = row.blog_profiles?.full_name ?? null;
    const authorAvatarUrl = row.blog_profiles?.avatar_url ?? null;
    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      excerpt: row.excerpt ?? "",
      content: row.content ?? "",
      imageUrl: row.image_url,
      authorId: row.author_id,
      authorName,
      authorAvatarUrl,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      likes: row.likes ?? 0,
      comments: row.comments ?? 0,
    };
  }

  async getRecentArticles(limit: number = 3): Promise<ArticleListItem[]> {
    const { data, error } = await supabase
      .from("blog_articles")
      .select(
        `
        id,
        title,
        slug,
        excerpt,
        image_url,
        created_at,
        likes,
        comments,
        author_id,
        blog_profiles(full_name, avatar_url)
      `,
      )
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw new Error(`Neuspješno učitavanje članaka: ${error.message}`);

    return (data as ArticleRow[] | null)?.map((a) => this.mapListItem(a)) ?? [];
  }

  async getArticles(options?: { page?: number; pageSize?: number }): Promise<PaginatedArticles> {
    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? 10;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await supabase
      .from("blog_articles")
      .select(
        `
        id,
        title,
        slug,
        excerpt,
        image_url,
        created_at,
        likes,
        comments,
        author_id,
        blog_profiles(full_name, avatar_url)
      `,
        { count: "exact" },
      )
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw new Error(`Neuspješno učitavanje članaka: ${error.message}`);

    const rows = (data as ArticleRow[] | null) ?? [];
    const items = rows.map((a) => this.mapListItem(a));
    const total = count ?? 0;

    return {
      data: items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  async getArticleById(id: string): Promise<Article | null> {
    const { data, error } = await supabase
      .from("blog_articles")
      .select(
        `
        id,
        title,
        slug,
        excerpt,
        content,
        image_url,
        author_id,
        created_at,
        updated_at,
        likes,
        comments,
        blog_profiles(full_name, avatar_url)
      `,
      )
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null;
      throw new Error(`Neuspješno učitavanje članka: ${error.message}`);
    }

    return data ? this.mapArticle(data as ArticleRow) : null;
  }

  async getArticleBySlug(slug: string): Promise<Article | null> {
    const { data, error } = await supabase
      .from("blog_articles")
      .select(
        `
        id,
        title,
        slug,
        excerpt,
        content,
        image_url,
        author_id,
        created_at,
        updated_at,
        likes,
        comments,
        blog_profiles(full_name, avatar_url)
      `,
      )
      .eq("slug", slug)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null;
      throw new Error(`Neuspješno učitavanje članka: ${error.message}`);
    }

    return data ? this.mapArticle(data as ArticleRow) : null;
  }

  async createArticle(input: {
    title: string;
    slug?: string;
    excerpt: string;
    content: string;
    imageUrl?: string | null;
    authorId: string;
  }): Promise<Article> {
    const slug = input.slug?.trim() || slugify(input.title);
    const { data, error } = await supabase
      .from("blog_articles")
      .insert({
        title: input.title,
        slug,
        excerpt: input.excerpt,
        content: input.content,
        image_url: input.imageUrl ?? null,
        author_id: input.authorId,
      })
      .select(
        `
        id,
        title,
        slug,
        excerpt,
        content,
        image_url,
        author_id,
        created_at,
        updated_at,
        likes,
        comments,
        blog_profiles(full_name, avatar_url)
      `,
      )
      .single();

    if (error) throw new Error(`Kreiranje članka: ${error.message}`);
    return this.mapArticle(data as ArticleRow);
  }

  async updateArticle(
    id: string,
    input: Partial<{
      title: string;
      slug: string;
      excerpt: string;
      content: string;
      imageUrl: string | null;
    }>,
  ): Promise<Article> {
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.title !== undefined) patch.title = input.title;
    if (input.slug !== undefined) patch.slug = input.slug;
    if (input.excerpt !== undefined) patch.excerpt = input.excerpt;
    if (input.content !== undefined) patch.content = input.content;
    if (input.imageUrl !== undefined) patch.image_url = input.imageUrl;

    const { data, error } = await supabase
      .from("blog_articles")
      .update(patch)
      .eq("id", id)
      .select(
        `
        id,
        title,
        slug,
        excerpt,
        content,
        image_url,
        author_id,
        created_at,
        updated_at,
        likes,
        comments,
        blog_profiles(full_name, avatar_url)
      `,
      )
      .single();

    if (error) throw new Error(`Izmjena članka: ${error.message}`);
    return this.mapArticle(data as ArticleRow);
  }

  async deleteArticle(id: string): Promise<void> {
    const { error } = await supabase.from("blog_articles").delete().eq("id", id);
    if (error) throw new Error(`Brisanje članka: ${error.message}`);
  }
}

export const articlesService = new ArticlesService();
