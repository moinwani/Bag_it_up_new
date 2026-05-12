"use client";

import Link from "next/link";
import { useState } from "react";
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
    { name: "Careers", href: "#" },
    { name: "Press", href: "#" },
  ],
  "Customer Service": [
    { name: "Contact Us", href: "#" },
    { name: "Shipping & Returns", href: "#" },
    { name: "Size Guide", href: "#" },
    { name: "FAQ", href: "#" },
    { name: "Track Order", href: "/account/orders" },
  ],
  Legal: [
    { name: "Privacy Policy", href: "#" },
    { name: "Terms of Service", href: "#" },
    { name: "Cookie Policy", href: "#" },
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
    if (email) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer className="bg-luxury-black text-white">
      <div className="max-w-[1440px] mx-auto px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block mb-6">
              <h2 className="font-serif text-2xl tracking-[0.15em]">
                BAG <span className="font-light">IT UP</span>
              </h2>
            </Link>
            <p className="text-white/50 text-sm leading-relaxed mb-8 max-w-sm">
              Discover exquisite luxury bags crafted with premium materials and
              timeless design. Elevate your everyday with Bag It Up.
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-10 h-10 border border-white/10 flex items-center justify-center hover:border-luxury-gold hover:text-luxury-gold transition-all duration-300"
                >
                  <social.icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-xs tracking-[0.2em] uppercase font-medium text-white/80 mb-6">
                {title}
              </h3>
              <ul className="flex flex-col gap-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/40 hover:text-luxury-gold transition-colors duration-300"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-12 border-t border-white/10">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-md">
              <h3 className="text-xs tracking-[0.2em] uppercase font-medium text-white/80 mb-4">
                Join Our Newsletter
              </h3>
              <form onSubmit={handleSubscribe} className="flex gap-0">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="flex-1 bg-transparent border-b border-white/20 px-0 py-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-luxury-gold transition-colors"
                  required
                />
                <button
                  type="submit"
                  className="border-b border-white/20 px-4 py-3 text-luxury-gold hover:text-white transition-colors"
                  aria-label="Subscribe"
                >
                  <Send size={16} />
                </button>
              </form>
              {subscribed && (
                <p className="text-xs text-luxury-gold mt-3">
                  Thank you for subscribing.
                </p>
              )}
            </div>

            <p className="text-xs text-white/30">
              &copy; {new Date().getFullYear()} Bag It Up. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
