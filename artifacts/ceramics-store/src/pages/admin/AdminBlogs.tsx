import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { useAdminAuth, useAdminFetch } from "@/hooks/use-admin-auth";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2, X, Eye, EyeOff } from "lucide-react";
import { ImageUpload } from "@/components/admin/ImageUpload";

type Blog = {
  id: number; slug: string; title: string; excerpt: string; content: string;
  coverImage: string; author: string; status: string; publishedAt: string | null;
};

const EMPTY: Omit<Blog, "id" | "publishedAt"> = {
  slug: "", title: "", excerpt: "", content: "", coverImage: "", author: "Savaro", status: "draft",
};

const ic = "w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30";
const lc = "block text-xs font-medium text-muted-foreground mb-1";

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

export default function AdminBlogs() {
  const { token } = useAdminAuth();
  const authFetch = useAdminFetch();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<typeof EMPTY>({ ...EMPTY });
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = () => {
    if (!token) return;
    authFetch("/admin/blogs").then(r => r.json()).then(d => { setBlogs(Array.isArray(d) ? d : []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, [token]);

  const openAdd = () => { setForm({ ...EMPTY }); setEditId(null); setError(""); setModal("add"); };
  const openEdit = (b: Blog) => {
    setForm({ slug: b.slug, title: b.title, excerpt: b.excerpt, content: b.content, coverImage: b.coverImage, author: b.author, status: b.status });
    setEditId(b.id); setError(""); setModal("edit");
  };

  const save = async () => {
    if (!form.title || !form.slug) { setError("Title and slug are required."); return; }
    setSaving(true);
    try {
      const res = await authFetch(modal === "edit" ? `/admin/blogs/${editId}` : "/admin/blogs", {
        method: modal === "edit" ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      if (res.ok) { setModal(null); load(); }
      else { const d = await res.json(); setError(d.error ?? "Failed to save."); }
    } catch { setError("Failed to save."); }
    setSaving(false);
  };

  const del = async (id: number) => {
    if (!confirm("Delete this post?")) return;
    setDeleting(id);
    await authFetch(`/admin/blogs/${id}`, { method: "DELETE" }).catch(() => {});
    setDeleting(null); load();
  };

  const toggleStatus = async (b: Blog) => {
    const newStatus = b.status === "published" ? "draft" : "published";
    await authFetch(`/admin/blogs/${b.id}`, { method: "PUT", body: JSON.stringify({ ...b, status: newStatus }) }).catch(() => {});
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
          <h1 className="font-display text-3xl">Journal / Blog</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{blogs.filter(b => b.status === "published").length} published · {blogs.filter(b => b.status !== "published").length} drafts</p>
        </div>
        <Button onClick={openAdd} className="gap-2"><Plus className="w-4 h-4" /> New Post</Button>
      </div>

      {loading ? <div className="flex items-center justify-center h-40"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        : blogs.length === 0 ? (
          <div className="bg-card rounded-xl border border-border border-dashed p-16 text-center">
            <p className="text-muted-foreground mb-4">No blog posts yet. Write your first story!</p>
            <Button onClick={openAdd} variant="outline">New Post</Button>
          </div>
        ) : (
          <div className="space-y-3">
            {blogs.map(blog => (
              <div key={blog.id} className={`bg-card rounded-xl border p-4 flex gap-4 items-center ${blog.status === "published" ? "border-border" : "border-border/40 opacity-70"}`}>
                <div className="w-20 h-14 rounded-md overflow-hidden bg-muted shrink-0">
                  {blog.coverImage ? (
                    <img src={blog.coverImage.startsWith("http") ? blog.coverImage : `${import.meta.env.BASE_URL}${blog.coverImage.replace(/^\//, "")}`} alt={blog.title} className="w-full h-full object-cover" />
                  ) : <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">No image</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-medium text-sm truncate">{blog.title}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${blog.status === "published" ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}>{blog.status}</span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{blog.excerpt || "No excerpt"}</p>
                  <p className="text-xs text-primary/60 mt-0.5">/blog/{blog.slug}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => toggleStatus(blog)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title={blog.status === "published" ? "Unpublish" : "Publish"}>
                    {blog.status === "published" ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button onClick={() => openEdit(blog)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => del(blog.id)} disabled={deleting === blog.id} className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                    {deleting === blog.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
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
              <h2 className="font-display text-2xl">{modal === "add" ? "New Post" : "Edit Post"}</h2>
              <button onClick={() => setModal(null)}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className={lc}>Title *</label>
                <input type="text" value={form.title} onChange={set("title")} onBlur={autoSlug} placeholder="The Art of the Perfect Mug" className={ic} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={lc}>Slug * <span className="text-muted-foreground/50">(URL identifier)</span></label>
                  <input type="text" value={form.slug} onChange={set("slug")} placeholder="art-of-perfect-mug" className={ic} />
                </div>
                <div>
                  <label className={lc}>Author</label>
                  <input type="text" value={form.author} onChange={set("author")} className={ic} />
                </div>
              </div>
              <div>
                <label className={lc}>Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className={ic}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <ImageUpload label="Cover Image" value={form.coverImage} onChange={url => setForm(f => ({ ...f, coverImage: url }))} placeholder="/uploads/my-cover.jpg" />
              <div>
                <label className={lc}>Excerpt <span className="text-muted-foreground/50">(shown in listing)</span></label>
                <textarea rows={2} value={form.excerpt} onChange={set("excerpt")} placeholder="A short summary of this story..." className={`${ic} resize-none`} />
              </div>
              <div>
                <label className={lc}>Content <span className="text-muted-foreground/50">(separate paragraphs with a blank line)</span></label>
                <textarea rows={12} value={form.content} onChange={set("content")} placeholder={"Write your story here...\n\nUse a blank line between paragraphs."} className={`${ic} resize-y font-mono text-xs leading-relaxed`} />
              </div>
              {error && <p className="text-destructive text-sm">{error}</p>}
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3">
              <Button variant="outline" onClick={() => setModal(null)}>Cancel</Button>
              <Button onClick={save} disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {saving ? "Saving..." : modal === "add" ? "Create Post" : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
