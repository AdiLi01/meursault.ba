import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ArticleBodyProps {
  content: string;
}

/**
 * Prikaz sadržaja: Markdown (podrazumijevano). Stari članci sa HTML-om (počinju sa `<`) i dalje se renderuju kao HTML.
 */
export function ArticleBody({ content }: ArticleBodyProps) {
  const trimmed = content.trim();
  const looksLikeHtml = /^</.test(trimmed);

  if (looksLikeHtml) {
    return (
      <div
        className="prose prose-neutral dark:prose-invert max-w-none font-body article-legacy-html"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  return (
    <div className="prose prose-neutral dark:prose-invert max-w-none font-body article-markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
