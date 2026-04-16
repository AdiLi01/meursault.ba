import { supabase } from "@/lib/supabase";

export type UserRole = "USER" | "ADMIN";

export interface User {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  avatarUrl: string | null;
}

export interface Session {
  user: User;
  accessToken: string;
  expiresAt: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  fullName: string;
}

/** Blog user profile (public.blog_profiles) — separate from other app profiles */
class AuthService {
  async getSession(): Promise<Session | null> {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();
    if (error) throw new Error(`Failed to get session: ${error.message}`);
    if (!session?.user) return null;

    const profile = await this.getProfile(session.user.id);
    if (!profile) return null;

    return {
      user: {
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name,
        role: profile.role as UserRole,
        avatarUrl: profile.avatar_url,
      },
      accessToken: session.access_token,
      expiresAt: (session.expires_at ?? 0) * 1000,
    };
  }

  private async getProfile(userId: string) {
    const { data, error } = await supabase.from("blog_profiles").select("*").eq("id", userId).single();

    if (error || !data) return null;
    return data as {
      id: string;
      email: string;
      full_name: string | null;
      role: string;
      avatar_url: string | null;
    };
  }

  async login(credentials: LoginCredentials): Promise<Session> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) throw new Error(error.message);
    if (!data.session || !data.user) throw new Error("No session returned");

    const profile = await this.getProfile(data.user.id);
    if (!profile) throw new Error("Blog profil nije pronađen. Kontaktirajte podršku.");

    return {
      user: {
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name,
        role: profile.role as UserRole,
        avatarUrl: profile.avatar_url,
      },
      accessToken: data.session.access_token,
      expiresAt: (data.session.expires_at ?? 0) * 1000,
    };
  }

  async register(credentials: RegisterCredentials): Promise<Session> {
    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
      options: {
        data: { full_name: credentials.fullName },
      },
    });

    if (error) throw new Error(error.message);
    if (!data.user) throw new Error("Registracija nije uspjela");

    const profile = await this.getProfile(data.user.id);
    if (!profile) {
      throw new Error(
        "Profil se kreira. Ako koristite potvrdu emaila, provjerite sanduče i pokušajte ponovo prijaviti se.",
      );
    }

    if (data.session) {
      return {
        user: {
          id: profile.id,
          email: profile.email,
          fullName: profile.full_name,
          role: profile.role as UserRole,
          avatarUrl: profile.avatar_url,
        },
        accessToken: data.session.access_token,
        expiresAt: (data.session.expires_at ?? 0) * 1000,
      };
    }

    throw new Error("Potrebna je potvrda email adrese prije prijave.");
  }

  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(`Odjava nije uspjela: ${error.message}`);
  }
}

export const authService = new AuthService();
