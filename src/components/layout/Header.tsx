"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore, useWishlistStore } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";
import { Search, ShoppingBag, Heart, User, Menu, X, LogOut, ArrowRight, Phone } from "lucide-react";
import { PHONE_TEL, PHONE_DISPLAY } from "@/lib/contact";

const navLinks = [
  { name: "Shop", href: "/products" },
  { name: "New", href: "/products?sort=newest" },
  { name: "Luxury", href: "/products?category=Luxury%20Collection" },
];

const mobileNavLinks = [
  { name: "Home", href: "/" },
  { name: "All Bags", href: "/products" },
  { name: "Tote Bags", href: "/products?category=Tote%20Bags" },
  { name: "Leather Bags", href: "/products?category=Leather%20Bags" },
  { name: "Sling Bags", href: "/products?category=Sling%20Bags" },
  { name: "Handbags", href: "/products?category=Handbags" },
  { name: "Luxury Collection", href: "/products?category=Luxury%20Collection" },
  { name: "New Arrivals", href: "/products?sort=newest" },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const totalItems = useCartStore((s) => s.totalItems());
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const { user, signOut } = useAuth();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  const headerBg = isScrolled || mobileMenuOpen
    ? "bg-white/95 backdrop-blur-md border-b border-luxury-sand/60"
    : "bg-transparent";

  const textColor = isScrolled || mobileMenuOpen
    ? "text-luxury-black"
    : "text-white";

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${headerBg}`}>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 lg:h-20">
            <button
              className="lg:hidden p-2 -ml-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X size={21} className={textColor} /> : <Menu size={21} className={textColor} />}
            </button>

            <div className="hidden lg:flex items-center gap-10">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-xs tracking-[0.2em] uppercase font-medium transition-colors duration-300 ${
                    isScrolled ? "text-luxury-charcoal hover:text-luxury-gold" : "text-white/80 hover:text-white"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <Link href="/" className="lg:absolute lg:left-1/2 lg:-translate-x-1/2">
              <h1 className={`font-serif text-xl sm:text-2xl tracking-[0.12em] sm:tracking-[0.15em] transition-all duration-300 ${textColor}`}>
                BAG <span className="font-light">IT UP</span>
              </h1>
            </Link>

            <div className="flex items-center gap-3 sm:gap-5">
              {/* Real local number — a walkable, callable human is our #1 trust signal.
                  Icon-only on mobile (tap to call), full number on desktop. */}
              <a
                href={`tel:${PHONE_TEL}`}
                className={`flex items-center gap-1.5 transition-colors ${textColor} hover:text-luxury-gold`}
                aria-label={`Call us at ${PHONE_DISPLAY}`}
              >
                <Phone size={18} strokeWidth={1.5} />
                <span className="hidden xl:inline text-xs tracking-[0.1em] font-medium">{PHONE_DISPLAY}</span>
              </a>

              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className={`p-1.5 sm:p-2 transition-colors ${textColor} hover:text-luxury-gold`}
                aria-label="Search"
              >
                <Search size={19} strokeWidth={1.5} />
              </button>

              <Link
                href="/account/wishlist"
                aria-label="My Favourites"
                className={`hidden sm:block p-1.5 sm:p-2 transition-colors relative ${textColor} hover:text-luxury-gold`}
              >
                <Heart size={19} strokeWidth={1.5} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-luxury-gold text-white text-[9px] rounded-full flex items-center justify-center font-medium">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                href={user ? (user.user_metadata?.role === "admin" ? "/admin" : "/account") : "/auth/login"}
                className={`hidden sm:block p-1.5 sm:p-2 transition-colors relative ${textColor} hover:text-luxury-gold`}
              >
                <User size={19} strokeWidth={1.5} />
                {user && <span className="absolute top-0 right-0 w-2 h-2 bg-green-500 rounded-full" />}
              </Link>

              <Link
                href="/cart"
                className={`p-1.5 sm:p-2 transition-colors relative ${textColor} hover:text-luxury-gold`}
              >
                <ShoppingBag size={19} strokeWidth={1.5} />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-luxury-gold text-white text-[9px] rounded-full flex items-center justify-center font-medium">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-luxury-sand bg-white overflow-hidden"
            >
              <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchQuery.trim()) {
                      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`;
                      setSearchOpen(false);
                    }
                  }}
                  className="flex items-center gap-3"
                >
                  <Search size={18} className="text-luxury-taupe flex-shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for luxury bags..."
                    className="flex-1 bg-transparent border-none outline-none text-base text-luxury-black placeholder:text-luxury-taupe"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                    className="text-luxury-taupe hover:text-luxury-black p-1"
                  >
                    <X size={18} />
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed top-0 left-0 bottom-0 z-40 w-[85%] max-w-[380px] bg-white shadow-2xl lg:hidden flex flex-col safe-bottom"
            >
              <div className="flex items-center justify-between p-5 border-b border-luxury-sand/50">
                <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                  <h2 className="font-serif text-lg tracking-[0.1em] text-luxury-black">
                    BAG <span className="font-light">IT UP</span>
                  </h2>
                </Link>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 -mr-2" aria-label="Close">
                  <X size={20} className="text-luxury-black" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 px-5">
                <div className="space-y-5">
                  {mobileNavLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-base text-luxury-black font-medium hover:text-luxury-gold transition-colors py-1"
                    >
                      {link.name}
                    </Link>
                  ))}
                </div>

                <div className="mt-8 pt-8 border-t border-luxury-sand space-y-5">
                  <Link
                    href="/account/wishlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 text-sm text-luxury-taupe hover:text-luxury-black transition-colors"
                  >
                    <Heart size={18} strokeWidth={1.5} /> My Favourites
                    {wishlistCount > 0 && (
                      <span className="text-luxury-gold text-xs">({wishlistCount})</span>
                    )}
                  </Link>
                  {user ? (
                    <>
                      <Link
                        href={user.user_metadata?.role === "admin" ? "/admin" : "/account"}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 text-sm text-luxury-taupe hover:text-luxury-black transition-colors"
                      >
                        <User size={18} strokeWidth={1.5} /> {user.user_metadata?.role === "admin" ? "Admin Panel" : "My Account"}
                      </Link>
                      <button
                        onClick={() => { signOut(); setMobileMenuOpen(false); }}
                        className="flex items-center gap-3 text-sm text-red-400 hover:text-red-600 transition-colors"
                      >
                        <LogOut size={18} strokeWidth={1.5} /> Sign Out
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/auth/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 text-sm text-luxury-black font-medium"
                    >
                      Sign In <ArrowRight size={14} />
                    </Link>
                  )}
                </div>

                <div className="mt-8 pt-8 border-t border-luxury-sand">
                  <a href={`tel:${PHONE_TEL}`} className="flex items-center gap-3 text-sm text-luxury-black font-medium mb-2">
                    <Phone size={18} strokeWidth={1.5} className="text-luxury-gold" /> {PHONE_DISPLAY}
                  </a>
                  <p className="text-[12px] text-luxury-taupe leading-relaxed">
                    Visit our shop: Lalbazar, near Eves Garden School, Srinagar. Pay on delivery — cash or UPI.
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="h-14 sm:h-16 lg:h-20" />
    </>
  );
}
