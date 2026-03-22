import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { useAdminAuth, useAdminFetch } from "@/hooks/use-admin-auth";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2, X, GripVertical, Eye, EyeOff } from "lucide-react";
import { ImageUpload } from "@/components/admin/ImageUpload";

type Slide = {
  id: number;
  imageUrl: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  buttonLink: string;
  sortOrder: number;
  active: boolean;
};

const EMPTY: Omit<Slide, "id"> = {
  imageUrl: "", title: "", subtitle: "",
  buttonLabel: "Shop Collection", buttonLink: "/shop",
  sortOrder: 0, active: true,
};

const inputClass = "w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30";
const labelClass = "block text-xs font-medium text-muted-foreground mb-1";

const BASE_IMG = import.meta.env.BASE_URL.replace(/\/$/, "");

function imgSrc(url: string) {
  if (!url) return "";
  return url.startsWith("http") ? url : `${BASE_IMG}/${url.replace(/^\//, "")}`;
}

export default function AdminSlides() {
  const { token } = useAdminAuth();
  const authFetch = useAdminFetch();
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<typeof EMPTY>({ ...EMPTY });
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = () => {
    if (!token) return;
    authFetch("/admin/slides")
      .then((r) => r.json())
      .then((d) => { setSlides(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, [token]);

  const openAdd = () => {
    setForm({ ...EMPTY, sortOrder: slides.length });
    setEditId(null); setError(""); setModal("add");
  };

  const openEdit = (s: Slide) => {
    setForm({ imageUrl: s.imageUrl, title: s.title, subtitle: s.subtitle, buttonLabel: s.buttonLabel, buttonLink: s.buttonLink, sortOrder: s.sortOrder, active: s.active });
    setEditId(s.id); setError(""); setModal("edit");
  };

  const save = async () => {
    if (!form.imageUrl) { setError("An image is required."); return; }
    setSaving(true);
    try {
      const res = await authFetch(modal === "edit" ? `/admin/slides/${editId}` : "/admin/slides", {
        method: modal === "edit" ? "PUT" : "POST",
        body: JSON.stringify({ ...form, sortOrder: Number(form.sortOrder) }),
      });
      if (res.ok) { setModal(null); load(); }
      else { const d = await res.json(); setError(d.error ?? "Failed to save."); }
    } catch { setError("Failed to save."); }
    setSaving(false);
  };

  const del = async (id: number) => {
    if (!confirm("Delete this slide?")) return;
    setDeleting(id);
    await authFetch(`/admin/slides/${id}`, { method: "DELETE" }).catch(() => {});
    setDeleting(null);
    load();
  };

  const toggleActive = async (s: Slide) => {
    await authFetch(`/admin/slides/${s.id}`, {
      method: "PUT",
      body: JSON.stringify({ ...s, active: !s.active }),
    }).catch(() => {});
    load();
  };

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl">Hero Slides</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{slides.length} slide{slides.length !== 1 ? "s" : ""} — displayed on the homepage hero carousel</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" /> Add Slide
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : slides.length === 0 ? (
        <div className="bg-card rounded-xl border border-border border-dashed p-16 text-center">
          <p className="text-muted-foreground mb-4">No slides yet. Add your first hero slide!</p>
          <Button onClick={openAdd} variant="outline">Add Slide</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {slides.map((slide) => (
            <div key={slide.id} className={`bg-card rounded-xl border p-4 flex gap-4 items-center transition-opacity ${slide.active ? "border-border opacity-100" : "border-border/40 opacity-60"}`}>
              <GripVertical className="w-4 h-4 text-muted-foreground/40 shrink-0" />
              <div className="w-24 h-16 rounded-md overflow-hidden bg-muted shrink-0">
                {slide.imageUrl ? (
                  <img src={imgSrc(slide.imageUrl)} alt={slide.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">No image</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{slide.title || <span className="text-muted-foreground italic">No title</span>}</p>
                <p className="text-xs text-muted-foreground truncate">{slide.subtitle || "No subtitle"}</p>
                <p className="text-xs text-primary mt-0.5 truncate">{slide.buttonLabel} → {slide.buttonLink}</p>
              </div>
              <div className="text-xs text-muted-foreground shrink-0">Order: {slide.sortOrder}</div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => toggleActive(slide)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title={slide.active ? "Deactivate" : "Activate"}>
                  {slide.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button onClick={() => openEdit(slide)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => del(slide.id)} disabled={deleting === slide.id} className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                  {deleting === slide.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
          <div className="bg-card rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-card z-10">
              <h2 className="font-display text-2xl">{modal === "add" ? "Add Slide" : "Edit Slide"}</h2>
              <button onClick={() => setModal(null)}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>
            <div className="p-6 space-y-4">
              <ImageUpload
                label="Slide Image"
                required
                value={form.imageUrl}
                onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
                placeholder="https://... or /products/hero.jpg"
              />
              <div>
                <label className={labelClass}>Headline</label>
                <input type="text" value={form.title} onChange={set("title")} placeholder="Beautifying your homes, one piece at a time." className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Subheading</label>
                <input type="text" value={form.subtitle} onChange={set("subtitle")} placeholder="Handcrafted ceramics for everyday living." className={inputClass} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Button Label</label>
                  <input type="text" value={form.buttonLabel} onChange={set("buttonLabel")} placeholder="Shop Collection" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Button Link</label>
                  <input type="text" value={form.buttonLink} onChange={set("buttonLink")} placeholder="/shop" className={inputClass} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 items-center">
                <div>
                  <label className={labelClass}>Sort Order (lower = first)</label>
                  <input type="number" value={form.sortOrder} onChange={set("sortOrder")} className={inputClass} />
                </div>
                <div className="flex items-center gap-2 pt-5">
                  <input type="checkbox" id="active-toggle" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} className="accent-primary w-4 h-4" />
                  <label htmlFor="active-toggle" className="text-sm font-medium">Active (visible on site)</label>
                </div>
              </div>
              {error && <p className="text-destructive text-sm">{error}</p>}
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3">
              <Button variant="outline" onClick={() => setModal(null)}>Cancel</Button>
              <Button onClick={save} disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {saving ? "Saving..." : modal === "add" ? "Add Slide" : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
