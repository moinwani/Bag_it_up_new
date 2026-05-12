"use client";

import { useEffect, useState } from "react";
import { Edit2, Trash2 } from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  featured: boolean;
  isActive: boolean;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-serif text-2xl text-luxury-black">Categories</h2>
        <button className="btn-luxury flex items-center gap-2 text-xs opacity-50 cursor-not-allowed">
          <Edit2 size={14} /> Add Category (coming soon)
        </button>
      </div>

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
                <td className="py-4 px-6">
                  <span className="font-medium text-luxury-black">{cat.name}</span>
                  {cat.description && <p className="text-xs text-luxury-taupe mt-0.5">{cat.description}</p>}
                </td>
                <td className="py-4 px-6 text-luxury-taupe">{cat.slug}</td>
                <td className="py-4 px-6 text-center">
                  <span className={`text-xs ${cat.featured ? "text-luxury-gold" : "text-luxury-taupe"}`}>
                    {cat.featured ? "Yes" : "No"}
                  </span>
                </td>
                <td className="py-4 px-6 text-center">
                  <span className={`text-xs px-2 py-1 ${cat.isActive !== false ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                    {cat.isActive !== false ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="py-4 px-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button className="p-2 text-luxury-taupe cursor-not-allowed opacity-40"><Edit2 size={14} /></button>
                    <button className="p-2 text-luxury-taupe cursor-not-allowed opacity-40"><Trash2 size={14} /></button>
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
