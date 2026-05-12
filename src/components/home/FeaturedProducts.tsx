"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, ShoppingBag, ArrowRight } from "lucide-react";
import { useCartStore, useWishlistStore } from "@/lib/store";

interface Product {
  _id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  category: string;
  slug: string;
  featured: boolean;
}

export function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const addItem = useCartStore((s) => s.addItem);
  const wishlistItems = useWishlistStore((s) => s.items);

  useEffect(() => {
    fetch("/api/products?featured=true&limit=4")
      .then((res) => res.json())
      .then((data) => setProducts(data.products || data))
      .catch(() => {
        setProducts([
          {
            _id: "1", name: "The Signature Tote", price: 24900,
            compareAtPrice: 29900,
            images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80"],
            category: "Tote Bags", slug: "signature-tote", featured: true,
          },
          {
            _id: "2", name: "Italian Leather Satchel", price: 34900,
            images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80"],
            category: "Leather Bags", slug: "italian-leather-satchel", featured: true,
          },
          {
            _id: "3", name: "Evening Clutch Noir", price: 18900,
            compareAtPrice: 22900,
            images: ["https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80"],
            category: "Handbags", slug: "evening-clutch-noir", featured: true,
          },
          {
            _id: "4", name: "The Luxe Carryall", price: 45900,
            images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80"],
            category: "Luxury Collection", slug: "luxe-carryall", featured: true,
          },
        ]);
      });
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="py-24 md:py-32 bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-16"
        >
          <div>
            <span className="text-luxury-gold text-xs tracking-[0.3em] uppercase font-medium mb-4 block">
              Featured
            </span>
            <h2 className="font-serif text-4xl md:text-5xl text-luxury-black">
              Curated Selection
            </h2>
          </div>
          <Link
            href="/products"
            className="hidden md:flex items-center gap-2 text-sm tracking-[0.1em] uppercase font-medium text-luxury-black hover:text-luxury-gold transition-colors mt-4"
          >
            View All <ArrowRight size={16} />
          </Link>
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
                {product.compareAtPrice && (
                  <span className="absolute top-4 left-4 bg-luxury-gold text-white text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 font-medium">
                    Sale
                  </span>
                )}
                <div className="absolute bottom-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                  <button
                    onClick={() => {
                      const wishlistStore = useWishlistStore.getState();
                      wishlistStore.isInWishlist(product._id)
                        ? wishlistStore.removeItem(product._id)
                        : wishlistStore.addItem(product._id);
                    }}
                    className="w-10 h-10 bg-white flex items-center justify-center shadow-lg hover:bg-luxury-gold hover:text-white transition-all duration-300"
                    aria-label="Wishlist"
                  >
                    <Heart
                      size={16}
                      fill={
                        wishlistItems.includes(product._id)
                          ? "#c9a96e"
                          : "none"
                      }
                      className={
                        wishlistItems.includes(product._id)
                          ? "text-luxury-gold"
                          : ""
                      }
                    />
                  </button>
                  <button
                    onClick={() =>
                      addItem({
                        productId: product._id,
                        name: product.name,
                        price: product.price,
                        image: product.images[0],
                        quantity: 1,
                      })
                    }
                    className="w-10 h-10 bg-white flex items-center justify-center shadow-lg hover:bg-luxury-gold hover:text-white transition-all duration-300"
                    aria-label="Add to cart"
                  >
                    <ShoppingBag size={16} />
                  </button>
                </div>
              </div>

              <Link href={`/products/${product.slug}`}>
                <p className="text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">
                  {product.category}
                </p>
                <h3 className="font-serif text-lg text-luxury-black mb-2 group-hover:text-luxury-gold transition-colors">
                  {product.name}
                </h3>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-luxury-black">
                    &#8377;{product.price.toLocaleString("en-IN")}
                  </span>
                  {product.compareAtPrice && (
                    <span className="text-sm text-luxury-taupe line-through">
                      &#8377;{product.compareAtPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center md:hidden">
          <Link
            href="/products"
            className="btn-luxury-outline inline-flex items-center gap-2"
          >
            View All Products <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
