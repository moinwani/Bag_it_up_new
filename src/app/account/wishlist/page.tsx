"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Heart, ShoppingBag, X } from "lucide-react";
import { useWishlistStore, useCartStore } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";

interface Product {
  _id: string; id: string; name: string; price: number; images: string[]; category: string; slug: string;
  stock?: number;
}

export default function WishlistPage() {
  const wishlistItems = useWishlistStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useWishlistStore((s) => s.removeItem);
  const { session } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (wishlistItems.length === 0) { setLoading(false); return; }

    const fetchProducts = wishlistItems.map((id) =>
      fetch(`/api/products/${id}`).then((r) => r.json()).then((d) => d.product).catch(() => null)
    );

    Promise.all(fetchProducts).then((results) => {
      setProducts(results.filter(Boolean));
      setLoading(false);
    });
  }, [wishlistItems]);

  useEffect(() => {
    if (session) {
      fetch("/api/wishlist", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      }).then((r) => r.json()).then((d) => {
        if (d.product_ids) {
          d.product_ids.forEach((id: string) => {
            if (!wishlistItems.includes(id)) useWishlistStore.getState().addItem(id);
          });
        }
      }).catch(() => {});
    }
  }, [session]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-7 h-7 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (products.length === 0) {
    return (
      <div className="min-h-screen bg-luxury-cream">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
          <Link href="/account" className="inline-flex items-center gap-2 text-[13px] text-luxury-taupe hover:text-luxury-black mb-6 sm:mb-8">
            <ArrowLeft size={15} /> Back to Account
          </Link>
          <div className="text-center py-16">
            <Heart size={40} className="mx-auto mb-5 text-luxury-taupe/30" strokeWidth={1} />
            <h1 className="font-serif text-2xl sm:text-3xl text-luxury-black mb-3">No Favourites Yet</h1>
            <p className="text-luxury-taupe text-[14px] mb-6 sm:mb-8">Tap the &hearts; on any bag you love.</p>
            <Link href="/products" className="btn-luxury inline-block">Explore Collection</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <Link href="/account" className="inline-flex items-center gap-2 text-[13px] text-luxury-taupe hover:text-luxury-black mb-6 sm:mb-8">
          <ArrowLeft size={15} /> Back to Account
        </Link>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-serif text-2xl sm:text-4xl text-luxury-black mb-1 sm:mb-2">My Favourites</h1>
          <p className="text-luxury-taupe text-[13px] sm:text-sm mb-8 sm:mb-12">{products.length} saved item{products.length > 1 ? "s" : ""}</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
          {products.map((product, i) => {
            const outOfStock = product.stock != null && product.stock <= 0;
            const lowStock = !outOfStock && product.stock != null && product.stock <= 5;
            return (
              <motion.div key={product._id || product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="group">
                <div className="relative overflow-hidden aspect-[3/4] mb-3 sm:mb-5 luxury-card">
                  <Link href={`/products/${product.slug}`}>
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-active:scale-[1.03]" loading="lazy" />
                  </Link>
                  <button onClick={() => removeItem(product._id || product.id)} className="absolute top-2 right-2 w-9 h-9 rounded-full bg-white/95 flex items-center justify-center shadow-md active:scale-95 transition-transform" aria-label="Remove from favourites">
                    <X size={15} />
                  </button>
                  {/* Urgency on something she already feels ownership of is the
                      highest-leverage scarcity on the site — real stock only. */}
                  {lowStock && (
                    <span className="absolute bottom-2 left-2 bg-white/95 text-luxury-terracotta text-[10px] sm:text-[11px] font-medium px-2 py-1">Only {product.stock} left</span>
                  )}
                </div>
                <Link href={`/products/${product.slug}`}>
                  <p className="text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5">{product.category}</p>
                  <h3 className="font-serif text-[15px] sm:text-lg text-luxury-black mb-1.5 leading-[1.2] group-hover:text-luxury-gold transition-colors">{product.name}</h3>
                  <span className="text-[13px] sm:text-sm font-medium text-luxury-black">&#8377;{product.price.toLocaleString("en-IN")}</span>
                </Link>
                {outOfStock ? (
                  <p className="mt-3 text-[12px] text-luxury-taupe text-center py-2.5">Currently sold out</p>
                ) : (
                  <button
                    onClick={() => addItem({ productId: product._id || product.id, name: product.name, price: product.price, image: product.images[0], quantity: 1, stock: product.stock })}
                    className="mt-3 btn-luxury-outline w-full flex items-center justify-center gap-2 text-xs py-2.5 sm:w-auto"
                  >
                    <ShoppingBag size={14} /> Add to My Bag
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
