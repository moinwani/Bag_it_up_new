"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Camera, MessageCircle, AtSign, Play, ArrowRight, Send } from "lucide-react";

const footerLinks = {
  Shop: [
    { name: "All Bags", href: "/products" },
    { name: "Tote Bags", href: "/products?category=Tote%20Bags" },
    { name: "Leather Bags", href: "/products?category=Leather%20Bags" },
    { name: "Sling Bags", href: "/products?category=Sling%20Bags" },
    { name: "Handbags", href: "/products?category=Handbags" },
    { name: "Luxury Collection", href: "/products?category=Luxury%20Collection" },
  ],
  About: [
    { name: "Our Story", href: "#" },
    { name: "Craftsmanship", href: "#" },
    { name: "Sustainability", href: "#" },
    { name: "Press", href: "#" },
  ],
  Service: [
    { name: "Contact Us", href: "#" },
    { name: "Shipping & Returns", href: "#" },
    { name: "FAQ", href: "#" },
    { name: "Track Order", href: "/account/orders" },
  ],
};

const socialLinks = [
  { icon: Camera, href: "#", label: "Instagram" },
  { icon: MessageCircle, href: "#", label: "Facebook" },
  { icon: AtSign, href: "#", label: "Twitter" },
  { icon: Play, href: "#", label: "Youtube" },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) { setSubscribed(true); setEmail(""); setTimeout(() => setSubscribed(false), 3000); }
  };

  return (
    <footer className="bg-luxury-black text-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-12">
          <div className="col-span-2 sm:col-span-2 lg:col-span-2">
            <Link href="/" className="inline-block mb-4 sm:mb-6">
              <h2 className="font-serif text-xl sm:text-2xl tracking-[0.12em]">BAG <span className="font-light">IT UP</span></h2>
            </Link>
            <p className="text-white/40 text-[13px] sm:text-sm leading-relaxed mb-6 sm:mb-8 max-w-sm">
              Discover exquisite luxury bags crafted with premium materials and timeless design.
            </p>
            <div className="flex gap-3 sm:gap-4">
              {socialLinks.map((social) => (
                <a key={social.label} href={social.href} aria-label={social.label} className="w-9 h-9 sm:w-10 sm:h-10 border border-white/8 flex items-center justify-center active:border-luxury-gold active:text-luxury-gold transition-all duration-300">
                  <social.icon size={15} strokeWidth={1.5} />
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-[10px] sm:text-xs tracking-[0.2em] uppercase font-medium text-white/70 mb-4 sm:mb-6">{title}</h3>
              <ul className="flex flex-col gap-2.5 sm:gap-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className="text-[13px] sm:text-sm text-white/35 active:text-luxury-gold transition-colors duration-300">{link.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-white/8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-8">
            <div className="w-full lg:max-w-md">
              <h3 className="text-[10px] sm:text-xs tracking-[0.2em] uppercase font-medium text-white/70 mb-3 sm:mb-4">Newsletter</h3>
              <form onSubmit={handleSubscribe} className="flex gap-0">
                <input
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="flex-1 bg-transparent border-b border-white/15 px-0 py-2.5 sm:py-3 text-[15px] sm:text-sm text-white placeholder:text-white/25 outline-none focus:border-luxury-gold transition-colors"
                  required
                />
                <button type="submit" className="border-b border-white/15 px-3 sm:px-4 py-2.5 sm:py-3 text-luxury-gold active:text-white transition-colors" aria-label="Subscribe">
                  <Send size={14} />
                </button>
              </form>
              {subscribed && <p className="text-xs text-luxury-gold mt-2">Thank you for subscribing.</p>}
            </div>
            <p className="text-[11px] sm:text-xs text-white/25">&copy; {new Date().getFullYear()} Bag It Up. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
