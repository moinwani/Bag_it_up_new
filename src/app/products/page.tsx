"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Heart, Search, SlidersHorizontal, X } from "lucide-react";
import { useWishlistStore } from "@/lib/store";

interface Product {
  _id: string; id: string; name: string; price: number; compareAtPrice?: number;
  images: string[]; category: string; slug: string; rating: number; reviewCount: number;
  material: string;
  stock?: number;
}

const categories = ["All", "Tote Bags", "Leather Bags", "Sling Bags", "Handbags", "Luxury Collection"];
const sortOptions = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "All");
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "newest");
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 5000]);
  const wishlistItems = useWishlistStore((s) => s.items);

  useEffect(() => {
    setLoading(true);
    fetch("/api/products?limit=50")
      .then((r) => r.json())
      .then((d) => { setProducts(d.products || d); setFiltered(d.products || d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = [...products];
    if (selectedCategory !== "All") result = result.filter((p) => p.category === selectedCategory);
    if (searchQuery) { const q = searchQuery.toLowerCase(); result = result.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)); }
    result = result.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);
    if (sortBy === "price-asc") result.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") result.sort((a, b) => b.price - a.price);
    setFiltered(result);
  }, [selectedCategory, sortBy, searchQuery, priceRange, products]);

  return (
    <div className="min-h-screen bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-16 sm:pb-24">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-8 sm:mb-12">
          <h1 className="font-serif text-[2rem] sm:text-4xl md:text-5xl text-luxury-black mb-2 sm:mb-4 leading-[1.1]">Our Collection</h1>
          <p className="text-luxury-taupe text-[15px] sm:text-lg">Discover your perfect companion from our curated selection.</p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
          <div className="hidden lg:block w-56 xl:w-64 flex-shrink-0">
            <div className="sticky top-24">
              <h3 className="text-[10px] sm:text-xs tracking-[0.2em] uppercase font-medium text-luxury-black mb-5 sm:mb-6">Categories</h3>
              <div className="flex flex-col gap-0.5 mb-8 sm:mb-10">
                {categories.map((cat) => (
                  <button key={cat} onClick={() => setSelectedCategory(cat)} className={`text-left py-2.5 px-3 text-[13px] sm:text-sm transition-colors ${selectedCategory === cat ? "text-luxury-gold font-medium bg-luxury-beige" : "text-luxury-taupe hover:text-luxury-black"}`}>{cat}</button>
                ))}
              </div>
              <h3 className="text-[10px] sm:text-xs tracking-[0.2em] uppercase font-medium text-luxury-black mb-5 sm:mb-6">Price Range</h3>
              <div className="space-y-3">
                <input type="range" min="0" max="5000" step="250" value={priceRange[1]} onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])} className="w-full accent-luxury-gold" />
                <div className="flex justify-between text-[11px] sm:text-xs text-luxury-taupe">
                  <span>&#8377;0</span><span>&#8377;{priceRange[1].toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mb-8 sm:mb-10">
              <div className="flex-1 min-w-[160px] relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search bags..." className="w-full pl-9 pr-8 py-2.5 sm:py-3 bg-white border border-luxury-sand text-[15px] sm:text-sm outline-none focus:border-luxury-gold transition-colors" />
                {searchQuery && <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-luxury-taupe hover:text-luxury-black p-1"><X size={13} /></button>}
              </div>
              <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden flex items-center gap-1.5 px-3 py-2.5 bg-white border border-luxury-sand text-[13px] text-luxury-taupe active:text-luxury-black transition-colors"><SlidersHorizontal size={15} /> Filters</button>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-3 py-2.5 bg-white border border-luxury-sand text-[13px] sm:text-sm text-luxury-taupe outline-none focus:border-luxury-gold">
                {sortOptions.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
              </select>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="lg:hidden overflow-hidden mb-6 sm:mb-8">
                  <div className="p-4 sm:p-6 bg-white border border-luxury-sand">
                    <h4 className="text-[10px] sm:text-xs tracking-[0.2em] uppercase font-medium mb-3 sm:mb-4">Categories</h4>
                    <div className="flex flex-wrap gap-2">
                      {categories.map((cat) => (
                        <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-3 py-2 text-[12px] sm:text-xs border transition-colors ${selectedCategory === cat ? "bg-luxury-black text-white border-luxury-black" : "border-luxury-sand text-luxury-taupe active:border-luxury-black"}`}>{cat}</button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {loading ? (
              <ProductGridSkeleton />
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 sm:py-20"><p className="text-luxury-taupe text-[15px]">No products found.</p><button onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }} className="mt-3 text-sm text-luxury-gold hover:underline">Clear filters</button></div>
            ) : (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5 xl:gap-8">
                {filtered.map((product, i) => (
                  <motion.div key={product._id || product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.03 }} className="group">
                    <div className="relative overflow-hidden aspect-[3/4] mb-3 sm:mb-5 luxury-card">
                      <Link href={`/products/${product.slug}`}>
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-active:scale-[1.03]" loading="lazy" />
                      </Link>
                      <button
                        onClick={() => { const ws = useWishlistStore.getState(); ws.isInWishlist(product._id || product.id) ? ws.removeItem(product._id || product.id) : ws.addItem(product._id || product.id); }}
                        className="absolute top-2 right-2 sm:top-3 sm:right-3 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 flex items-center justify-center shadow-md active:scale-95 transition-transform z-10"
                        aria-label="Save to My Favourites"
                      >
                        <Heart size={16} strokeWidth={1.5} fill={wishlistItems.includes(product._id || product.id) ? "#B8934A" : "none"} className={wishlistItems.includes(product._id || product.id) ? "text-luxury-gold" : "text-luxury-black"} />
                      </button>
                      {product.stock != null && product.stock > 0 && product.stock <= 5 && (
                        <span className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-white/95 text-luxury-terracotta text-[10px] sm:text-[11px] font-medium px-2 py-1">Only {product.stock} left</span>
                      )}
                    </div>
                    <Link href={`/products/${product.slug}`}>
                      <p className="text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5">{product.category}</p>
                      <h3 className="font-serif text-[15px] sm:text-lg text-luxury-black mb-1.5 leading-[1.2] group-hover:text-luxury-gold transition-colors">{product.name}</h3>
                      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <span className="text-[13px] sm:text-sm font-medium">&#8377;{product.price.toLocaleString("en-IN")}</span>
                        {product.compareAtPrice && (
                          <>
                            <span className="text-[11px] sm:text-sm text-luxury-taupe line-through">&#8377;{product.compareAtPrice.toLocaleString("en-IN")}</span>
                            <span className="text-[10px] sm:text-[11px] bg-luxury-sage/10 text-luxury-sage px-1.5 py-0.5 font-medium">Save &#8377;{(product.compareAtPrice - product.price).toLocaleString("en-IN")}</span>
                          </>
                        )}
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Skeleton, never a spinner — a shaped placeholder reads as "content is
// coming" instead of "something is broken," and holds layout steady.
function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5 xl:gap-8">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[3/4] mb-3 sm:mb-5 bg-luxury-sand/50" />
          <div className="h-2.5 w-16 bg-luxury-sand/50 mb-2" />
          <div className="h-4 w-3/4 bg-luxury-sand/50 mb-2" />
          <div className="h-3.5 w-12 bg-luxury-sand/50" />
        </div>
      ))}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-luxury-cream">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-16 sm:pb-24">
          <ProductGridSkeleton />
        </div>
      </div>
    }>
      <ProductsContent />
    </Suspense>
  );
}
