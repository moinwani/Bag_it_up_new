"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore, useWishlistStore } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";
import { Search, ShoppingBag, Heart, User, Menu, X, ChevronDown, LogOut } from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  {
    name: "Shop",
    href: "/products",
    children: [
      { name: "All Bags", href: "/products" },
      { name: "Tote Bags", href: "/products?category=Tote%20Bags" },
      { name: "Leather Bags", href: "/products?category=Leather%20Bags" },
      { name: "Sling Bags", href: "/products?category=Sling%20Bags" },
      { name: "Handbags", href: "/products?category=Handbags" },
      { name: "Luxury Collection", href: "/products?category=Luxury%20Collection" },
    ],
  },
  { name: "New Arrivals", href: "/products?sort=newest" },
  { name: "Collections", href: "/products?category=Luxury%20Collection" },
  { name: "About", href: "#" },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const totalItems = useCartStore((s) => s.totalItems());
  const wishlistCount = typeof window !== "undefined" ? useWishlistStore.getState().items.length : 0;
  const { user, signOut } = useAuth();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-sm"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-8">
          <div className="flex items-center justify-between h-20">
            <button
              className="lg:hidden p-2 -ml-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.slice(0, 3).map((link) => (
                <div
                  key={link.name}
                  className="relative"
                  onMouseEnter={() => link.children && setActiveDropdown(link.name)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <Link
                    href={link.href}
                    className="text-xs tracking-[0.2em] uppercase font-medium text-luxury-charcoal hover:text-luxury-gold transition-colors duration-300 py-8 flex items-center gap-1"
                  >
                    {link.name}
                    {link.children && <ChevronDown size={12} />}
                  </Link>

                  {link.children && activeDropdown === link.name && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full left-0 bg-white shadow-xl min-w-[220px] py-4 px-2"
                    >
                      {link.children.map((child) => (
                        <Link
                          key={child.name}
                          href={child.href}
                          className="block px-5 py-2.5 text-sm text-luxury-charcoal hover:text-luxury-gold hover:bg-luxury-beige/50 transition-all duration-200"
                        >
                          {child.name}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </div>
              ))}
            </nav>

            <Link href="/" className="absolute left-1/2 -translate-x-1/2">
              <h1
                className={`font-serif text-2xl tracking-[0.15em] transition-all duration-500 ${
                  isScrolled ? "text-luxury-black" : "text-white"
                }`}
              >
                BAG <span className="font-light">IT UP</span>
              </h1>
            </Link>

            <div className="flex items-center gap-5">
              {!isScrolled && (
                <nav className="hidden lg:flex items-center gap-8 mr-8">
                  {navLinks.slice(3).map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      className="text-xs tracking-[0.2em] uppercase font-medium text-white/80 hover:text-white transition-colors duration-300"
                    >
                      {link.name}
                    </Link>
                  ))}
                </nav>
              )}

              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 hover:text-luxury-gold transition-colors"
                aria-label="Search"
              >
                <Search size={20} />
              </button>

              <Link
                href="/account/wishlist"
                className="p-2 hover:text-luxury-gold transition-colors relative"
              >
                <Heart size={20} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-luxury-gold text-white text-[10px] rounded-full flex items-center justify-center font-medium">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                href={user ? "/admin" : "/auth/login"}
                className="hidden sm:block p-2 hover:text-luxury-gold transition-colors relative group"
              >
                <User size={20} />
                {user && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full" />
                )}
              </Link>

              <Link
                href="/cart"
                className="p-2 hover:text-luxury-gold transition-colors relative"
              >
                <ShoppingBag size={20} />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-luxury-gold text-white text-[10px] rounded-full flex items-center justify-center font-medium">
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
              <div className="max-w-[1440px] mx-auto px-8 py-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchQuery.trim()) {
                      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`;
                    }
                  }}
                  className="flex items-center gap-3"
                >
                  <Search size={18} className="text-luxury-taupe" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for luxury bags..."
                    className="flex-1 bg-transparent border-none outline-none text-lg text-luxury-black placeholder:text-luxury-taupe"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="text-luxury-taupe hover:text-luxury-black"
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
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="absolute top-0 left-0 bottom-0 w-[85%] max-w-sm bg-white shadow-2xl overflow-y-auto"
            >
              <div className="p-8 pt-24">
                <nav className="flex flex-col gap-1">
                  {navLinks.map((link) => (
                    <div key={link.name}>
                      <Link
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block py-4 text-lg tracking-[0.1em] uppercase font-medium text-luxury-black hover:text-luxury-gold transition-colors border-b border-luxury-sand"
                      >
                        {link.name}
                      </Link>
                      {link.children && (
                        <div className="py-2 pl-4 flex flex-col gap-1">
                          {link.children.map((child) => (
                            <Link
                              key={child.name}
                              href={child.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className="py-2.5 text-sm text-luxury-taupe hover:text-luxury-gold transition-colors"
                            >
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </nav>
                <div className="mt-8 pt-8 border-t border-luxury-sand space-y-2">
                  <Link
                    href={user ? "/admin" : "/auth/login"}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 py-2 text-sm text-luxury-taupe hover:text-luxury-gold transition-colors"
                  >
                    <User size={18} /> {user ? "Admin Panel" : "Sign In"}
                  </Link>
                  {user && (
                    <button
                      onClick={() => { signOut(); setMobileMenuOpen(false); }}
                      className="flex items-center gap-3 py-2 text-sm text-red-400 hover:text-red-500 transition-colors w-full"
                    >
                      <LogOut size={18} /> Sign Out
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="h-20" />
    </>
  );
}
