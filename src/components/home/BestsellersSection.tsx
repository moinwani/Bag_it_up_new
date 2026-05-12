"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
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
}

export function BestsellersSection() {
  const [products, setProducts] = useState<Product[]>([]);
  const addItem = useCartStore((s) => s.addItem);
  const wishlistItems = useWishlistStore((s) => s.items);

  useEffect(() => {
    fetch("/api/products?bestseller=true&limit=4")
      .then((res) => res.json())
      .then((data) => setProducts(data.products || data))
      .catch(() => {
        setProducts([
          {
            _id: "5", name: "The Milano", price: 28900, rating: 4.8, reviewCount: 124,
            images: ["https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600&q=80"],
            category: "Handbags", slug: "the-milano",
          },
          {
            _id: "6", name: "Vintage Leather Crossbody", price: 19900, compareAtPrice: 25900,
            rating: 4.9, reviewCount: 89,
            images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80"],
            category: "Leather Bags", slug: "vintage-crossbody",
          },
          {
            _id: "7", name: "The Soho Sling", price: 15900, rating: 4.7, reviewCount: 56,
            images: ["https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=600&q=80"],
            category: "Sling Bags", slug: "soho-sling",
          },
          {
            _id: "8", name: "Executive Briefcase", price: 39900, rating: 4.9, reviewCount: 212,
            images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80"],
            category: "Leather Bags", slug: "executive-briefcase",
          },
        ]);
      });
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="py-24 md:py-32 bg-white">
      <div className="max-w-[1440px] mx-auto px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-luxury-gold text-xs tracking-[0.3em] uppercase font-medium mb-4 block">
            Most Loved
          </span>
          <h2 className="font-serif text-4xl md:text-5xl text-luxury-black">
            Bestsellers
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((product, index) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="group"
            >
              <div className="relative overflow-hidden aspect-[3/4] mb-6 luxury-card">
                <Link href={`/products/${product.slug}`}>
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
                <div className="absolute bottom-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                  <button
                    onClick={() => {
                      const ws = useWishlistStore.getState();
                      ws.isInWishlist(product._id) ? ws.removeItem(product._id) : ws.addItem(product._id);
                    }}
                    className="w-10 h-10 bg-white flex items-center justify-center shadow-lg hover:bg-luxury-gold hover:text-white transition-all"
                    aria-label="Wishlist"
                  >
                    <Heart size={16} fill={wishlistItems.includes(product._id) ? "#c9a96e" : "none"} />
                  </button>
                  <button
                    onClick={() => addItem({ productId: product._id, name: product.name, price: product.price, image: product.images[0], quantity: 1 })}
                    className="w-10 h-10 bg-white flex items-center justify-center shadow-lg hover:bg-luxury-gold hover:text-white transition-all"
                    aria-label="Add to cart"
                  >
                    <ShoppingBag size={16} />
                  </button>
                </div>
              </div>

              <Link href={`/products/${product.slug}`}>
                <p className="text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">{product.category}</p>
                <h3 className="font-serif text-lg text-luxury-black mb-2 group-hover:text-luxury-gold transition-colors">{product.name}</h3>
                <div className="flex items-center gap-1 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={12} fill={i < Math.round(product.rating) ? "#c9a96e" : "none"} className={i < Math.round(product.rating) ? "text-luxury-gold" : "text-luxury-sand"} />
                  ))}
                  <span className="text-xs text-luxury-taupe ml-1">({product.reviewCount})</span>
                </div>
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
      </div>
    </section>
  );
}
