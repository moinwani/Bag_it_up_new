"use client";

import { useState } from "react";
import { Plus, Edit2, Trash2 } from "lucide-react";

const banners = [
  { id: "1", title: "Summer Collection", subtitle: "Discover the new arrivals", image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=1200&q=80", active: true, position: "Hero" },
  { id: "2", title: "Artisan Collection", subtitle: "Handcrafted luxury", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=1200&q=80", active: true, position: "Promo" },
];

export default function AdminBannersPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-serif text-2xl text-luxury-black">Banners</h2>
        <button className="btn-luxury flex items-center gap-2 text-xs opacity-50 cursor-not-allowed">
          <Plus size={14} /> Add Banner (coming soon)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {banners.map((banner) => (
          <div key={banner.id} className="bg-white luxury-card overflow-hidden">
            <div className="aspect-[2/1] overflow-hidden">
              <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-serif text-lg text-luxury-black">{banner.title}</h3>
                <span className={`text-xs px-2 py-1 ${banner.active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                  {banner.active ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="text-sm text-luxury-taupe mb-3">{banner.subtitle}</p>
              <p className="text-xs text-luxury-taupe/60 mb-4">Position: {banner.position}</p>
              <div className="flex gap-3">
                <button className="text-xs py-2 px-4 text-luxury-taupe cursor-not-allowed opacity-40 flex items-center gap-2"><Edit2 size={12} /> Edit</button>
                <button className="text-xs py-2 px-4 text-luxury-taupe cursor-not-allowed opacity-40 flex items-center gap-2"><Trash2 size={12} /> Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
