import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { useAdminAuth, useAdminFetch } from "@/hooks/use-admin-auth";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2, X, Eye, EyeOff } from "lucide-react";
import { ImageUpload } from "@/components/admin/ImageUpload";

type Experience = {
  id: number; slug: string; title: string; excerpt: string; content: string;
  coverImage: string; location: string; eventDate: string; status: string; publishedAt: string | null;
};

const EMPTY: Omit<Experience, "id" | "publishedAt"> = {
  slug: "", title: "", excerpt: "", content: "", coverImage: "", location: "", eventDate: "", status: "draft",
};

const ic = "w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30";
const lc = "block text-xs font-medium text-muted-foreground mb-1";

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

export default function AdminExperiences() {
  const { token } = useAdminAuth();
  const authFetch = useAdminFetch();
  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<typeof EMPTY>({ ...EMPTY });
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = () => {
    if (!token) return;
    authFetch("/admin/experiences").then(r => r.json()).then(d => { setItems(Array.isArray(d) ? d : []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, [token]);

  const openAdd = () => { setForm({ ...EMPTY }); setEditId(null); setError(""); setModal("add"); };
  const openEdit = (x: Experience) => {
    setForm({ slug: x.slug, title: x.title, excerpt: x.excerpt, content: x.content, coverImage: x.coverImage, location: x.location, eventDate: x.eventDate, status: x.status });
    setEditId(x.id); setError(""); setModal("edit");
  };

  const save = async () => {
    if (!form.title || !form.slug) { setError("Title and slug are required."); return; }
    setSaving(true);
    try {
      const res = await authFetch(modal === "edit" ? `/admin/experiences/${editId}` : "/admin/experiences", {
        method: modal === "edit" ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      if (res.ok) { setModal(null); load(); }
      else { const d = await res.json(); setError(d.error ?? "Failed to save."); }
    } catch { setError("Failed to save."); }
    setSaving(false);
  };

  const del = async (id: number) => {
    if (!confirm("Delete this experience?")) return;
    setDeleting(id);
    await authFetch(`/admin/experiences/${id}`, { method: "DELETE" }).catch(() => {});
    setDeleting(null); load();
  };

  const toggleStatus = async (x: Experience) => {
    const newStatus = x.status === "published" ? "draft" : "published";
    await authFetch(`/admin/experiences/${x.id}`, { method: "PUT", body: JSON.stringify({ ...x, status: newStatus }) }).catch(() => {});
    load();
  };

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const autoSlug = () => {
    if (!form.slug && form.title) setForm(f => ({ ...f, slug: slugify(f.title) }));
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl">Experiences</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{items.filter(x => x.status === "published").length} published · {items.filter(x => x.status !== "published").length} drafts</p>
        </div>
        <Button onClick={openAdd} className="gap-2"><Plus className="w-4 h-4" /> New Experience</Button>
      </div>

      {loading ? <div className="flex items-center justify-center h-40"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        : items.length === 0 ? (
          <div className="bg-card rounded-xl border border-border border-dashed p-16 text-center">
            <p className="text-muted-foreground mb-4">No experiences yet. Create your first one!</p>
            <Button onClick={openAdd} variant="outline">New Experience</Button>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map(exp => (
              <div key={exp.id} className={`bg-card rounded-xl border p-4 flex gap-4 items-center ${exp.status === "published" ? "border-border" : "border-border/40 opacity-70"}`}>
                <div className="w-20 h-14 rounded-md overflow-hidden bg-muted shrink-0">
                  {exp.coverImage ? (
                    <img src={exp.coverImage.startsWith("http") ? exp.coverImage : `${import.meta.env.BASE_URL}${exp.coverImage.replace(/^\//, "")}`} alt={exp.title} className="w-full h-full object-cover" />
                  ) : <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">No image</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-medium text-sm truncate">{exp.title}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${exp.status === "published" ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>{exp.status}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{exp.eventDate && `📅 ${exp.eventDate}`}{exp.location && ` · 📍 ${exp.location}`}</p>
                  <p className="text-xs text-primary/60 mt-0.5">/experiences/{exp.slug}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => toggleStatus(exp)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title={exp.status === "published" ? "Unpublish" : "Publish"}>
                    {exp.status === "published" ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button onClick={() => openEdit(exp)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => del(exp.id)} disabled={deleting === exp.id} className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                    {deleting === exp.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
          <div className="bg-card rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-card z-10">
              <h2 className="font-display text-2xl">{modal === "add" ? "New Experience" : "Edit Experience"}</h2>
              <button onClick={() => setModal(null)}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className={lc}>Title *</label>
                <input type="text" value={form.title} onChange={set("title")} onBlur={autoSlug} placeholder="Wheel-Throwing Workshop" className={ic} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={lc}>Slug *</label>
                  <input type="text" value={form.slug} onChange={set("slug")} placeholder="wheel-throwing-workshop" className={ic} />
                </div>
                <div>
                  <label className={lc}>Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className={ic}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={lc}>Event Date</label>
                  <input type="text" value={form.eventDate} onChange={set("eventDate")} placeholder="15 April 2025" className={ic} />
                </div>
                <div>
                  <label className={lc}>Location</label>
                  <input type="text" value={form.location} onChange={set("location")} placeholder="Mumbai, Maharashtra" className={ic} />
                </div>
              </div>
              <ImageUpload label="Cover Image" value={form.coverImage} onChange={url => setForm(f => ({ ...f, coverImage: url }))} placeholder="/uploads/experience-cover.jpg" />
              <div>
                <label className={lc}>Excerpt</label>
                <textarea rows={2} value={form.excerpt} onChange={set("excerpt")} placeholder="A short description of this experience..." className={`${ic} resize-none`} />
              </div>
              <div>
                <label className={lc}>Content <span className="text-muted-foreground/50">(separate paragraphs with a blank line)</span></label>
                <textarea rows={12} value={form.content} onChange={set("content")} placeholder={"Describe the experience in detail...\n\nUse a blank line between paragraphs."} className={`${ic} resize-y font-mono text-xs leading-relaxed`} />
              </div>
              {error && <p className="text-destructive text-sm">{error}</p>}
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3">
              <Button variant="outline" onClick={() => setModal(null)}>Cancel</Button>
              <Button onClick={save} disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {saving ? "Saving..." : modal === "add" ? "Create" : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
