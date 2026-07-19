"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface Product {
  _id: string;
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  isActive: boolean;
  images: string[];
  slug: string;
}

export default function AdminProductsPage() {
  const { session } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    fetch("/api/admin/products?limit=100", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [session]);

  const handleDelete = async (id: string) => {
    if (!session) return;
    if (!confirm("Delete this product?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (res.ok) setProducts(products.filter((p) => p.id !== id));
    } catch {
      alert("Failed to delete product. Please try again.");
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
          <input
            type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-luxury-sand text-sm outline-none focus:border-luxury-gold"
          />
        </div>
        <Link href="/admin/products/new" className="btn-luxury flex items-center gap-2 text-xs">
          <Plus size={14} /> Add Product
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white luxury-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-luxury-sand bg-luxury-beige/30">
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Product</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Category</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Price</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Stock</th>
                <th className="text-left py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Status</th>
                <th className="text-right py-4 px-6 text-xs tracking-[0.1em] uppercase text-luxury-taupe font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id} className="border-b border-luxury-sand hover:bg-luxury-beige/20 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <img src={product.images?.[0] || ""} alt="" className="w-10 h-12 object-cover" />
                      <span className="font-medium text-luxury-black">{product.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-luxury-taupe">{product.category}</td>
                  <td className="py-4 px-6 text-luxury-black">₹{product.price?.toLocaleString("en-IN")}</td>
                  <td className="py-4 px-6">
                    <span className={product.stock < 5 ? "text-red-600" : "text-luxury-black"}>{product.stock}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`text-xs px-2 py-1 ${product.isActive !== false ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                      {product.isActive !== false ? "Active" : "Draft"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/admin/products/new?id=${product.id}`} className="p-2 text-luxury-taupe hover:text-luxury-gold transition-colors"><Edit size={14} /></Link>
                      <button onClick={() => handleDelete(product.id)} className="p-2 text-luxury-taupe hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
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
