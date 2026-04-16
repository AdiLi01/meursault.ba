import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { articlesService } from "@/services/articles.service";

export const ARTICLES_QUERY_KEY = ["articles"] as const;
export const ARTICLE_QUERY_KEY = ["article"] as const;

export function useRecentArticles(limit: number = 3) {
  return useQuery({
    queryKey: [...ARTICLES_QUERY_KEY, "recent", limit],
    queryFn: () => articlesService.getRecentArticles(limit),
  });
}

export function useArticles(options?: { page?: number; pageSize?: number }) {
  return useQuery({
    queryKey: [...ARTICLES_QUERY_KEY, "list", options?.page, options?.pageSize],
    queryFn: () => articlesService.getArticles(options),
  });
}

export function useArticle(id: string | null) {
  return useQuery({
    queryKey: [...ARTICLE_QUERY_KEY, id],
    queryFn: () => (id ? articlesService.getArticleById(id) : null),
    enabled: !!id,
  });
}

export function useArticleBySlug(slug: string | null) {
  return useQuery({
    queryKey: [...ARTICLE_QUERY_KEY, "slug", slug],
    queryFn: () => (slug ? articlesService.getArticleBySlug(slug) : null),
    enabled: !!slug,
  });
}

export function useCreateArticle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: articlesService.createArticle.bind(articlesService),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ARTICLES_QUERY_KEY });
    },
  });
}

export type UpdateArticlePayload = {
  id: string;
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  imageUrl?: string | null;
};

export function useUpdateArticle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...input }: UpdateArticlePayload) => articlesService.updateArticle(id, input),
    onSuccess: (article) => {
      queryClient.invalidateQueries({ queryKey: ARTICLES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...ARTICLE_QUERY_KEY, article.id] });
    },
  });
}

export function useDeleteArticle() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => articlesService.deleteArticle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ARTICLES_QUERY_KEY });
    },
  });
}
