import { Link } from "react-router-dom";
import { format } from "date-fns";
import { bs } from "date-fns/locale";
import { Heart, MessageSquare } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ArticleListThumbnail } from "@/components/article/ArticleListThumbnail";
import { useArticles } from "@/queries/useArticles";

export default function ClanciPage() {
  const { data, isLoading, error } = useArticles({ page: 1, pageSize: 50 });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-16">
        <h1 className="font-display text-4xl font-semibold text-foreground mb-10">Članci</h1>

        {isLoading && <p className="text-muted-foreground">Učitavanje…</p>}
        {error && <p className="text-destructive">{(error as Error).message}</p>}

        {data && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.data.map((article) => (
              <Link
                key={article.id}
                to={`/clanci/${article.id}`}
                className="group relative flex flex-col overflow-hidden rounded-xl bg-card shadow-sm transition-all duration-300 border border-border/50 hover:shadow-lg hover:-translate-y-1"
              >
                <ArticleListThumbnail
                  imageUrl={article.imageUrl}
                  title={article.title}
                  className="aspect-[16/10] shrink-0 border-b border-border/40"
                />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-foreground mb-3 group-hover:text-primary transition-colors">
                      {article.title}
                    </h2>
                    <p className="text-muted-foreground text-sm leading-relaxed line-clamp-4">{article.excerpt}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-muted-foreground text-xs">
                    <span>
                      {format(new Date(article.createdAt), "d. MMMM yyyy.", { locale: bs })}
                    </span>
                    <div className="flex items-center gap-4">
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
      </main>
      <Footer />
    </div>
  );
}
