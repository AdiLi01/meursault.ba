import { useState } from "react";
import { format } from "date-fns";
import { bs } from "date-fns/locale";
import { Heart, MessageSquare, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/queries/useAuth";
import { useUserLiked, useToggleLike } from "@/queries/useLikes";
import {
  useArticleComments,
  useCreateComment,
  useUpdateComment,
  useDeleteComment,
} from "@/queries/useComments";
import { UserAvatar } from "@/components/user/UserAvatar";
import type { ArticleComment } from "@/services/comments.service";

interface ArticleEngagementProps {
  articleId: string;
  /** Trenutni brojevi sa članka (ažuriraju se nakon invalidacije) */
  likesCount: number;
  commentsCount: number;
}

export function ArticleEngagement({ articleId, likesCount, commentsCount }: ArticleEngagementProps) {
  const { data: session } = useSession();
  const userId = session?.user.id ?? null;

  const { data: liked } = useUserLiked(articleId, userId);
  const toggleLike = useToggleLike(articleId);

  const { data: comments = [], isLoading: commentsLoading } = useArticleComments(articleId);
  const createComment = useCreateComment(articleId);
  const updateComment = useUpdateComment(articleId);
  const deleteComment = useDeleteComment(articleId);

  const [newText, setNewText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const handleLike = async () => {
    try {
      await toggleLike.mutateAsync();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Lajk nije uspio.");
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = newText.trim();
    if (!t) return;
    try {
      await createComment.mutateAsync(t);
      setNewText("");
      toast.success("Komentar objavljen.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Komentar nije poslan.");
    }
  };

  const startEdit = (c: ArticleComment) => {
    setEditingId(c.id);
    setEditText(c.content);
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      await updateComment.mutateAsync({ commentId: editingId, content: editText });
      setEditingId(null);
      toast.success("Komentar ažuriran.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Izmjena nije uspjela.");
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteComment.mutateAsync(id);
      toast.success("Komentar obrisan.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Brisanje nije uspjelo.");
    }
  };

  return (
    <div className="mt-12 space-y-10 border-t border-border pt-10">
      <div className="flex flex-wrap items-center gap-6">
        <Button
          type="button"
          variant={liked ? "default" : "outline"}
          size="sm"
          className="gap-2"
          onClick={handleLike}
          disabled={toggleLike.isPending || !userId}
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
          {likesCount} lajkova
        </Button>
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <MessageSquare className="h-4 w-4" />
          {commentsCount} komentara
        </span>
      </div>

      <section>
        <h2 className="font-display text-xl font-semibold mb-4">Komentari</h2>

        <form onSubmit={handleSubmitComment} className="mb-8">
          {userId && session?.user ? (
            <div className="flex gap-3">
              <UserAvatar
                avatarUrl={session.user.avatarUrl}
                name={session.user.fullName}
                email={session.user.email}
                sizeClassName="h-10 w-10 shrink-0 mt-1"
              />
              <div className="min-w-0 flex-1 space-y-3">
                <Textarea
                  placeholder="Napišite komentar…"
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  rows={3}
                  maxLength={5000}
                />
                <Button type="submit" size="sm" disabled={createComment.isPending || !newText.trim()}>
                  {createComment.isPending ? "Slanje…" : "Pošalji komentar"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <Textarea
                placeholder="Prijavite se da biste komentarisali."
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                rows={3}
                maxLength={5000}
                disabled
              />
              <Button type="submit" size="sm" disabled>
                Pošalji komentar
              </Button>
            </div>
          )}
        </form>

        {commentsLoading && <p className="text-sm text-muted-foreground">Učitavanje komentara…</p>}

        <ul className="space-y-4">
          {comments.map((c) => (
            <li key={c.id} className="rounded-lg border border-border bg-card p-4">
              {editingId === c.id ? (
                <div className="space-y-2 pl-0 md:pl-[52px]">
                  <Textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={4} />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={saveEdit} disabled={updateComment.isPending}>
                      Sačuvaj
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>
                      Otkaži
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3">
                  <UserAvatar
                    avatarUrl={c.authorAvatarUrl}
                    name={c.authorName}
                    sizeClassName="h-10 w-10 shrink-0 mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2 mb-2">
                      <div>
                        <span className="font-medium text-sm">{c.authorName || "Korisnik"}</span>
                        <time className="text-xs text-muted-foreground ml-2">
                          {format(new Date(c.createdAt), "d. MMM yyyy. HH:mm", { locale: bs })}
                          {c.updatedAt !== c.createdAt && " (izmijenjeno)"}
                        </time>
                      </div>
                      {userId === c.userId && (
                        <div className="flex gap-1 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => startEdit(c)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => remove(c.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{c.content}</p>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>

        {!commentsLoading && comments.length === 0 && (
          <p className="text-sm text-muted-foreground">Još nema komentara. Budite prvi.</p>
        )}
      </section>
    </div>
  );
}
