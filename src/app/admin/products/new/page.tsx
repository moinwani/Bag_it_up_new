"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Upload, X, Plus } from "lucide-react";

export default function NewProductPage() {
  const [form, setForm] = useState({
    name: "", slug: "", description: "", shortDescription: "",
    price: "", compareAtPrice: "", category: "Tote Bags", material: "",
    dimensions: "", weight: "", color: "", stock: "0",
    featured: false, bestseller: false, newArrival: false,
    seoTitle: "", seoDescription: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement;
    const value = target.type === "checkbox" ? target.checked : target.value;
    setForm({ ...form, [target.name]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Product data:", form);
  };

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/products" className="text-luxury-taupe hover:text-luxury-black">
          <ArrowLeft size={18} />
        </Link>
        <h2 className="font-serif text-2xl text-luxury-black">Add New Product</h2>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 luxury-card">
              <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black mb-6">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">Product Name *</label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" required />
                </div>
                <div>
                  <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">Slug *</label>
                  <input type="text" name="slug" value={form.slug} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" required />
                </div>
                <div>
                  <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">Description *</label>
                  <textarea name="description" value={form.description} onChange={handleChange} rows={5} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold resize-none" required />
                </div>
                <div>
                  <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">Short Description</label>
                  <input type="text" name="shortDescription" value={form.shortDescription} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 luxury-card">
              <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black mb-6">Product Images</h3>
              <div className="border-2 border-dashed border-luxury-sand p-8 text-center hover:border-luxury-gold transition-colors cursor-pointer">
                <Upload size={24} className="mx-auto mb-3 text-luxury-taupe" />
                <p className="text-sm text-luxury-taupe">Drag & drop images or click to browse</p>
                <p className="text-xs text-luxury-taupe/60 mt-1">PNG, JPG up to 5MB</p>
              </div>
            </div>

            <div className="bg-white p-6 luxury-card">
              <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black mb-6">SEO Metadata</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">SEO Title</label>
                  <input type="text" name="seoTitle" value={form.seoTitle} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
                </div>
                <div>
                  <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">SEO Description</label>
                  <textarea name="seoDescription" value={form.seoDescription} onChange={handleChange} rows={3} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold resize-none" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 luxury-card">
              <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black mb-6">Pricing & Inventory</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-luxury-taupe mb-2">Price (₹) *</label>
                  <input type="number" name="price" value={form.price} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" required />
                </div>
                <div>
                  <label className="block text-xs text-luxury-taupe mb-2">Compare at Price (₹)</label>
                  <input type="number" name="compareAtPrice" value={form.compareAtPrice} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
                </div>
                <div>
                  <label className="block text-xs text-luxury-taupe mb-2">Stock Quantity</label>
                  <input type="number" name="stock" value={form.stock} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 luxury-card">
              <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black mb-6">Category</h3>
              <select name="category" value={form.category} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold">
                {["Tote Bags", "Leather Bags", "Sling Bags", "Handbags", "Luxury Collection"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="bg-white p-6 luxury-card">
              <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black mb-6">Specifications</h3>
              <div className="space-y-4">
                {["material", "dimensions", "weight", "color"].map((field) => (
                  <div key={field}>
                    <label className="block text-xs text-luxury-taupe mb-2 capitalize">{field}</label>
                    <input type="text" name={field} value={(form as any)[field]} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 luxury-card">
              <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black mb-6">Display Options</h3>
              <div className="space-y-3">
                {[
                  { name: "featured", label: "Featured Product" },
                  { name: "bestseller", label: "Bestseller" },
                  { name: "newArrival", label: "New Arrival" },
                ].map((opt) => (
                  <label key={opt.name} className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" name={opt.name} checked={(form as any)[opt.name]} onChange={handleChange} className="accent-luxury-gold w-4 h-4" />
                    <span className="text-sm text-luxury-black">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <button type="submit" className="btn-luxury flex-1">Publish Product</button>
              <button type="button" className="btn-luxury-outline flex-1">Save Draft</button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
