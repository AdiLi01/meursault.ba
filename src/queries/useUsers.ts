import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usersService, type UpdateProfileInput } from "@/services/users.service";
import { AUTH_QUERY_KEY } from "@/queries/useAuth";

export function useUserProfile(userId: string | null) {
  return useQuery({
    queryKey: ["user", "profile", userId],
    queryFn: () => (userId ? usersService.getProfile(userId) : null),
    enabled: !!userId,
  });
}

export function useUpdateProfile(userId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateProfileInput) => {
      if (!userId) throw new Error("Niste prijavljeni.");
      return usersService.updateProfile(userId, input);
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: ["user", "profile", userId] });
      }
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => usersService.deleteOwnAccount(),
    onSuccess: () => {
      queryClient.clear();
      window.location.href = "/";
    },
  });
}
