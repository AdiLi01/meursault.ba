import { supabase } from "@/lib/supabase";

class LikesService {
  /** Da li je trenutni korisnik lajkovao članak */
  async getUserLiked(articleId: string, userId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from("blog_article_likes")
      .select("article_id")
      .eq("article_id", articleId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw new Error(`Lajkovi: ${error.message}`);
    return !!data;
  }

  /** Uključi ili isključi lajk; vraća novo stanje */
  async toggleLike(articleId: string): Promise<{ liked: boolean }> {
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();
    if (userErr || !user) throw new Error("Morate biti prijavljeni.");

    const { data: existing } = await supabase
      .from("blog_article_likes")
      .select("article_id")
      .eq("article_id", articleId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from("blog_article_likes")
        .delete()
        .eq("article_id", articleId)
        .eq("user_id", user.id);
      if (error) throw new Error(`Uklanjanje lajka: ${error.message}`);
      return { liked: false };
    }

    const { error } = await supabase.from("blog_article_likes").insert({
      article_id: articleId,
      user_id: user.id,
    });
    if (error) throw new Error(`Lajk: ${error.message}`);
    return { liked: true };
  }
}

export const likesService = new LikesService();
