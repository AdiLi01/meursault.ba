import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { AUTH_QUERY_KEY } from "@/queries/useAuth";

/** Invalidira auth session kad Supabase auth stanje promijeni (npr. prijava/odjava). */
export function AuthStateListener() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
    });

    return () => subscription.unsubscribe();
  }, [queryClient]);

  return null;
}
