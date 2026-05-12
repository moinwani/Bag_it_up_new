"use client";

import { useState } from "react";
import { Plus, Edit2, Trash2 } from "lucide-react";

const categories = [
  { id: "1", name: "Tote Bags", slug: "tote-bags", products: 12, featured: true, active: true },
  { id: "2", name: "Leather Bags", slug: "leather-bags", products: 18, featured: true, active: true },
  { id: "3", name: "Sling Bags", slug: "sling-bags", products: 8, featured: false, active: true },
  { id: "4", name: "Handbags", slug: "handbags", products: 15, featured: true, active: true },
  { id: "5", name: "Luxury Collection", slug: "luxury-collection", products: 5, featured: true, active: true },
];

export default function AdminCategoriesPage() {
  const [showNew, setShowNew] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", slug: "", description: "", featured: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-serif text-2xl text-luxury-black">Categories</h2>
        <button onClick={() => setShowNew(!showNew)} className="btn-luxury flex items-center gap-2 text-xs">
          <Plus size={14} /> Add Category
        </button>
      </div>

      {showNew && (
        <div className="bg-white p-6 luxury-card mb-8">
          <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black mb-6">New Category</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-luxury-taupe mb-2">Name</label>
              <input type="text" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
            </div>
            <div>
              <label className="block text-xs text-luxury-taupe mb-2">Slug</label>
              <input type="text" value={newCategory.slug} onChange={(e) => setNewCategory({ ...newCategory, slug: e.target.value })} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
            </div>
          </div>
          <div className="flex gap-4 mt-4">
            <button className="btn-luxury text-xs">Save</button>
            <button onClick={() => setShowNew(false)} className="btn-luxury-outline text-xs">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white luxury-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-luxury-sand bg-luxury-beige/30">
              <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Category</th>
              <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Slug</th>
              <th className="text-center py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Products</th>
              <th className="text-center py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Featured</th>
              <th className="text-center py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Status</th>
              <th className="text-right py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id} className="border-b border-luxury-sand hover:bg-luxury-beige/20 transition-colors">
                <td className="py-4 px-6 text-luxury-black font-medium">{cat.name}</td>
                <td className="py-4 px-6 text-luxury-taupe">{cat.slug}</td>
                <td className="py-4 px-6 text-center text-luxury-black">{cat.products}</td>
                <td className="py-4 px-6 text-center">
                  <span className={`text-xs ${cat.featured ? "text-luxury-gold" : "text-luxury-taupe"}`}>
                    {cat.featured ? "Yes" : "No"}
                  </span>
                </td>
                <td className="py-4 px-6 text-center">
                  <span className={`text-xs px-2 py-1 ${cat.active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                    {cat.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="py-4 px-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button className="p-2 text-luxury-taupe hover:text-luxury-gold"><Edit2 size={14} /></button>
                    <button className="p-2 text-luxury-taupe hover:text-red-500"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
