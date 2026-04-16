import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface ArticleListThumbnailProps {
  imageUrl: string | null;
  title: string;
  className?: string;
}

/** Thumbnail za liste članaka; placeholder ako nema slike */
export function ArticleListThumbnail({ imageUrl, title, className }: ArticleListThumbnailProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-lg bg-muted",
        className,
      )}
    >
      {imageUrl ? (
        <img src={imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <div className="flex h-full min-h-[120px] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/15 to-primary/5 text-primary/50">
          <BookOpen className="h-8 w-8" aria-hidden />
          <span className="sr-only">{title}</span>
        </div>
      )}
    </div>
  );
}
