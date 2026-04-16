import { Link } from "react-router-dom";
import { format } from "date-fns";
import { bs } from "date-fns/locale";
import { ArrowRight } from "lucide-react";
import { UserAvatar } from "@/components/user/UserAvatar";
import { useArticleBySlug } from "@/queries/useArticles";

const FEATURED_SLUG = "egzistencijalizam-u-modernoj-knjizevnosti";

const FeaturedArticle = () => {
  const { data: article, isLoading } = useArticleBySlug(FEATURED_SLUG);

  if (isLoading) {
    return (
      <section className="py-20 bg-background">
        <div className="container">
          <div className="h-[400px] rounded-xl bg-muted animate-pulse" />
        </div>
      </section>
    );
  }

  if (!article) {
    return null;
  }

  return (
    <section className="py-20 bg-background">
      <div className="container">
        <p className="text-primary font-semibold text-xs tracking-[0.2em] uppercase mb-8">Izdvojeno</p>
        <div className="grid md:grid-cols-2 gap-10 items-center group">
          <div className="overflow-hidden rounded-xl animate-pulse-glow">
            {article.imageUrl ? (
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-[400px] object-cover group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
            ) : (
              <div
                className="w-full h-[400px] bg-cover bg-center group-hover:scale-105 transition-transform duration-700"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, hsl(var(--primary) / 0.4), hsl(var(--primary-light) / 0.3)), url(https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=800&q=80)",
                }}
              />
            )}
          </div>
          <div className="group-hover:-translate-y-1 transition-transform duration-300">
            <h2 className="font-display text-3xl md:text-[36px] font-semibold text-foreground mb-4 leading-tight">
              {article.title}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed mb-6">{article.excerpt}</p>
            <div className="flex flex-wrap items-center gap-3 text-muted-foreground text-sm mb-6">
              <time>{format(new Date(article.createdAt), "d. MMMM yyyy.", { locale: bs })}</time>
              {(article.authorName || article.authorAvatarUrl) && (
                <span className="inline-flex items-center gap-2 text-foreground/90">
                  <UserAvatar
                    avatarUrl={article.authorAvatarUrl}
                    name={article.authorName}
                    sizeClassName="h-7 w-7"
                  />
                  <span className="font-medium">{article.authorName || "Autor"}</span>
                </span>
              )}
            </div>
            <Link
              to={`/clanci/${article.id}`}
              className="inline-flex items-center gap-2 text-primary font-medium hover:gap-3 transition-all duration-300"
            >
              Pročitaj članak <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedArticle;
