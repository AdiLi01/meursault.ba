import { supabase } from "@/lib/supabase";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string | null;
  role: "USER" | "ADMIN";
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileInput {
  fullName?: string | null;
  avatarUrl?: string | null;
}

class UsersService {
  async getProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase.from("blog_profiles").select("*").eq("id", userId).single();

    if (error || !data) return null;

    return {
      id: data.id,
      email: data.email,
      fullName: data.full_name,
      role: data.role as "USER" | "ADMIN",
      avatarUrl: data.avatar_url,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<UserProfile> {
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.fullName !== undefined) patch.full_name = input.fullName;
    if (input.avatarUrl !== undefined) patch.avatar_url = input.avatarUrl;

    const { data, error } = await supabase
      .from("blog_profiles")
      .update(patch)
      .eq("id", userId)
      .select()
      .single();

    if (error) throw new Error(`Ažuriranje profila: ${error.message}`);

    return {
      id: data.id,
      email: data.email,
      fullName: data.full_name,
      role: data.role as "USER" | "ADMIN",
      avatarUrl: data.avatar_url,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  /** Briše auth korisnika (RPC); cascade na blog_profiles */
  async deleteOwnAccount(): Promise<void> {
    const { error } = await supabase.rpc("delete_own_blog_account");
    if (error) throw new Error(`Brisanje računa: ${error.message}`);
  }
}

export const usersService = new UsersService();
