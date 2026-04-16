import { supabase } from "@/lib/supabase";

export const BLOG_IMAGES_BUCKET = "blog-images";
export const PROFILE_AVATARS_BUCKET = "profile-avatars";

/** Javni URL iz našeg `profile-avatars` bucketa (ne prikazujemo ga kao „ručni URL“ u UI). */
export function isProfileStoragePublicUrl(url: string | null | undefined): boolean {
  const u = url?.trim();
  if (!u) return false;
  const base = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, "");
  if (!base) return false;
  return u.startsWith(`${base}/storage/v1/object/public/${PROFILE_AVATARS_BUCKET}/`);
}

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

class StorageService {
  /**
   * Upload slike u Supabase Storage (bucket `blog-images`).
   * Vraća javni URL za polje `image_url` članka.
   */
  async uploadArticleImage(file: File): Promise<string> {
    if (file.size > MAX_BYTES) {
      throw new Error("Slika je prevelika (maks. 5 MB).");
    }
    if (!ALLOWED.includes(file.type)) {
      throw new Error("Dozvoljeni formati: JPEG, PNG, WebP, GIF.");
    }

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();
    if (userErr || !user) throw new Error("Morate biti prijavljeni.");

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const safeExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext) ? ext : "jpg";
    const path = `articles/${user.id}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${safeExt}`;

    const { error: upErr } = await supabase.storage.from(BLOG_IMAGES_BUCKET).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

    if (upErr) throw new Error(`Upload: ${upErr.message}`);

    const {
      data: { publicUrl },
    } = supabase.storage.from(BLOG_IMAGES_BUCKET).getPublicUrl(path);

    return publicUrl;
  }

  /**
   * Profilna slika u `profile-avatars` (prefiks `{userId}/…`).
   * Javni URL za `blog_profiles.avatar_url`.
   */
  async uploadProfileAvatar(file: File): Promise<string> {
    if (file.size > MAX_AVATAR_BYTES) {
      throw new Error("Slika je prevelika (maks. 2 MB).");
    }
    if (!ALLOWED.includes(file.type)) {
      throw new Error("Dozvoljeni formati: JPEG, PNG, WebP, GIF.");
    }

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();
    if (userErr || !user) throw new Error("Morate biti prijavljeni.");

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const safeExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext) ? ext : "jpg";
    const path = `${user.id}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${safeExt}`;

    const { error: upErr } = await supabase.storage.from(PROFILE_AVATARS_BUCKET).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

    if (upErr) throw new Error(`Upload: ${upErr.message}`);

    const {
      data: { publicUrl },
    } = supabase.storage.from(PROFILE_AVATARS_BUCKET).getPublicUrl(path);

    return publicUrl;
  }
}

export const storageService = new StorageService();
