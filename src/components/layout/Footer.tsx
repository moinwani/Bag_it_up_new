"use client";

import Link from "next/link";
import { MessageCircle, Phone, MapPin } from "lucide-react";
import { PHONE_TEL, PHONE_DISPLAY, SHOP_ADDRESS, whatsappUrl } from "@/lib/contact";
import { trackWhatsAppOrderClick } from "@/lib/analytics";

const shopLinks = [
  { name: "All Bags", href: "/products" },
  { name: "Tote Bags", href: "/products?category=Tote%20Bags" },
  { name: "Leather Bags", href: "/products?category=Leather%20Bags" },
  { name: "Sling Bags", href: "/products?category=Sling%20Bags" },
  { name: "Handbags", href: "/products?category=Handbags" },
  { name: "Track Order", href: "/account/orders" },
];

export function Footer() {
  return (
    <footer className="bg-luxury-black text-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-12">
          {/* Brand + honest local story */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block mb-4 sm:mb-6">
              <h2 className="font-serif text-xl sm:text-2xl tracking-[0.12em]">BAG <span className="font-light">IT UP</span></h2>
            </Link>
            <p className="text-white/50 text-[13px] sm:text-sm leading-relaxed mb-6 max-w-sm">
              Srinagar&rsquo;s own bag store. Quality bags and purses, honest prices,
              delivered to your door. Pay only when your bag is in your hands.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappUrl("Hi! I'd like to know more about your bags.")}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppOrderClick()}
                className="inline-flex items-center gap-2 bg-luxury-wa-green text-white text-[13px] font-medium px-4 py-2.5 rounded-xl"
              >
                <MessageCircle size={16} /> WhatsApp Us
              </a>
              <a
                href={`tel:${PHONE_TEL}`}
                className="inline-flex items-center gap-2 border border-white/20 text-white text-[13px] font-medium px-4 py-2.5 active:border-luxury-gold active:text-luxury-gold transition-colors"
              >
                <Phone size={15} /> Call Us
              </a>
            </div>
          </div>

          {/* Shop links */}
          <div>
            <h3 className="text-[10px] sm:text-xs tracking-[0.2em] uppercase font-medium text-white/70 mb-4 sm:mb-6">Shop</h3>
            <ul className="flex flex-col gap-2.5 sm:gap-3">
              {shopLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-[13px] sm:text-sm text-white/40 active:text-luxury-gold hover:text-luxury-gold transition-colors duration-300">{link.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Visit us — the offline anchor is a massive online trust signal */}
          <div>
            <h3 className="text-[10px] sm:text-xs tracking-[0.2em] uppercase font-medium text-white/70 mb-4 sm:mb-6">Visit Our Shop</h3>
            <p className="flex items-start gap-2 text-[13px] sm:text-sm text-white/50 leading-relaxed mb-4">
              <MapPin size={15} className="text-luxury-gold shrink-0 mt-0.5" /> {SHOP_ADDRESS}
            </p>
            <a href={`tel:${PHONE_TEL}`} className="block text-[13px] sm:text-sm text-white/50 hover:text-luxury-gold transition-colors mb-1.5">
              {PHONE_DISPLAY}
            </a>
            <p className="text-[12px] text-white/35 leading-relaxed">
              Same / next-day delivery in Srinagar. Pay on delivery — cash or UPI.
            </p>
          </div>
        </div>

        <div className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-white/8">
          <p className="text-[11px] sm:text-xs text-white/25">&copy; {new Date().getFullYear()} Bag It Up · Srinagar, J&amp;K. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
