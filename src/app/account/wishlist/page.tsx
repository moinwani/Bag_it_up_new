"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Heart, ShoppingBag, X } from "lucide-react";
import { useWishlistStore, useCartStore } from "@/lib/store";

const wishlistProducts = [
  { _id: "1", name: "The Signature Tote", price: 24900, image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80", category: "Tote Bags", slug: "signature-tote" },
  { _id: "3", name: "Evening Clutch Noir", price: 18900, image: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&q=80", category: "Handbags", slug: "evening-clutch-noir" },
  { _id: "4", name: "The Luxe Carryall", price: 45900, image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&q=80", category: "Luxury Collection", slug: "luxe-carryall" },
  { _id: "5", name: "The Milano", price: 28900, image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&q=80", category: "Handbags", slug: "the-milano" },
];

export default function WishlistPage() {
  const wishlistItems = useWishlistStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const displayedProducts = wishlistProducts.filter((p) => wishlistItems.includes(p._id));

  if (displayedProducts.length === 0) {
    return (
      <div className="min-h-screen bg-luxury-cream">
        <div className="max-w-[1440px] mx-auto px-8 py-12">
          <Link href="/account" className="inline-flex items-center gap-2 text-sm text-luxury-taupe hover:text-luxury-black mb-8">
            <ArrowLeft size={16} /> Back to Account
          </Link>
          <div className="text-center py-20">
            <Heart size={48} className="mx-auto mb-6 text-luxury-taupe/40" />
            <h1 className="font-serif text-3xl text-luxury-black mb-4">Your Wishlist is Empty</h1>
            <p className="text-luxury-taupe mb-8">Save your favorite pieces for later.</p>
            <Link href="/products" className="btn-luxury inline-block">Explore Collection</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-8 py-12">
        <Link href="/account" className="inline-flex items-center gap-2 text-sm text-luxury-taupe hover:text-luxury-black mb-8">
          <ArrowLeft size={16} /> Back to Account
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-serif text-4xl text-luxury-black mb-2">My Wishlist</h1>
          <p className="text-luxury-taupe text-sm mb-12">{displayedProducts.length} saved item{displayedProducts.length > 1 ? "s" : ""}</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {displayedProducts.map((product, index) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <div className="relative overflow-hidden aspect-[3/4] mb-6 luxury-card">
                <Link href={`/products/${product.slug}`}>
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </Link>
                <button
                  onClick={() => useWishlistStore.getState().removeItem(product._id)}
                  className="absolute top-4 right-4 w-8 h-8 bg-white flex items-center justify-center shadow-lg hover:bg-red-500 hover:text-white transition-all"
                >
                  <X size={14} />
                </button>
              </div>
              <Link href={`/products/${product.slug}`}>
                <p className="text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">{product.category}</p>
                <h3 className="font-serif text-lg text-luxury-black mb-2 group-hover:text-luxury-gold transition-colors">{product.name}</h3>
                <span className="text-sm font-medium text-luxury-black">&#8377;{product.price.toLocaleString("en-IN")}</span>
              </Link>
              <button
                onClick={() => addItem({ productId: product._id, name: product.name, price: product.price, image: product.image, quantity: 1 })}
                className="mt-3 btn-luxury-outline w-full flex items-center justify-center gap-2 text-xs py-2.5"
              >
                <ShoppingBag size={14} /> Add to Cart
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
