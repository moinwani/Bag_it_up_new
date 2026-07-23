"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Minus, Plus, X, ShoppingBag, ArrowLeft, Truck, Heart } from "lucide-react";
import { useCartStore, useWishlistStore, CartItem } from "@/lib/store";
import { deliveryFeeFor, FREE_DELIVERY_THRESHOLD } from "@/lib/delivery";

interface Suggestion {
  _id: string; id: string; name: string; price: number; images: string[]; slug: string; stock?: number;
}

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart, addItem } = useCartStore();
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const subtotal = totalPrice();
  const shipping = deliveryFeeFor(subtotal);
  const total = subtotal + shipping;

  const [lastRemoved, setLastRemoved] = useState<CartItem | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  useEffect(() => {
    if (!lastRemoved) return;
    const t = setTimeout(() => setLastRemoved(null), 5000);
    return () => clearTimeout(t);
  }, [lastRemoved]);

  // "You might also like" — small AOV-recovery row, not a distraction.
  useEffect(() => {
    fetch("/api/products?bestseller=true&limit=6")
      .then((r) => r.json())
      .then((d) => {
        const inCart = new Set(items.map((i) => i.productId));
        setSuggestions((d.products || []).filter((p: Suggestion) => !inCart.has(p._id || p.id)).slice(0, 3));
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRemove = (item: CartItem) => {
    removeItem(item.productId, item.color, item.size);
    setLastRemoved(item);
  };

  const handleUndo = () => {
    if (!lastRemoved) return;
    addItem(lastRemoved);
    setLastRemoved(null);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[80svh] flex items-center justify-center bg-luxury-cream px-5">
        <div className="text-center max-w-md">
          <ShoppingBag size={40} className="mx-auto mb-5 text-luxury-taupe/30" strokeWidth={1} />
          <h1 className="font-serif text-2xl sm:text-3xl text-luxury-black mb-3">Your Cart is Empty</h1>
          <p className="text-luxury-taupe text-[14px] mb-6 sm:mb-8">Find a bag you love and it'll show up here.</p>
          <Link href="/products" className="btn-luxury inline-flex items-center justify-center gap-2 sm:w-auto">
            <ArrowLeft size={15} /> Explore Collection
          </Link>
          {wishlistCount > 0 && (
            <Link href="/account/wishlist" className="block mt-4 text-[13px] text-luxury-taupe hover:text-luxury-black">
              Or see your {wishlistCount} favourite{wishlistCount > 1 ? "s" : ""}
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-8 sm:py-12 pb-28 lg:pb-12">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="font-serif text-2xl sm:text-4xl text-luxury-black mb-1 sm:mb-2">Shopping Cart</h1>
          <p className="text-luxury-taupe text-[13px] sm:text-sm mb-8 sm:mb-12">{items.length} item{items.length > 1 ? "s" : ""}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {items.map((item, i) => (
              <motion.div key={`${item.productId}-${item.color ?? ""}-${item.size ?? ""}`} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="flex gap-4 p-4 sm:p-6 bg-white luxury-card">
                <Link href={`/products/${item.productId}`} className="w-20 h-24 sm:w-28 sm:h-32 flex-shrink-0 overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between gap-2">
                      <Link href={`/products/${item.productId}`} className="font-serif text-[15px] sm:text-lg text-luxury-black active:text-luxury-gold transition-colors leading-[1.2]">{item.name}</Link>
                      <button onClick={() => handleRemove(item)} className="w-8 h-8 -mr-1 -mt-1 flex items-center justify-center text-luxury-taupe active:text-red-500 transition-colors shrink-0" aria-label="Remove"><X size={16} /></button>
                    </div>
                    {(item.color || item.size) && <p className="text-[11px] text-luxury-taupe mt-0.5">{[item.color && `Color: ${item.color}`, item.size && `Size: ${item.size}`].filter(Boolean).join(" · ")}</p>}
                    <p className="text-[13px] sm:text-sm font-medium text-luxury-black mt-1.5">&#8377;{item.price.toLocaleString("en-IN")}</p>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-luxury-sand">
                      <button onClick={() => updateQuantity(item.productId, item.quantity - 1, item.color, item.size)} className="w-11 h-11 flex items-center justify-center active:bg-luxury-beige transition-colors"><Minus size={13} /></button>
                      <span className="px-3 text-[13px] border-x border-luxury-sand min-w-[36px] text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, item.quantity + 1, item.color, item.size)} disabled={item.stock != null && item.quantity >= item.stock} className="w-11 h-11 flex items-center justify-center active:bg-luxury-beige transition-colors disabled:opacity-30"><Plus size={13} /></button>
                    </div>
                    <p className="text-[13px] sm:text-sm font-medium">&#8377;{(item.price * item.quantity).toLocaleString("en-IN")}</p>
                  </div>
                </div>
              </motion.div>
            ))}
            <div className="flex gap-4 pt-2">
              <Link href="/products" className="flex items-center gap-1.5 text-[13px] text-luxury-taupe active:text-luxury-black transition-colors"><ArrowLeft size={14} /> Continue Shopping</Link>
              <button onClick={clearCart} className="text-[13px] text-luxury-taupe active:text-red-500 transition-colors ml-auto">Clear Cart</button>
            </div>

            {suggestions.length > 0 && (
              <div className="pt-6 sm:pt-8 border-t border-luxury-sand">
                <h3 className="text-[10px] sm:text-xs tracking-[0.15em] uppercase font-medium text-luxury-black mb-3 sm:mb-4">You Might Also Like</h3>
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  {suggestions.map((p) => (
                    <Link key={p._id || p.id} href={`/products/${p.slug}`} className="group/s">
                      <div className="aspect-square overflow-hidden mb-2 bg-white">
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover transition-transform duration-500 group-hover/s:scale-105" loading="lazy" />
                      </div>
                      <p className="text-[11px] sm:text-[12px] text-luxury-black leading-tight line-clamp-2">{p.name}</p>
                      <p className="text-[11px] sm:text-[12px] text-luxury-taupe mt-0.5">&#8377;{p.price.toLocaleString("en-IN")}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="bg-white p-6 sm:p-8 luxury-card lg:sticky lg:top-24">
              <h3 className="font-serif text-lg sm:text-xl text-luxury-black mb-5 sm:mb-6">Order Summary</h3>
              <div className="mb-5 sm:mb-6">
                {shipping > 0 ? (
                  <p className="text-[12px] sm:text-[13px] text-luxury-black mb-2">
                    Add <span className="font-medium">&#8377;{(FREE_DELIVERY_THRESHOLD - subtotal).toLocaleString("en-IN")}</span> more for <span className="font-medium text-luxury-sage">FREE delivery</span>
                  </p>
                ) : (
                  <p className="text-[12px] sm:text-[13px] text-luxury-sage mb-2 flex items-center gap-1.5"><Truck size={13} /> You&rsquo;ve unlocked FREE delivery</p>
                )}
                <div className="h-1.5 bg-luxury-sand/60 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${shipping === 0 ? "bg-luxury-sage" : "bg-luxury-gold"}`}
                    initial={false}
                    animate={{ width: `${Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100)}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>
              <div className="space-y-3 sm:space-y-4 mb-5 sm:mb-6">
                <div className="flex justify-between text-[13px] sm:text-sm"><span className="text-luxury-taupe">Subtotal</span><span className="text-luxury-black font-medium">&#8377;{subtotal.toLocaleString("en-IN")}</span></div>
                <div className="flex justify-between text-[13px] sm:text-sm"><span className="text-luxury-taupe flex items-center gap-1.5"><Truck size={13} /> Delivery</span><span className="text-luxury-black">{shipping === 0 ? <span className="text-luxury-sage">Free</span> : <>&#8377;{shipping}</>}</span></div>
              </div>
              <div className="border-t border-luxury-sand pt-4 mb-6 sm:mb-8">
                <div className="flex justify-between"><span className="text-base font-medium text-luxury-black">Total</span><span className="text-base sm:text-lg font-medium text-luxury-black">&#8377;{total.toLocaleString("en-IN")}</span></div>
                <p className="text-[11px] sm:text-xs text-luxury-taupe mt-1">Incl. of all taxes</p>
              </div>
              <Link href="/checkout" className="hidden lg:block btn-luxury w-full text-center">Get My Order</Link>
              <p className="hidden lg:block text-[11px] sm:text-xs text-luxury-taupe text-center mt-3 sm:mt-4">Pay at your door · Cash or UPI</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky mobile CTA — mirrors the product page pattern */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-luxury-sand px-4 py-3 safe-bottom">
        <div className="flex items-center gap-3">
          <div className="shrink-0">
            <p className="text-[15px] font-medium text-luxury-black leading-none">&#8377;{total.toLocaleString("en-IN")}</p>
            <p className="text-[10px] text-luxury-taupe mt-0.5">Pay at your door · Cash or UPI</p>
          </div>
          <Link href="/checkout" className="btn-luxury flex-1 text-center py-3">Get My Order</Link>
        </div>
      </div>

      {/* Undo toast — never a confirm dialog */}
      <AnimatePresence>
        {lastRemoved && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-luxury-black text-white text-[13px] px-4 py-3 rounded-full shadow-lg flex items-center gap-3 whitespace-nowrap"
          >
            <span>Removed {lastRemoved.name}</span>
            <button onClick={handleUndo} className="text-luxury-gold font-medium active:text-white">Undo</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
