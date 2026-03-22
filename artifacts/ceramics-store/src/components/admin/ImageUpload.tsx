import { useRef, useState, type ReactNode } from "react";
import { Upload, X, Loader2, Link as LinkIcon } from "lucide-react";
import { useAdminFetch } from "@/hooks/use-admin-auth";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function resolveImgSrc(url: string) {
  if (!url) return "";
  return url.startsWith("http") ? url : `${BASE}/${url.replace(/^\//, "")}`;
}

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  required?: boolean;
  placeholder?: string;
  labelAction?: ReactNode;
}

export function ImageUpload({ value, onChange, label = "Image", required, placeholder = "https://... or /products/image.jpg", labelAction }: ImageUploadProps) {
  const authFetch = useAdminFetch();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [mode, setMode] = useState<"url" | "upload">("url");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await authFetch("/admin/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? "Upload failed");
      }
      const { url } = await res.json();
      onChange(url);
      setMode("url");
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed. Try again.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-medium text-muted-foreground">
          {label}{required && " *"}
        </label>
        <div className="flex items-center gap-2 text-xs">
          {labelAction && <span className="flex items-center">{labelAction}</span>}
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`px-2 py-0.5 rounded flex items-center gap-1 transition-colors ${mode === "url" ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground"}`}
          >
            <LinkIcon className="w-3 h-3" /> URL
          </button>
          <button
            type="button"
            onClick={() => { setMode("upload"); setUploadError(""); }}
            className={`px-2 py-0.5 rounded flex items-center gap-1 transition-colors ${mode === "upload" ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Upload className="w-3 h-3" /> Upload
          </button>
        </div>
      </div>

      {mode === "url" ? (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      ) : (
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="w-full border-2 border-dashed border-border rounded-md px-4 py-6 text-sm text-muted-foreground hover:border-primary/50 hover:text-foreground transition-colors flex flex-col items-center gap-2 disabled:opacity-50 bg-background"
          >
            {uploading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                <span>Uploading…</span>
              </>
            ) : (
              <>
                <Upload className="w-6 h-6" />
                <span className="font-medium">Click to select image from device</span>
                <span className="text-xs">JPEG, PNG, WebP or GIF · Max 10 MB</span>
              </>
            )}
          </button>
          {uploadError && (
            <p className="text-destructive text-xs mt-1 flex items-center gap-1">
              <X className="w-3 h-3" /> {uploadError}
            </p>
          )}
        </div>
      )}

      {value && (
        <div className="relative group w-full h-36 rounded-md overflow-hidden bg-muted border border-border">
          <img
            src={resolveImgSrc(value)}
            alt="Preview"
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).style.opacity = "0.2"; }}
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end justify-start p-2 opacity-0 group-hover:opacity-100">
            <span className="text-white text-xs bg-black/60 rounded px-2 py-0.5 truncate max-w-full">{value}</span>
          </div>
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-2 right-2 w-6 h-6 bg-black/60 rounded-full text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-destructive transition-all"
            title="Clear image"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
