"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Minus, Plus, X, ShoppingBag, ArrowLeft, Tag, Truck } from "lucide-react";
import { useCartStore } from "@/lib/store";

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart } = useCartStore();
  const subtotal = totalPrice();
  const shipping = subtotal > 10000 ? 0 : 499;
  const estimatedTax = Math.round(subtotal * 0.12);
  const total = subtotal + shipping + estimatedTax;

  if (items.length === 0) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-luxury-cream">
        <div className="text-center max-w-md px-8">
          <ShoppingBag size={48} className="mx-auto mb-6 text-luxury-taupe/40" />
          <h1 className="font-serif text-3xl text-luxury-black mb-4">Your Cart is Empty</h1>
          <p className="text-luxury-taupe mb-8">Discover our exquisite collection of luxury bags and find your perfect companion.</p>
          <Link href="/products" className="btn-luxury inline-flex items-center gap-2">
            <ArrowLeft size={16} /> Explore Collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-8 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="font-serif text-4xl text-luxury-black mb-2">Shopping Cart</h1>
          <p className="text-luxury-taupe text-sm mb-12">{items.length} item{items.length > 1 ? "s" : ""} in your cart</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            {items.map((item, index) => (
              <motion.div
                key={item.productId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-6 p-6 bg-white luxury-card"
              >
                <Link href={`/products/${item.productId}`} className="w-28 h-32 flex-shrink-0 overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between">
                    <Link href={`/products/${item.productId}`} className="font-serif text-lg text-luxury-black hover:text-luxury-gold transition-colors">
                      {item.name}
                    </Link>
                    <button onClick={() => removeItem(item.productId)} className="p-1 text-luxury-taupe hover:text-red-500 transition-colors">
                      <X size={16} />
                    </button>
                  </div>
                  {item.size && <p className="text-xs text-luxury-taupe mt-1">Size: {item.size}</p>}
                  <p className="text-sm font-medium text-luxury-black mt-2">&#8377;{item.price.toLocaleString("en-IN")}</p>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border border-luxury-sand">
                      <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="px-3 py-2 hover:bg-luxury-beige transition-colors">
                        <Minus size={12} />
                      </button>
                      <span className="px-4 py-2 text-sm border-x border-luxury-sand min-w-[44px] text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="px-3 py-2 hover:bg-luxury-beige transition-colors">
                        <Plus size={12} />
                      </button>
                    </div>
                    <p className="text-sm font-medium text-luxury-black">
                      &#8377;{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}

            <div className="flex gap-4 pt-4">
              <Link href="/products" className="flex items-center gap-2 text-sm text-luxury-taupe hover:text-luxury-black transition-colors">
                <ArrowLeft size={16} /> Continue Shopping
              </Link>
              <button onClick={clearCart} className="text-sm text-luxury-taupe hover:text-red-500 transition-colors ml-auto">
                Clear Cart
              </button>
            </div>
          </div>

          <div>
            <div className="bg-white p-8 luxury-card sticky top-28">
              <h3 className="font-serif text-xl text-luxury-black mb-6">Order Summary</h3>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-luxury-taupe">Subtotal</span>
                  <span className="text-luxury-black font-medium">&#8377;{subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-luxury-taupe flex items-center gap-2"><Truck size={14} /> Shipping</span>
                  <span className="text-luxury-black">{shipping === 0 ? <span className="text-green-700">Free</span> : `₹${shipping.toLocaleString("en-IN")}`}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-luxury-taupe">Estimated Tax</span>
                  <span className="text-luxury-black">&#8377;{estimatedTax.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="flex gap-3 mb-6">
                <div className="flex-1 relative">
                  <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-taupe" />
                  <input type="text" placeholder="Coupon code" className="w-full pl-10 pr-3 py-3 text-sm border border-luxury-sand outline-none focus:border-luxury-gold" />
                </div>
                <button className="px-5 py-3 text-xs tracking-[0.1em] uppercase bg-luxury-black text-white font-medium hover:bg-luxury-gold hover:text-luxury-black transition-colors">
                  Apply
                </button>
              </div>

              <div className="border-t border-luxury-sand pt-4 mb-8">
                <div className="flex justify-between">
                  <span className="text-base font-medium text-luxury-black">Total</span>
                  <span className="text-lg font-medium text-luxury-black">&#8377;{total.toLocaleString("en-IN")}</span>
                </div>
                <p className="text-xs text-luxury-taupe mt-1">Including all taxes</p>
              </div>

              <Link href="/checkout" className="btn-luxury w-full text-center block">
                Proceed to Checkout
              </Link>

              <p className="text-xs text-luxury-taupe text-center mt-4">Free shipping on orders above &#8377;10,000</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
