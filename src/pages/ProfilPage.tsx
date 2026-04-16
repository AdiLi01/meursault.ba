import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { ProfileAvatarField } from "@/components/user/ProfileAvatarField";
import { useSession } from "@/queries/useAuth";
import { useUserProfile, useUpdateProfile, useDeleteAccount } from "@/queries/useUsers";
import { isProfileStoragePublicUrl } from "@/services/storage.service";

export default function ProfilPage() {
  const { data: session } = useSession();
  const userId = session?.user.id ?? null;
  const { data: profile, isLoading } = useUserProfile(userId);
  const updateProfile = useUpdateProfile(userId);
  const deleteAccount = useDeleteAccount();

  const [fullName, setFullName] = useState("");
  /** URL nakon uploada u Storage (ne prikazuje se u polju za ručni URL) */
  const [uploadedAvatarUrl, setUploadedAvatarUrl] = useState<string | null>(null);
  /** Ručni vanjski URL (korisnik zalijepi bilo koji link) */
  const [manualAvatarUrl, setManualAvatarUrl] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName ?? "");
      const u = profile.avatarUrl ?? "";
      if (u && isProfileStoragePublicUrl(u)) {
        setUploadedAvatarUrl(u);
        setManualAvatarUrl("");
      } else {
        setUploadedAvatarUrl(null);
        setManualAvatarUrl(u);
      }
    }
  }, [profile]);

  const previewAvatarUrl = manualAvatarUrl.trim() || uploadedAvatarUrl || "";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    try {
      await updateProfile.mutateAsync({
        fullName: fullName.trim() || null,
        avatarUrl: manualAvatarUrl.trim() || uploadedAvatarUrl || null,
      });
      toast.success("Profil je ažuriran.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Greška pri spremanju.");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteAccount.mutateAsync();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Brisanje nije uspjelo.");
    }
  };

  const saving = updateProfile.isPending;
  const deleting = deleteAccount.isPending;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-10 max-w-lg">
        <Button variant="ghost" asChild className="mb-8 -ml-2">
          <Link to="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Naslovna
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">Moj profil</CardTitle>
            <CardDescription>Uredite ime, profilnu sliku (upload ili URL) i ostalo. Email se ne može mijenjati.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && <p className="text-sm text-muted-foreground">Učitavanje…</p>}
            {profile && (
              <form onSubmit={handleSave} className="space-y-6">
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={profile.email} disabled className="bg-muted" />
                </div>
                <ProfileAvatarField
                  previewUrl={previewAvatarUrl}
                  manualUrl={manualAvatarUrl}
                  onManualChange={setManualAvatarUrl}
                  onUploaded={(url) => {
                    setUploadedAvatarUrl(url);
                    setManualAvatarUrl("");
                  }}
                  onRemove={() => {
                    setUploadedAvatarUrl(null);
                    setManualAvatarUrl("");
                  }}
                  displayName={fullName}
                  email={profile.email}
                />
                <div className="space-y-2">
                  <Label htmlFor="fullName">Ime i prezime</Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Vaše ime"
                  />
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? "Spremanje…" : "Sačuvaj izmjene"}
                </Button>
              </form>
            )}

            {profile && (
              <div className="mt-10 pt-6 border-t border-border">
                <p className="text-sm text-muted-foreground mb-3">Trajno obrišite račun i sve povezane podatke.</p>
                <Button type="button" variant="destructive" onClick={() => setDeleteOpen(true)}>
                  Obriši račun
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Obrisati račun?</AlertDialogTitle>
            <AlertDialogDescription>
              Ova radnja je trajna. Svi vaši komentari i lajkovi bit će uklonjeni.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Otkaži</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground"
            >
              {deleting ? "Brisanje…" : "Obriši zauvijek"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
