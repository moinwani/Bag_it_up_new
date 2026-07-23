"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, X, Image } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function NewProductPage() {
  const router = useRouter();
  const { session } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    name: "", slug: "", description: "", shortDescription: "",
    price: "", compareAtPrice: "", category: "Tote Bags", material: "",
    dimensions: "", weight: "", color: "", stock: "0",
    featured: false, bestseller: false, newArrival: false,
    seoTitle: "", seoDescription: "",
  });
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // Locked in on the first upload so every image for this product lands in
  // the same R2 folder even if the name/slug is edited afterward.
  const uploadFolderRef = useRef<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement;
    const value = target.type === "checkbox" ? target.checked : target.value;
    const updated = { ...form, [target.name]: value };

    if (target.name === "name" && typeof value === "string") {
      updated.slug = value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }

    setForm(updated);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length || !session) return;

    setUploading(true);
    const uploadedUrls: string[] = [];

    if (!uploadFolderRef.current) {
      uploadFolderRef.current = `products/${form.slug || `untitled-${Date.now()}`}`;
    }

    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", uploadFolderRef.current);

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const data = await res.json();
        if (data.url) uploadedUrls.push(data.url);
      } catch (err) {
        console.error("Upload failed:", err);
      }
    }

    setImages([...images, ...uploadedUrls]);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (index: number) => {
    const url = images[index];
    setImages(images.filter((_, i) => i !== index));
    // Delete right away — this image was already uploaded to R2, and since
    // the product hasn't been saved yet, nothing else will ever clean it up.
    if (session) {
      fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ url }),
      }).catch(() => {});
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({
          ...form,
          price: parseInt(form.price) || 0,
          compareAtPrice: form.compareAtPrice ? parseInt(form.compareAtPrice) : null,
          stock: parseInt(form.stock) || 0,
          images,
          colors: [form.color],
          isActive: true,
          reviewCount: 0,
          rating: 0,
        }),
      });

      if (res.ok) {
        router.push("/admin/products");
      } else {
        const err = await res.json();
        alert("Error: " + (err.error || "Failed to create product"));
      }
    } catch (err) {
      alert("Failed to create product");
    }

    setSubmitting(false);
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
              {images.length > 0 && (
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {images.map((url, i) => (
                    <div key={i} className="relative aspect-square overflow-hidden border border-luxury-sand">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => removeImage(i)} className="absolute top-1 right-1 w-6 h-6 bg-white/90 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full border-2 border-dashed border-luxury-sand p-8 text-center hover:border-luxury-gold transition-colors cursor-pointer"
              >
                {uploading ? (
                  <div className="flex items-center justify-center gap-2 text-luxury-taupe">
                    <div className="w-5 h-5 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" />
                    Uploading...
                  </div>
                ) : (
                  <>
                    <Upload size={24} className="mx-auto mb-3 text-luxury-taupe" />
                    <p className="text-sm text-luxury-taupe">Click to upload images</p>
                    <p className="text-xs text-luxury-taupe/60 mt-1">JPG, PNG, WebP</p>
                  </>
                )}
              </button>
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

            <button type="submit" disabled={submitting} className="btn-luxury w-full disabled:opacity-50">
              {submitting ? "Publishing..." : "Publish Product"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
