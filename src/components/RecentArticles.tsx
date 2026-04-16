import { Link } from "react-router-dom";
import { format } from "date-fns";
import { bs } from "date-fns/locale";
import { Heart, MessageSquare } from "lucide-react";
import { ArticleListThumbnail } from "@/components/article/ArticleListThumbnail";
import { useRecentArticles } from "@/queries/useArticles";

const RecentArticles = () => {
  const { data: articles, isLoading, error } = useRecentArticles(3);

  return (
    <section id="članci" className="py-20 bg-secondary">
      <div className="container">
        <p className="text-primary font-semibold text-xs tracking-[0.2em] uppercase mb-8">Nedavni članci</p>

        {isLoading && <p className="text-muted-foreground">Učitavanje članaka…</p>}
        {error && <p className="text-destructive text-sm">{(error as Error).message}</p>}

        {articles && articles.length > 0 && (
          <div className="grid md:grid-cols-3 gap-6">
            {articles.map((article) => (
              <Link
                key={article.id}
                to={`/clanci/${article.id}`}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-border/40 bg-card shadow-sm transition-all duration-300 before:absolute before:left-0 before:top-0 before:z-10 before:h-[3px] before:w-full before:origin-left before:scale-x-0 before:bg-gradient-to-r before:from-primary before:to-primary-light before:transition-transform before:duration-300 hover:-translate-y-1 hover:shadow-lg hover:before:scale-x-100"
              >
                <ArticleListThumbnail
                  imageUrl={article.imageUrl}
                  title={article.title}
                  className="aspect-[16/10] border-b border-border/40"
                />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-foreground mb-3">{article.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-6 line-clamp-4">{article.excerpt}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-4">
                    <span className="text-muted-foreground text-xs">
                      {format(new Date(article.createdAt), "d. MMMM yyyy.", { locale: bs })}
                    </span>
                    <div className="flex items-center gap-4 text-muted-foreground text-xs">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5" /> {article.likes}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" /> {article.comments}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default RecentArticles;
