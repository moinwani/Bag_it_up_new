"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Heart, ShoppingBag, Search, SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { useCartStore, useWishlistStore } from "@/lib/store";

interface Product {
  _id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  category: string;
  slug: string;
  rating: number;
  reviewCount: number;
  material: string;
}

const categories = ["All", "Tote Bags", "Leather Bags", "Sling Bags", "Handbags", "Luxury Collection"];
const sortOptions = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Best Selling", value: "bestselling" },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "All");
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "newest");
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000]);
  const addItem = useCartStore((s) => s.addItem);
  const wishlistItems = useWishlistStore((s) => s.items);

  useEffect(() => {
    setLoading(true);
    fetch("/api/products?limit=50")
      .then((res) => res.json())
      .then((data) => {
        const prods = data.products || data;
        setProducts(prods);
        setFilteredProducts(prods);
        setLoading(false);
      })
      .catch(() => {
        const dummyProducts: Product[] = [
          { _id: "1", name: "The Signature Tote", price: 24900, compareAtPrice: 29900, images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80"], category: "Tote Bags", slug: "signature-tote", rating: 4.8, reviewCount: 156, material: "Italian Leather" },
          { _id: "2", name: "Italian Leather Satchel", price: 34900, images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80"], category: "Leather Bags", slug: "italian-leather-satchel", rating: 4.9, reviewCount: 89, material: "Full-grain Leather" },
          { _id: "3", name: "Evening Clutch Noir", price: 18900, compareAtPrice: 22900, images: ["https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80"], category: "Handbags", slug: "evening-clutch-noir", rating: 4.7, reviewCount: 67, material: "Satin & Leather" },
          { _id: "4", name: "The Luxe Carryall", price: 45900, images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80"], category: "Luxury Collection", slug: "luxe-carryall", rating: 5.0, reviewCount: 42, material: "Croc-embossed Leather" },
          { _id: "5", name: "The Milano", price: 28900, images: ["https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600&q=80"], category: "Handbags", slug: "the-milano", rating: 4.8, reviewCount: 124, material: "Pebbled Leather" },
          { _id: "6", name: "Vintage Leather Crossbody", price: 19900, compareAtPrice: 25900, images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80"], category: "Leather Bags", slug: "vintage-crossbody", rating: 4.9, reviewCount: 89, material: "Vintage Leather" },
          { _id: "7", name: "The Soho Sling", price: 15900, images: ["https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=600&q=80"], category: "Sling Bags", slug: "soho-sling", rating: 4.7, reviewCount: 56, material: "Nylon & Leather" },
          { _id: "8", name: "Executive Briefcase", price: 39900, images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80"], category: "Leather Bags", slug: "executive-briefcase", rating: 4.9, reviewCount: 212, material: "Full-grain Leather" },
          { _id: "9", name: "The Kyoto Tote", price: 22900, images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80"], category: "Tote Bags", slug: "kyoto-tote", rating: 4.6, reviewCount: 38, material: "Canvas & Leather" },
          { _id: "10", name: "Mini Saddle Bag", price: 18900, images: ["https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80"], category: "Sling Bags", slug: "mini-saddle", rating: 4.8, reviewCount: 73, material: "Smooth Leather" },
          { _id: "11", name: "The Palermo Hobo", price: 27900, images: ["https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=600&q=80"], category: "Handbags", slug: "palermo-hobo", rating: 4.7, reviewCount: 91, material: "Supple Leather" },
          { _id: "12", name: "Quilted Evening Bag", price: 31900, images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80"], category: "Luxury Collection", slug: "quilted-evening", rating: 4.9, reviewCount: 28, material: "Quilted Lambskin" },
        ];
        setProducts(dummyProducts);
        setFilteredProducts(dummyProducts);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let result = [...products];

    if (selectedCategory !== "All") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.material && p.material.toLowerCase().includes(q))
      );
    }

    result = result.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "bestselling":
        result.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      default:
        break;
    }

    setFilteredProducts(result);
  }, [selectedCategory, sortBy, searchQuery, priceRange, products]);

  return (
    <div className="min-h-screen bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-8 pt-12 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h1 className="font-serif text-4xl md:text-5xl text-luxury-black mb-4">Our Collection</h1>
          <p className="text-luxury-taupe text-lg">Discover your perfect companion from our curated selection of luxury bags.</p>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-10">
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-28">
              <h3 className="text-xs tracking-[0.2em] uppercase font-medium text-luxury-black mb-6">Categories</h3>
              <div className="flex flex-col gap-1 mb-10">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-left py-2.5 px-3 text-sm transition-colors ${
                      selectedCategory === cat
                        ? "text-luxury-gold font-medium bg-luxury-beige"
                        : "text-luxury-taupe hover:text-luxury-black"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <h3 className="text-xs tracking-[0.2em] uppercase font-medium text-luxury-black mb-6">Price Range</h3>
              <div className="space-y-3">
                <input
                  type="range"
                  min="0"
                  max="100000"
                  step="5000"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-luxury-taupe">
                  <span>&#8377;{priceRange[0].toLocaleString("en-IN")}</span>
                  <span>&#8377;{priceRange[1].toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-4 mb-10">
              <div className="flex-1 min-w-[200px] relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search bags..."
                  className="w-full pl-10 pr-4 py-3 bg-white border border-luxury-sand text-sm outline-none focus:border-luxury-gold transition-colors"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-luxury-taupe hover:text-luxury-black">
                    <X size={14} />
                  </button>
                )}
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden flex items-center gap-2 px-4 py-3 bg-white border border-luxury-sand text-sm text-luxury-taupe hover:text-luxury-black transition-colors"
              >
                <SlidersHorizontal size={16} /> Filters
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 bg-white border border-luxury-sand text-sm text-luxury-taupe outline-none focus:border-luxury-gold cursor-pointer appearance-none pr-10"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="lg:hidden overflow-hidden mb-8"
                >
                  <div className="p-6 bg-white border border-luxury-sand">
                    <h4 className="text-xs tracking-[0.2em] uppercase font-medium mb-4">Categories</h4>
                    <div className="flex flex-wrap gap-2 mb-6">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-4 py-2 text-xs border transition-colors ${
                            selectedCategory === cat
                              ? "bg-luxury-black text-white border-luxury-black"
                              : "border-luxury-sand text-luxury-taupe hover:border-luxury-black"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {loading ? (
              <div className="flex justify-center py-20">
                <div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-luxury-taupe text-lg">No products found.</p>
                <button onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }} className="mt-4 text-sm text-luxury-gold hover:underline">
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                {filteredProducts.map((product, index) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                    className="group"
                  >
                    <div className="relative overflow-hidden aspect-[3/4] mb-6 luxury-card">
                      <Link href={`/products/${product.slug}`}>
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      </Link>
                      {product.compareAtPrice && (
                        <span className="absolute top-4 left-4 bg-red-600 text-white text-[10px] tracking-[0.1em] uppercase px-3 py-1.5 font-medium">Sale</span>
                      )}
                      <div className="absolute bottom-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                        <button
                          onClick={() => { const ws = useWishlistStore.getState(); ws.isInWishlist(product._id) ? ws.removeItem(product._id) : ws.addItem(product._id); }}
                          className="w-10 h-10 bg-white flex items-center justify-center shadow-lg hover:bg-luxury-gold hover:text-white transition-all"
                        >
                          <Heart size={16} fill={wishlistItems.includes(product._id) ? "#c9a96e" : "none"} />
                        </button>
                        <button
                          onClick={() => addItem({ productId: product._id, name: product.name, price: product.price, image: product.images[0], quantity: 1 })}
                          className="w-10 h-10 bg-white flex items-center justify-center shadow-lg hover:bg-luxury-gold hover:text-white transition-all"
                        >
                          <ShoppingBag size={16} />
                        </button>
                      </div>
                    </div>
                    <Link href={`/products/${product.slug}`}>
                      <p className="text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">{product.category}</p>
                      <h3 className="font-serif text-lg text-luxury-black mb-2 group-hover:text-luxury-gold transition-colors">{product.name}</h3>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-luxury-black">&#8377;{product.price.toLocaleString("en-IN")}</span>
                        {product.compareAtPrice && (
                          <span className="text-sm text-luxury-taupe line-through">&#8377;{product.compareAtPrice.toLocaleString("en-IN")}</span>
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

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>}>
      <ProductsContent />
    </Suspense>
  );
}
