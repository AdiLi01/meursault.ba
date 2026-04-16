import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import { bs } from "date-fns/locale";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArticleBody } from "@/components/article/ArticleBody";
import { ArticleEngagement } from "@/components/article/ArticleEngagement";
import { UserAvatar } from "@/components/user/UserAvatar";
import { useArticle } from "@/queries/useArticles";

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { data: article, isLoading, error } = useArticle(id ?? null);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-10 max-w-3xl">
        <Button variant="ghost" asChild className="mb-8 -ml-2">
          <Link to="/clanci">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Nazad na članke
          </Link>
        </Button>

        {isLoading && <p className="text-muted-foreground">Učitavanje…</p>}
        {error && <p className="text-destructive">{(error as Error).message}</p>}
        {!isLoading && !article && <p className="text-muted-foreground">Članak nije pronađen.</p>}

        {article && (
          <article>
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-foreground mb-4 leading-tight">
              {article.title}
            </h1>
            {article.imageUrl ? (
              <figure className="mb-8 overflow-hidden rounded-xl border border-border/60 bg-muted/30 shadow-sm">
                <img
                  src={article.imageUrl}
                  alt=""
                  className="aspect-[21/9] w-full max-h-[min(420px,55vh)] object-cover md:aspect-[2.4/1]"
                />
              </figure>
            ) : null}
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-8">
              <time dateTime={article.createdAt}>
                {format(new Date(article.createdAt), "d. MMMM yyyy.", { locale: bs })}
              </time>
              {(article.authorName || article.authorAvatarUrl) && (
                <span className="inline-flex items-center gap-2 text-foreground">
                  <UserAvatar
                    avatarUrl={article.authorAvatarUrl}
                    name={article.authorName}
                    sizeClassName="h-7 w-7"
                  />
                  <span>{article.authorName || "Autor"}</span>
                </span>
              )}
            </div>
            {article.excerpt && (
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed border-l-4 border-primary pl-4">
                {article.excerpt}
              </p>
            )}
            <ArticleBody content={article.content} />

            <ArticleEngagement
              articleId={article.id}
              likesCount={article.likes}
              commentsCount={article.comments}
            />
          </article>
        )}
      </main>
      <Footer />
    </div>
  );
}
