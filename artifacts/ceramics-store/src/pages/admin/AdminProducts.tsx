import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { useAdminAuth, useAdminFetch } from "@/hooks/use-admin-auth";
import { CATEGORIES } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2, X, Search } from "lucide-react";
import type { Product } from "@/lib/data";
import { ImageUpload } from "@/components/admin/ImageUpload";

const BASE_IMG = import.meta.env.BASE_URL.replace(/\/$/, "");
const BADGES = ["bestseller", "new", "sale"];

const EMPTY: Partial<Product> & { slug: string } = {
  slug: "", name: "", price: 0, originalPrice: undefined,
  description: "", category: "Mugs & Cups",
  image: "", images: [], badges: [],
};

const inputClass = "w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30";
const labelClass = "block text-xs font-medium text-muted-foreground mb-1";

export default function AdminProducts() {
  const { token } = useAdminAuth();
  const authFetch = useAdminFetch();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<typeof EMPTY>({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = () => {
    if (!token) return;
    authFetch("/admin/products")
      .then((r) => r.json())
      .then((d) => { setProducts(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, [token]);

  const openAdd = () => { setForm({ ...EMPTY }); setError(""); setModal("add"); };
  const openEdit = (p: Product) => {
    setForm({
      slug: p.slug, name: p.name, price: p.price,
      originalPrice: p.originalPrice ?? undefined,
      description: p.description, category: p.category,
      image: p.image, images: [...p.images], badges: [...p.badges],
    });
    setError(""); setModal("edit");
  };

  const save = async () => {
    if (!form.name || !form.slug || !form.image || !form.price) {
      setError("Name, slug, price and primary image are required."); return;
    }
    setSaving(true);
    const isEdit = modal === "edit";
    const res = await authFetch(isEdit ? `/admin/products/${form.slug}` : "/admin/products", {
      method: isEdit ? "PUT" : "POST",
      body: JSON.stringify({ ...form, price: Number(form.price), originalPrice: form.originalPrice ? Number(form.originalPrice) : null }),
    });
    setSaving(false);
    if (res.ok) { setModal(null); load(); }
    else { const d = await res.json(); setError(d.error ?? "Failed to save."); }
  };

  const del = async (slug: string) => {
    if (!confirm("Delete this product?")) return;
    setDeleting(slug);
    await authFetch(`/admin/products/${slug}`, { method: "DELETE" });
    setDeleting(null);
    load();
  };

  const toggleBadge = (b: string) =>
    setForm((f) => ({ ...f, badges: f.badges?.includes(b) ? f.badges.filter((x) => x !== b) : [...(f.badges ?? []), b] }));

  const setAdditionalImage = (idx: number, url: string) =>
    setForm((f) => {
      const imgs = [...(f.images ?? [])];
      imgs[idx] = url;
      return { ...f, images: imgs };
    });

  const addAdditionalImage = () =>
    setForm((f) => ({ ...f, images: [...(f.images ?? []), ""] }));

  const removeAdditionalImage = (idx: number) =>
    setForm((f) => ({ ...f, images: (f.images ?? []).filter((_, i) => i !== idx) }));

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl">Products</h1>
          <p className="text-muted-foreground text-sm">{products.length} products in catalogue</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text" placeholder="Search..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm border border-border rounded-lg bg-card focus:outline-none w-48"
            />
          </div>
          <Button onClick={openAdd} className="gap-2"><Plus className="w-4 h-4" />Add Product</Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  {["", "Name", "Category", "Price", "Badges", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((p) => (
                  <tr key={p.slug} className="hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <img
                        src={p.image.startsWith("http") ? p.image : `${BASE_IMG}${p.image}`}
                        alt={p.name}
                        className="w-12 h-12 object-cover rounded-md bg-muted"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{p.category}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">Rs. {p.price.toLocaleString("en-IN")}</p>
                      {p.originalPrice && <p className="text-xs text-muted-foreground line-through">Rs. {p.originalPrice.toLocaleString("en-IN")}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {p.badges.map((b) => (
                          <span key={b} className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize">{b}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(p)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => del(p.slug)} disabled={deleting === p.slug} className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                          {deleting === p.slug ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
          <div className="bg-card rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-card z-10">
              <h2 className="font-display text-2xl">{modal === "add" ? "Add Product" : "Edit Product"}</h2>
              <button onClick={() => setModal(null)}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Product Name *</label>
                  <input type="text" value={String(form.name ?? "")} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Yellow Scallop Plate" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Slug / ID *</label>
                  <input type="text" value={String(form.slug ?? "")} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} placeholder="t4" className={inputClass} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Price (Rs.) *</label>
                  <input type="number" value={String(form.price ?? "")} onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))} placeholder="1299" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Original Price (Rs.) — leave blank if no sale</label>
                  <input type="number" value={String(form.originalPrice ?? "")} onChange={(e) => setForm((f) => ({ ...f, originalPrice: e.target.value ? Number(e.target.value) : undefined }))} placeholder="1599" className={inputClass} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Category *</label>
                <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className={`${inputClass}`}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea rows={3} value={form.description ?? ""} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background focus:outline-none resize-none focus:ring-2 focus:ring-primary/30" />
              </div>

              <ImageUpload
                label="Primary Image"
                required
                value={form.image ?? ""}
                onChange={(url) => setForm((f) => ({ ...f, image: url }))}
                placeholder="/products/my-product.jpg"
              />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className={labelClass + " mb-0"}>Additional Images</label>
                  <button type="button" onClick={addAdditionalImage} className="text-xs text-primary hover:underline flex items-center gap-1">
                    <Plus className="w-3 h-3" /> Add image
                  </button>
                </div>
                {(form.images ?? []).length === 0 && (
                  <p className="text-xs text-muted-foreground italic">No additional images. Click "Add image" to include more.</p>
                )}
                {(form.images ?? []).map((img, idx) => (
                  <div key={idx}>
                    <ImageUpload
                      label={`Additional Image ${idx + 1}`}
                      value={img}
                      onChange={(url) => setAdditionalImage(idx, url)}
                      placeholder="/products/my-product-angle2.jpg"
                      labelAction={
                        <button
                          type="button"
                          onClick={() => removeAdditionalImage(idx)}
                          className="flex items-center gap-0.5 text-destructive hover:underline"
                        >
                          <X className="w-3 h-3" /> Remove
                        </button>
                      }
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className={labelClass + " mb-2"}>Badges</label>
                <div className="flex gap-3">
                  {BADGES.map((b) => (
                    <label key={b} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="checkbox" checked={form.badges?.includes(b)} onChange={() => toggleBadge(b)} className="accent-primary" />
                      <span className="capitalize">{b}</span>
                    </label>
                  ))}
                </div>
              </div>
              {error && <p className="text-destructive text-sm">{error}</p>}
            </div>
            <div className="p-6 border-t border-border flex justify-end gap-3 sticky bottom-0 bg-card">
              <Button variant="outline" onClick={() => setModal(null)}>Cancel</Button>
              <Button onClick={save} disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {saving ? "Saving..." : modal === "add" ? "Add Product" : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
