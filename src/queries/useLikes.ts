import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { likesService } from "@/services/likes.service";
import { ARTICLE_QUERY_KEY, ARTICLES_QUERY_KEY } from "@/queries/useArticles";

export const LIKE_QUERY_KEY = ["like"] as const;

export function useUserLiked(articleId: string | null, userId: string | null) {
  return useQuery({
    queryKey: [...LIKE_QUERY_KEY, articleId, userId],
    queryFn: () => {
      if (!articleId || !userId) return false;
      return likesService.getUserLiked(articleId, userId);
    },
    enabled: !!articleId && !!userId,
  });
}

export function useToggleLike(articleId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => {
      if (!articleId) throw new Error("Članak nije odabran.");
      return likesService.toggleLike(articleId);
    },
    onSuccess: () => {
      if (articleId) {
        queryClient.invalidateQueries({ queryKey: [...ARTICLE_QUERY_KEY, articleId] });
        queryClient.invalidateQueries({ queryKey: ARTICLES_QUERY_KEY });
        queryClient.invalidateQueries({ queryKey: LIKE_QUERY_KEY });
      }
    },
  });
}
