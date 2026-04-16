import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { commentsService } from "@/services/comments.service";
import { ARTICLE_QUERY_KEY, ARTICLES_QUERY_KEY } from "@/queries/useArticles";

export const COMMENTS_QUERY_KEY = ["comments"] as const;

export function useArticleComments(articleId: string | null) {
  return useQuery({
    queryKey: [...COMMENTS_QUERY_KEY, articleId],
    queryFn: () => (articleId ? commentsService.listByArticle(articleId) : []),
    enabled: !!articleId,
  });
}

export function useCreateComment(articleId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content: string) => {
      if (!articleId) throw new Error("Članak nije odabran.");
      return commentsService.create(articleId, content);
    },
    onSuccess: () => {
      if (articleId) {
        queryClient.invalidateQueries({ queryKey: [...COMMENTS_QUERY_KEY, articleId] });
        queryClient.invalidateQueries({ queryKey: [...ARTICLE_QUERY_KEY, articleId] });
        queryClient.invalidateQueries({ queryKey: ARTICLES_QUERY_KEY });
      }
    },
  });
}

export function useUpdateComment(articleId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, content }: { commentId: string; content: string }) =>
      commentsService.update(commentId, content),
    onSuccess: () => {
      if (articleId) {
        queryClient.invalidateQueries({ queryKey: [...COMMENTS_QUERY_KEY, articleId] });
      }
    },
  });
}

export function useDeleteComment(articleId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => commentsService.delete(commentId),
    onSuccess: () => {
      if (articleId) {
        queryClient.invalidateQueries({ queryKey: [...COMMENTS_QUERY_KEY, articleId] });
        queryClient.invalidateQueries({ queryKey: [...ARTICLE_QUERY_KEY, articleId] });
        queryClient.invalidateQueries({ queryKey: ARTICLES_QUERY_KEY });
      }
    },
  });
}
