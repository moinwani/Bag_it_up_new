"use client";

import { Wallet, Truck, RefreshCw, Store } from "lucide-react";
import { SHOP_ADDRESS } from "@/lib/contact";

// Honest trust strip — every claim here is true and something the owner
// personally stands behind at the customer's door.
const items = [
  { icon: Wallet, title: "Pay at Your Door", desc: "Cash or UPI when your bag arrives. No advance payment." },
  { icon: Truck, title: "Same / Next-Day", desc: "Fast doorstep delivery across Srinagar." },
  { icon: RefreshCw, title: "Easy Exchange", desc: "Not right? We'll sort it out — we're local." },
  { icon: Store, title: "Visit Our Shop", desc: SHOP_ADDRESS },
];

export function TrustStrip() {
  return (
    <section className="bg-white border-y border-luxury-sand/60">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {items.map((item) => (
            <div key={item.title} className="flex flex-col items-center text-center gap-2 sm:gap-2.5">
              <item.icon size={22} className="text-luxury-gold" strokeWidth={1.5} />
              <p className="text-[12px] sm:text-sm font-medium text-luxury-black">{item.title}</p>
              <p className="text-[11px] sm:text-xs text-luxury-taupe leading-relaxed max-w-[180px]">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
