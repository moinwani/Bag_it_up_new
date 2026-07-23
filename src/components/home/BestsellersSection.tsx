"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/store";

interface Product {
  _id: string; id: string; name: string; price: number; compareAtPrice?: number;
  images: string[]; category: string; slug: string; rating: number; reviewCount: number;
  stock?: number;
}

export function BestsellersSection() {
  const [products, setProducts] = useState<Product[]>([]);
  const wishlistItems = useWishlistStore((s) => s.items);

  useEffect(() => {
    fetch("/api/products?bestseller=true&limit=4")
      .then((r) => r.json())
      .then((d) => setProducts(d.products || d))
      .catch(() => {});
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 md:py-32 bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-10 sm:mb-16"
        >
          <span className="text-luxury-gold text-[11px] sm:text-xs tracking-[0.3em] uppercase font-medium mb-3 sm:mb-4 block">Most Loved</span>
          <h2 className="font-serif text-[2rem] sm:text-4xl md:text-5xl text-luxury-black leading-[1.1]">Bestsellers</h2>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
          {products.map((product, i) => (
            <motion.div
              key={product._id || product.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group"
            >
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
                  <span className="text-[13px] sm:text-sm font-medium text-luxury-black">&#8377;{product.price.toLocaleString("en-IN")}</span>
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
      </div>
    </section>
  );
}
