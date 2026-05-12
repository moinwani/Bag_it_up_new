"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Plus, Search, Edit, Trash2, MoreHorizontal } from "lucide-react";

const products = [
  { id: "1", name: "The Signature Tote", category: "Tote Bags", price: 24900, stock: 10, status: "Active", image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=200&q=80" },
  { id: "2", name: "Italian Leather Satchel", category: "Leather Bags", price: 34900, stock: 5, status: "Active", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=200&q=80" },
  { id: "3", name: "Evening Clutch Noir", category: "Handbags", price: 18900, stock: 15, status: "Active", image: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=200&q=80" },
  { id: "4", name: "The Luxe Carryall", category: "Luxury Collection", price: 45900, stock: 3, status: "Draft", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=200&q=80" },
  { id: "5", name: "The Milano", category: "Handbags", price: 28900, stock: 8, status: "Active", image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=200&q=80" },
  { id: "6", name: "Vintage Leather Crossbody", category: "Leather Bags", price: 19900, stock: 12, status: "Active", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=200&q=80" },
];

export default function AdminProductsPage() {
  const [searchQuery, setSearchQuery] = useState("");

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
                    <img src={product.image} alt="" className="w-10 h-12 object-cover" />
                    <span className="font-medium text-luxury-black">{product.name}</span>
                  </div>
                </td>
                <td className="py-4 px-6 text-luxury-taupe">{product.category}</td>
                <td className="py-4 px-6 text-luxury-black">&#8377;{product.price.toLocaleString("en-IN")}</td>
                <td className="py-4 px-6">
                  <span className={`${product.stock < 5 ? "text-red-600" : "text-luxury-black"}`}>{product.stock}</span>
                </td>
                <td className="py-4 px-6">
                  <span className={`text-xs px-2 py-1 ${product.status === "Active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                    {product.status}
                  </span>
                </td>
                <td className="py-4 px-6 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button className="p-2 text-luxury-taupe hover:text-luxury-gold transition-colors"><Edit size={14} /></button>
                    <button className="p-2 text-luxury-taupe hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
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
