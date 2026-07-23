"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, ShoppingBag, ArrowRight } from "lucide-react";
import { useCartStore, useWishlistStore } from "@/lib/store";

interface Product {
  _id: string; id: string; name: string; price: number; compareAtPrice?: number;
  images: string[]; category: string; slug: string; featured: boolean;
  stock?: number;
}

export function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const addItem = useCartStore((s) => s.addItem);
  const wishlistItems = useWishlistStore((s) => s.items);

  useEffect(() => {
    fetch("/api/products?featured=true&limit=4")
      .then((r) => r.json())
      .then((d) => setProducts(d.products || d))
      .catch(() => {});
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 md:py-32 bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 sm:mb-16"
        >
          <div>
            <span className="text-luxury-gold text-[11px] sm:text-xs tracking-[0.3em] uppercase font-medium mb-3 sm:mb-4 block">Featured</span>
            <h2 className="font-serif text-[2rem] sm:text-4xl md:text-5xl text-luxury-black leading-[1.1]">Curated Selection</h2>
          </div>
          <Link href="/products" className="hidden sm:flex items-center gap-2 text-sm tracking-[0.1em] uppercase font-medium text-luxury-black hover:text-luxury-gold transition-colors mt-3">
            View All <ArrowRight size={16} />
          </Link>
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
                {product.compareAtPrice && (
                  <span className="absolute top-2 left-2 sm:top-4 sm:left-4 bg-luxury-gold text-white text-[9px] sm:text-[10px] tracking-[0.15em] uppercase px-2 py-1 sm:px-3 sm:py-1.5 font-medium">Sale</span>
                )}
                <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 flex flex-col gap-1.5 sm:gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0">
                  <button
                    onClick={() => { const ws = useWishlistStore.getState(); ws.isInWishlist(product._id || product.id) ? ws.removeItem(product._id || product.id) : ws.addItem(product._id || product.id); }}
                    className="w-9 h-9 sm:w-10 sm:h-10 bg-white flex items-center justify-center shadow-lg active:bg-luxury-gold active:text-white transition-all"
                    aria-label="Wishlist"
                  >
                    <Heart size={15} strokeWidth={1.5} fill={wishlistItems.includes(product._id || product.id) ? "#B8934A" : "none"} className={wishlistItems.includes(product._id || product.id) ? "text-luxury-gold" : ""} />
                  </button>
                  <button
                    onClick={() => addItem({ productId: product._id || product.id, name: product.name, price: product.price, image: product.images[0], quantity: 1, stock: product.stock })}
                    className="w-9 h-9 sm:w-10 sm:h-10 bg-white flex items-center justify-center shadow-lg active:bg-luxury-gold active:text-white transition-all"
                    aria-label="Add to cart"
                  >
                    <ShoppingBag size={15} strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              <Link href={`/products/${product.slug}`}>
                <p className="text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5">{product.category}</p>
                <h3 className="font-serif text-[15px] sm:text-lg text-luxury-black mb-1.5 leading-[1.2] group-hover:text-luxury-gold transition-colors">{product.name}</h3>
                <div className="flex items-center gap-2 sm:gap-3">
                  <span className="text-[13px] sm:text-sm font-medium text-luxury-black">&#8377;{product.price.toLocaleString("en-IN")}</span>
                  {product.compareAtPrice && (
                    <span className="text-[11px] sm:text-sm text-luxury-taupe line-through">&#8377;{product.compareAtPrice.toLocaleString("en-IN")}</span>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 text-center sm:hidden">
          <Link href="/products" className="btn-luxury-outline inline-flex items-center gap-2">View All <ArrowRight size={14} /></Link>
        </div>
      </div>
    </section>
  );
}
