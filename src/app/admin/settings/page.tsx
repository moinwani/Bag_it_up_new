"use client";

import { useState } from "react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    storeName: "Bag It Up",
    storeEmail: "hello@bagitup.com",
    storePhone: "+91 98765 43210",
    currency: "INR",
    freeShippingThreshold: "10000",
    taxRate: "12",
    metaTitle: "Bag It Up | Luxury Fashion Bags",
    metaDescription: "Discover exquisite luxury bags crafted with premium materials.",
    smtpHost: "",
    smtpPort: "",
    smtpUser: "",
    smtpPass: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  return (
    <div>
      <h2 className="font-serif text-2xl text-luxury-black mb-8">Store Settings</h2>

      <div className="space-y-6 max-w-3xl">
        <div className="bg-white p-6 luxury-card">
          <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black mb-6">General</h3>
          <div className="space-y-4">
            {[
              { name: "storeName", label: "Store Name" },
              { name: "storeEmail", label: "Store Email" },
              { name: "storePhone", label: "Store Phone" },
            ].map((f) => (
              <div key={f.name}>
                <label className="block text-xs text-luxury-taupe mb-2">{f.label}</label>
                <input type="text" name={f.name} value={(settings as any)[f.name]} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 luxury-card">
          <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black mb-6">E-Commerce</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { name: "freeShippingThreshold", label: "Free Shipping Above (₹)" },
              { name: "taxRate", label: "Tax Rate (%)" },
            ].map((f) => (
              <div key={f.name}>
                <label className="block text-xs text-luxury-taupe mb-2">{f.label}</label>
                <input type="number" name={f.name} value={(settings as any)[f.name]} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 luxury-card">
          <h3 className="text-sm tracking-[0.1em] uppercase font-medium text-luxury-black mb-6">SEO</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-luxury-taupe mb-2">Meta Title</label>
              <input type="text" name="metaTitle" value={settings.metaTitle} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
            </div>
            <div>
              <label className="block text-xs text-luxury-taupe mb-2">Meta Description</label>
              <textarea name="metaDescription" value={settings.metaDescription} onChange={handleChange} rows={3} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold resize-none" />
            </div>
          </div>
        </div>

        <button className="btn-luxury opacity-50 cursor-not-allowed">Save Settings (coming soon)</button>
      </div>
    </div>
  );
}
