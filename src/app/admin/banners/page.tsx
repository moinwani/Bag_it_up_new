"use client";

import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Upload, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  position: string;
  is_active: boolean;
  sort_order: number;
}

const emptyBanner = { title: "", subtitle: "", image: "", link: "", position: "hero", is_active: true, sort_order: 0 };

export default function AdminBannersPage() {
  const { session } = useAuth();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyBanner);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const authHeaders: Record<string, string> = session ? { Authorization: `Bearer ${session.access_token}` } : {};

  const fetchBanners = () => {
    if (!session) return;
    fetch("/api/admin/banners", { headers: authHeaders })
      .then((r) => r.json())
      .then((d) => { setBanners(d.banners || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchBanners(); }, [session]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "banners");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd, headers: authHeaders });
      const data = await res.json();
      if (data.url) setForm({ ...form, image: data.url });
    } catch { alert("Upload failed"); }
    setUploading(false);
  };

  const handleSave = async () => {
    if (!form.title || !form.image) { alert("Title and image are required"); return; }
    setSaving(true);
    try {
      if (editing) {
        const res = await fetch("/api/admin/banners", {
          method: "PATCH",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify({ id: editing.id, ...form }),
        });
        if (!res.ok) throw new Error("Failed");
      } else {
        const res = await fetch("/api/admin/banners", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Failed");
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyBanner);
      fetchBanners();
    } catch { alert("Failed to save banner"); }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this banner?")) return;
    try {
      await fetch(`/api/admin/banners?id=${id}`, { method: "DELETE", headers: authHeaders });
      fetchBanners();
    } catch { alert("Failed to delete"); }
  };

  const handleToggleActive = async (banner: Banner) => {
    try {
      await fetch("/api/admin/banners", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ id: banner.id, is_active: !banner.is_active }),
      });
      fetchBanners();
    } catch {}
  };

  const openNew = () => {
    setEditing(null);
    setForm(emptyBanner);
    setShowForm(true);
  };

  const openEdit = (banner: Banner) => {
    setEditing(banner);
    setForm({ title: banner.title, subtitle: banner.subtitle, image: banner.image, link: banner.link, position: banner.position, is_active: banner.is_active, sort_order: banner.sort_order });
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-serif text-2xl text-luxury-black">Banners</h2>
        <button onClick={openNew} className="btn-luxury flex items-center gap-2 text-xs">
          <Plus size={14} /> Add Banner
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 luxury-card mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black">
              {editing ? "Edit Banner" : "New Banner"}
            </h3>
            <button onClick={() => { setShowForm(false); setEditing(null); }} className="p-1 text-luxury-taupe hover:text-black"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs text-luxury-taupe mb-2">Title *</label>
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
            </div>
            <div>
              <label className="block text-xs text-luxury-taupe mb-2">Subtitle</label>
              <input type="text" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
            </div>
            <div>
              <label className="block text-xs text-luxury-taupe mb-2">Link (optional)</label>
              <input type="text" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" placeholder="/products" />
            </div>
            <div>
              <label className="block text-xs text-luxury-taupe mb-2">Position</label>
              <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold">
                <option value="hero">Hero</option>
                <option value="promo">Promo</option>
                <option value="secondary">Secondary</option>
              </select>
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-xs text-luxury-taupe mb-2">Image *</label>
            {form.image ? (
              <div className="relative w-40 h-24 mb-2">
                <img src={form.image} alt="" className="w-full h-full object-cover border border-luxury-sand" />
                <button onClick={() => setForm({ ...form, image: "" })} className="absolute top-1 right-1 w-5 h-5 bg-white/80 flex items-center justify-center hover:bg-red-500 hover:text-white"><X size={10} /></button>
              </div>
            ) : null}
            <label className="inline-flex items-center gap-2 border-2 border-dashed border-luxury-sand px-4 py-2.5 text-sm text-luxury-taupe hover:border-luxury-gold transition-colors cursor-pointer">
              <Upload size={14} /> {uploading ? "Uploading..." : "Upload Image"}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
            </label>
          </div>
          <div className="flex gap-4">
            <button onClick={handleSave} disabled={saving} className="btn-luxury text-xs disabled:opacity-50">
              {saving ? "Saving..." : editing ? "Update Banner" : "Create Banner"}
            </button>
            <button onClick={() => { setShowForm(false); setEditing(null); }} className="btn-luxury-outline text-xs">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>
      ) : banners.length === 0 ? (
        <div className="bg-white p-12 text-center text-luxury-taupe">No banners yet. Add your first banner above.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.map((banner) => (
            <div key={banner.id} className="bg-white luxury-card overflow-hidden">
              <div className="aspect-[2/1] overflow-hidden">
                <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-serif text-lg text-luxury-black">{banner.title || "Untitled"}</h3>
                  <button
                    onClick={() => handleToggleActive(banner)}
                    className={`text-xs px-3 py-1 cursor-pointer transition-colors ${
                      banner.is_active ? "bg-green-50 text-green-700 hover:bg-green-100" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {banner.is_active ? "Active" : "Inactive"}
                  </button>
                </div>
                {banner.subtitle && <p className="text-sm text-luxury-taupe mb-3">{banner.subtitle}</p>}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs text-luxury-taupe/60 uppercase tracking-wider">{banner.position}</span>
                  {banner.link && <span className="text-xs text-luxury-gold truncate">{banner.link}</span>}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => openEdit(banner)} className="btn-luxury-outline text-xs py-2 px-4 flex items-center gap-2"><Edit2 size={12} /> Edit</button>
                  <button onClick={() => handleDelete(banner.id)} className="text-xs py-2 px-4 text-red-500 hover:bg-red-50 flex items-center gap-2"><Trash2 size={12} /> Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
