import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { storageService } from "@/services/storage.service";

interface ArticleImageFieldProps {
  value: string;
  onChange: (url: string) => void;
}

/** Upload u Supabase Storage (`blog-images`) ili ručni URL */
export function ArticleImageField({ value, onChange }: ArticleImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await storageService.uploadArticleImage(file);
      onChange(url);
      toast.success("Slika je otpremljena.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload nije uspio.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <Label>Naslovna slika</Label>
      <div className="flex flex-wrap gap-2 items-center">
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
        {value ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            <X className="mr-1 h-4 w-4" />
            Ukloni sliku
          </Button>
        ) : null}
      </div>
      {value ? (
        <div className="rounded-lg border overflow-hidden max-w-sm bg-muted/30">
          <img src={value} alt="" className="w-full max-h-48 object-cover" />
        </div>
      ) : null}
      <p className="text-xs text-muted-foreground">
        Slike idu u <strong>Supabase Storage</strong> (bucket <code className="text-xs">blog-images</code>). Možete i
        zalijepiti spoljni URL ispod.
      </p>
      <div className="space-y-1">
        <Label htmlFor="imageUrl" className="text-muted-foreground font-normal">
          URL slike (opciono, ručno)
        </Label>
        <Input
          id="imageUrl"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://..."
        />
      </div>
    </div>
  );
}
