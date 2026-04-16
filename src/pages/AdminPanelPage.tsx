import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { bs } from "date-fns/locale";
import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useSession } from "@/queries/useAuth";
import { useArticles, useArticle, useCreateArticle, useUpdateArticle, useDeleteArticle } from "@/queries/useArticles";
import { slugify } from "@/lib/slug";
import { ArticleImageField } from "@/components/admin/ArticleImageField";

const emptyForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  imageUrl: "",
};

export default function AdminPanelPage() {
  const { data: session } = useSession();
  const { data: listData, isLoading } = useArticles({ page: 1, pageSize: 200 });
  const createMut = useCreateArticle();
  const updateMut = useUpdateArticle();
  const deleteMut = useDeleteArticle();

  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { data: articleFull } = useArticle(editingId);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (articleFull && editingId && articleFull.id === editingId) {
      setForm({
        title: articleFull.title,
        slug: articleFull.slug,
        excerpt: articleFull.excerpt,
        content: articleFull.content,
        imageUrl: articleFull.imageUrl ?? "",
      });
    }
  }, [articleFull, editingId]);

  const openCreate = () => {
    setForm(emptyForm);
    setCreateOpen(true);
  };

  const handleTitleChange = (title: string, isCreate: boolean) => {
    setForm((f) => ({
      ...f,
      title,
      slug: isCreate || !f.slug ? slugify(title) : f.slug,
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user.id) return;
    try {
      await createMut.mutateAsync({
        title: form.title,
        slug: form.slug || slugify(form.title),
        excerpt: form.excerpt,
        content: form.content,
        imageUrl: form.imageUrl || null,
        authorId: session.user.id,
      });
      toast.success("Članak je kreiran.");
      setCreateOpen(false);
      setForm(emptyForm);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Greška");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    try {
      await updateMut.mutateAsync({
        id: editingId,
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt,
        content: form.content,
        imageUrl: form.imageUrl || null,
      });
      toast.success("Članak je ažuriran.");
      setEditingId(null);
      setForm(emptyForm);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Greška");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMut.mutateAsync(deleteId);
      toast.success("Članak obrisan.");
      setDeleteId(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Greška");
    }
  };

  const busy = createMut.isPending || updateMut.isPending || deleteMut.isPending;
  const editDialogOpen = !!editingId && !!articleFull;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Button variant="ghost" asChild className="mb-2 -ml-2">
              <Link to="/clanci">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Nazad na članke
              </Link>
            </Button>
            <h1 className="font-display text-3xl font-semibold">Admin panel — članci</h1>
            <p className="text-muted-foreground text-sm mt-1">CRUD za sve članke na blogu.</p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Novi članak
          </Button>
        </div>

        {isLoading && <p className="text-muted-foreground">Učitavanje…</p>}

        {listData && (
          <div className="rounded-md border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[72px]">Slika</TableHead>
                  <TableHead>Naslov</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Datum</TableHead>
                  <TableHead className="text-right">Akcije</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {listData.data.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="w-[72px] py-2">
                      <div className="h-14 w-14 overflow-hidden rounded-md border border-border bg-muted">
                        {row.imageUrl ? (
                          <img src={row.imageUrl} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                            —
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium max-w-[240px] truncate">{row.title}</TableCell>
                    <TableCell className="text-muted-foreground text-sm max-w-[160px] truncate">{row.slug}</TableCell>
                    <TableCell className="text-sm whitespace-nowrap">
                      {format(new Date(row.createdAt), "d. MMM yyyy.", { locale: bs })}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="Uredi"
                        onClick={() => setEditingId(row.id)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="icon" aria-label="Obriši" onClick={() => setDeleteId(row.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </main>
      <Footer />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleCreate}>
            <DialogHeader>
              <DialogTitle>Novi članak</DialogTitle>
            </DialogHeader>
            <ArticleFormFields form={form} onChange={setForm} onTitleChange={(t) => handleTitleChange(t, true)} />
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Otkaži
              </Button>
              <Button type="submit" disabled={busy}>
                {createMut.isPending ? "Spremanje…" : "Kreiraj"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editDialogOpen}
        onOpenChange={(v) => {
          if (!v) {
            setEditingId(null);
            setForm(emptyForm);
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleUpdate}>
            <DialogHeader>
              <DialogTitle>Uredi članak</DialogTitle>
            </DialogHeader>
            <ArticleFormFields form={form} onChange={setForm} onTitleChange={(t) => handleTitleChange(t, false)} />
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setEditingId(null)}>
                Otkaži
              </Button>
              <Button type="submit" disabled={busy}>
                {updateMut.isPending ? "Spremanje…" : "Sačuvaj"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Obrisati članak?</AlertDialogTitle>
            <AlertDialogDescription>Ova radnja se ne može poništiti.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Otkaži</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Obriši
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ArticleFormFields({
  form,
  onChange,
  onTitleChange,
}: {
  form: typeof emptyForm;
  onChange: (f: typeof emptyForm) => void;
  onTitleChange: (t: string) => void;
}) {
  return (
    <div className="grid gap-6 py-4">
      {/* Slika lijevo, naslov i polja desno (na širim ekranima) */}
      <div className="grid gap-6 md:grid-cols-[minmax(0,240px)_1fr] md:items-start">
        <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
          <ArticleImageField value={form.imageUrl} onChange={(url) => onChange({ ...form, imageUrl: url })} />
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Naslov</Label>
            <Input id="title" value={form.title} onChange={(e) => onTitleChange(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Slug (URL)</Label>
            <Input
              id="slug"
              value={form.slug}
              onChange={(e) => onChange({ ...form, slug: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="excerpt">Uvod / izvadak</Label>
            <Textarea
              id="excerpt"
              value={form.excerpt}
              onChange={(e) => onChange({ ...form, excerpt: e.target.value })}
              rows={4}
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Sadržaj (Markdown)</Label>
        <p className="text-xs text-muted-foreground">
          Koristi Markdown: naslovi <code>#</code>, <strong>**bold**</strong>, liste, linkovi{" "}
          <code>[tekst](url)</code>. HTML nije potreban.
        </p>
        <Textarea
          id="content"
          value={form.content}
          onChange={(e) => onChange({ ...form, content: e.target.value })}
          rows={14}
          className="font-mono text-sm"
          placeholder={"# Naslov\n\nUvod paragrafa.\n\n- stavka\n- stavka"}
        />
      </div>
    </div>
  );
}
