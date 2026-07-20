"use client";

import { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  featured: boolean;
  isActive: boolean;
}

const emptyForm = { name: "", slug: "", description: "", featured: false };

export default function AdminCategoriesPage() {
  const { session } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchCategories = () => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => { setCategories(d.categories || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSave = async () => {
    if (!session) return;
    if (!form.name) { alert("Name is required"); return; }
    const slug = form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const authHeaders = { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` };
    setSaving(true);
    try {
      if (editing) {
        await fetch("/api/categories", { method: "PUT", headers: authHeaders, body: JSON.stringify({ id: editing.id, ...form, slug }) });
      } else {
        await fetch("/api/categories", { method: "POST", headers: authHeaders, body: JSON.stringify({ ...form, slug }) });
      }
      setShowForm(false); setEditing(null); setForm(emptyForm); fetchCategories();
    } catch { alert("Failed to save"); }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!session) return;
    if (!confirm("Delete this category?")) return;
    try {
      await fetch(`/api/categories?id=${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${session.access_token}` } });
      fetchCategories();
    } catch {}
  };

  const openNew = () => { setEditing(null); setForm(emptyForm); setShowForm(true); };
  const openEdit = (cat: Category) => { setEditing(cat); setForm({ name: cat.name, slug: cat.slug, description: cat.description || "", featured: cat.featured }); setShowForm(true); };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-serif text-2xl text-luxury-black">Categories</h2>
        <button onClick={openNew} className="btn-luxury flex items-center gap-2 text-xs"><Plus size={14} /> Add Category</button>
      </div>

      {showForm && (
        <div className="bg-white p-6 luxury-card mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black">{editing ? "Edit Category" : "New Category"}</h3>
            <button onClick={() => { setShowForm(false); setEditing(null); }}><X size={16} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs text-luxury-taupe mb-2">Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
            </div>
            <div>
              <label className="block text-xs text-luxury-taupe mb-2">Description</label>
              <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
            </div>
          </div>
          <label className="flex items-center gap-2 mb-4 cursor-pointer">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-luxury-gold" />
            <span className="text-sm text-luxury-black">Featured on homepage</span>
          </label>
          <div className="flex gap-4">
            <button onClick={handleSave} disabled={saving} className="btn-luxury text-xs disabled:opacity-50">{saving ? "Saving..." : editing ? "Update" : "Create"}</button>
            <button onClick={() => { setShowForm(false); setEditing(null); }} className="btn-luxury-outline text-xs">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white luxury-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-luxury-sand bg-luxury-beige/30">
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Category</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Slug</th>
                <th className="text-center py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Featured</th>
                <th className="text-center py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Status</th>
                <th className="text-right py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} className="border-b border-luxury-sand hover:bg-luxury-beige/20 transition-colors">
                  <td className="py-4 px-6"><span className="font-medium text-luxury-black">{cat.name}</span>{cat.description && <p className="text-xs text-luxury-taupe mt-0.5">{cat.description}</p>}</td>
                  <td className="py-4 px-6 text-luxury-taupe">{cat.slug}</td>
                  <td className="py-4 px-6 text-center"><span className={`text-xs ${cat.featured ? "text-luxury-gold" : "text-luxury-taupe"}`}>{cat.featured ? "Yes" : "No"}</span></td>
                  <td className="py-4 px-6 text-center"><span className={`text-xs px-2 py-1 ${cat.isActive !== false ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{cat.isActive !== false ? "Active" : "Inactive"}</span></td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(cat)} className="p-2 text-luxury-taupe hover:text-luxury-gold transition-colors"><Edit2 size={14} /></button>
                      <button onClick={() => handleDelete(cat.id)} className="p-2 text-luxury-taupe hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
