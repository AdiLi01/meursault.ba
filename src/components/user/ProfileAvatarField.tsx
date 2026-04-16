import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserAvatar } from "@/components/user/UserAvatar";
import { storageService } from "@/services/storage.service";

interface ProfileAvatarFieldProps {
  /** Za prikaz slike (upload ili ručni URL) */
  previewUrl: string;
  /** Samo ručni vanjski URL — ne puni se automatski nakon uploada */
  manualUrl: string;
  onManualChange: (url: string) => void;
  onUploaded: (publicUrl: string) => void;
  onRemove: () => void;
  /** Za preview inicijala kad nema slike */
  displayName: string;
  email: string;
}

/** Upload u `profile-avatars` ili ručni URL u `blog_profiles.avatar_url` */
export function ProfileAvatarField({
  previewUrl,
  manualUrl,
  onManualChange,
  onUploaded,
  onRemove,
  displayName,
  email,
}: ProfileAvatarFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await storageService.uploadProfileAvatar(file);
      onUploaded(url);
      toast.success("Profilna slika je otpremljena.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload nije uspio.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <Label>Profilna slika</Label>
      <div className="flex flex-wrap items-center gap-4">
        <UserAvatar
          avatarUrl={previewUrl || null}
          name={displayName}
          email={email}
          sizeClassName="h-20 w-20 text-base"
        />
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={handleFile}
            aria-hidden
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus className="mr-2 h-4 w-4" />
            {uploading ? "Otpremanje…" : "Otpremi sliku"}
          </Button>
          {previewUrl ? (
            <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
              <X className="mr-1 h-4 w-4" />
              Ukloni
            </Button>
          ) : null}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        JPG, PNG, WebP ili GIF, do 2 MB. Za sliku s interneta zalijepite URL ispod (nije potreban ako otpremite
        fajl).
      </p>
      <div className="space-y-1">
        <Label htmlFor="avatarUrlManual" className="text-muted-foreground font-normal">
          URL slike (opciono)
        </Label>
        <Input
          id="avatarUrlManual"
          value={manualUrl}
          onChange={(e) => onManualChange(e.target.value)}
          placeholder="https://primjer.com/slika.jpg"
        />
      </div>
    </div>
  );
}
