"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, CreditCard, Shield, Lock, Check } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCartStore();
  const { session } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", phone: "", street: "", city: "", state: "", zipCode: "", country: "India" });
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  const subtotal = totalPrice();
  const shipping = subtotal > 10000 ? 0 : 499;
  const tax = Math.round(subtotal * 0.12);
  const total = subtotal + shipping + tax;

  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="min-h-[80svh] flex items-center justify-center bg-luxury-cream px-5">
        <div className="text-center">
          <h1 className="font-serif text-2xl sm:text-3xl text-luxury-black mb-3">Your cart is empty</h1>
          <Link href="/products" className="btn-luxury inline-flex items-center justify-center gap-2 sm:w-auto"><ArrowLeft size={15} /> Shop Now</Link>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async () => {
    const requiredFields: { name: keyof typeof formData; label: string }[] = [
      { name: "firstName", label: "First Name" },
      { name: "lastName", label: "Last Name" },
      { name: "email", label: "Email" },
      { name: "phone", label: "Phone" },
      { name: "street", label: "Street" },
      { name: "city", label: "City" },
      { name: "state", label: "State" },
      { name: "zipCode", label: "ZIP Code" },
    ];
    const missing = requiredFields.filter((f) => !formData[f.name].trim());
    if (missing.length > 0) {
      setOrderError(`Please fill in: ${missing.map((f) => f.label).join(", ")}`);
      setStep(1);
      return;
    }

    setOrderError("");
    setPlacingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          items,
          shipping_address: { ...formData },
          subtotal,
          shipping,
          tax,
          total,
          payment_method: paymentMethod,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.order?.order_number) {
        throw new Error(data.error || "Something went wrong while placing your order.");
      }

      setOrderNumber(data.order.order_number);
      setOrderPlaced(true);
      clearCart();
      fetch("/api/email/order-confirmation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: `${formData.firstName} ${formData.lastName}`,
          customerEmail: formData.email,
          orderNumber: data.order.order_number,
          total,
          items: items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
          shipping: {
            street: formData.street,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode,
            phone: formData.phone,
          },
        }),
      }).catch(() => {});
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : "Could not place your order. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-luxury-cream flex items-center justify-center px-5">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md py-12">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-luxury-gold/10 rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8"><Check size={32} className="text-luxury-gold" /></div>
          <h1 className="font-serif text-2xl sm:text-3xl text-luxury-black mb-3">Order Confirmed</h1>
          <p className="text-luxury-taupe text-[14px] mb-3">Thank you for your purchase.</p>
          <p className="text-[13px] text-luxury-black mb-6 sm:mb-8">Order: <span className="font-medium tracking-wider">{orderNumber}</span></p>
          <Link href="/" className="btn-luxury inline-block sm:w-auto">Return to Home</Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <Link href="/cart" className="inline-flex items-center gap-1.5 text-[13px] text-luxury-taupe active:text-luxury-black mb-6 sm:mb-8"><ArrowLeft size={14} /> Back to Cart</Link>

        <div className="flex items-center gap-3 sm:gap-4 mb-8 sm:mb-12">
          {["Shipping", "Payment", "Review"].map((s, i) => (
            <div key={s} className="flex items-center gap-2 sm:gap-3">
              <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-medium ${i + 1 <= step ? "bg-luxury-black text-white" : "bg-luxury-sand text-luxury-taupe"}`}>{i + 1}</div>
              <span className={`text-[12px] sm:text-sm hidden sm:inline ${i + 1 <= step ? "text-luxury-black font-medium" : "text-luxury-taupe"}`}>{s}</span>
              {i < 2 && <div className="w-4 sm:w-8 h-px bg-luxury-sand" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12">
          <div className="lg:col-span-2">
            {step === 1 && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-5 sm:p-8 luxury-card">
                <h2 className="font-serif text-xl sm:text-2xl text-luxury-black mb-5 sm:mb-8">Shipping Address</h2>
                {orderError && <p className="mb-4 sm:mb-6 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-[13px] sm:text-sm">{orderError}</p>}
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {[{ n: "firstName", l: "First Name" }, { n: "lastName", l: "Last Name" }].map((f) => (
                    <div key={f.n}><label className="block text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5 sm:mb-2">{f.l}</label><input type="text" name={f.n} value={(formData as any)[f.n]} onChange={handleChange} className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-luxury-sand text-[15px] sm:text-sm outline-none focus:border-luxury-gold" required /></div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
                  {[{ n: "email", l: "Email", t: "email" }, { n: "phone", l: "Phone", t: "tel" }].map((f) => (
                    <div key={f.n}><label className="block text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5 sm:mb-2">{f.l}</label><input type={f.t} name={f.n} value={(formData as any)[f.n]} onChange={handleChange} className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-luxury-sand text-[15px] sm:text-sm outline-none focus:border-luxury-gold" required /></div>
                  ))}
                </div>
                <div className="mt-3 sm:mt-4"><label className="block text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5 sm:mb-2">Street</label><input type="text" name="street" value={formData.street} onChange={handleChange} className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-luxury-sand text-[15px] sm:text-sm outline-none focus:border-luxury-gold" required /></div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
                  {[{ n: "city", l: "City" }, { n: "state", l: "State" }, { n: "zipCode", l: "ZIP Code" }, { n: "country", l: "Country" }].map((f) => (
                    <div key={f.n}><label className="block text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5 sm:mb-2">{f.l}</label><input type="text" name={f.n} value={(formData as any)[f.n]} onChange={handleChange} className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-luxury-sand text-[15px] sm:text-sm outline-none focus:border-luxury-gold" required /></div>
                  ))}
                </div>
                <button onClick={() => setStep(2)} className="btn-luxury mt-6 sm:mt-8">Continue to Payment</button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-5 sm:p-8 luxury-card">
                <h2 className="font-serif text-xl sm:text-2xl text-luxury-black mb-5 sm:mb-8">Payment Method</h2>
                <div className="space-y-3 sm:space-y-4">
                  {[{ v: "card", l: "Credit / Debit Card", i: CreditCard }, { v: "upi", l: "UPI", i: Shield }, { v: "cod", l: "Cash on Delivery", i: Lock }].map((m) => (
                    <label key={m.v} className={`flex items-center gap-3 sm:gap-4 p-4 sm:p-5 border cursor-pointer transition-all ${paymentMethod === m.v ? "border-luxury-gold bg-luxury-beige/50" : "border-luxury-sand active:border-luxury-black"}`}>
                      <input type="radio" name="payment" value={m.v} checked={paymentMethod === m.v} onChange={(e) => setPaymentMethod(e.target.value)} className="accent-luxury-gold" /><m.i size={18} className="text-luxury-taupe" strokeWidth={1.5} /><span className="text-[14px] sm:text-sm text-luxury-black">{m.l}</span>
                    </label>
                  ))}
                </div>
                <div className="flex gap-3 sm:gap-4 mt-6 sm:mt-8">
                  <button onClick={() => setStep(1)} className="btn-luxury-outline sm:w-auto">Back</button>
                  <button onClick={() => setStep(3)} className="btn-luxury sm:w-auto">Review Order</button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-5 sm:p-8 luxury-card">
                <h2 className="font-serif text-xl sm:text-2xl text-luxury-black mb-5 sm:mb-8">Review Order</h2>
                <div className="space-y-3 sm:space-y-4">
                  {items.map((item) => (
                    <div key={item.productId} className="flex gap-3 sm:gap-4 py-2.5 sm:py-3 border-b border-luxury-sand">
                      <img src={item.image} alt={item.name} className="w-14 h-16 sm:w-16 sm:h-20 object-cover" />
                      <div className="flex-1"><p className="text-[13px] sm:text-sm font-medium text-luxury-black">{item.name}</p><p className="text-[11px] sm:text-xs text-luxury-taupe">Qty: {item.quantity}</p><p className="text-[13px] sm:text-sm text-luxury-black mt-1">&#8377;{(item.price * item.quantity).toLocaleString("en-IN")}</p></div>
                    </div>
                  ))}
                </div>
                {orderError && <p className="mt-6 sm:mt-8 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-[13px] sm:text-sm">{orderError}</p>}
                <div className="flex gap-3 sm:gap-4 mt-6 sm:mt-8">
                  <button onClick={() => setStep(2)} disabled={placingOrder} className="btn-luxury-outline sm:w-auto disabled:opacity-50">Back</button>
                  <button onClick={handlePlaceOrder} disabled={placingOrder} className="btn-luxury bg-luxury-gold text-luxury-black active:bg-luxury-gold-dark sm:w-auto disabled:opacity-50">{placingOrder ? "Placing Order…" : <>Place Order — &#8377;{total.toLocaleString("en-IN")}</>}</button>
                </div>
              </motion.div>
            )}
          </div>

          <div>
            <div className="bg-white p-5 sm:p-8 luxury-card lg:sticky lg:top-24">
              <h3 className="font-serif text-lg sm:text-xl text-luxury-black mb-4 sm:mb-6">Order Summary</h3>
              <div className="space-y-3 sm:space-y-4 pb-4 sm:pb-6 border-b border-luxury-sand">
                {items.map((item) => (
                  <div key={item.productId} className="flex justify-between text-[13px] sm:text-sm"><span className="text-luxury-taupe truncate max-w-[140px] sm:max-w-[180px]">{item.name} x{item.quantity}</span><span className="text-luxury-black">&#8377;{(item.price * item.quantity).toLocaleString("en-IN")}</span></div>
                ))}
              </div>
              <div className="space-y-2.5 sm:space-y-3 pt-4 sm:pt-6">
                <div className="flex justify-between text-[13px] sm:text-sm"><span className="text-luxury-taupe">Subtotal</span><span>&#8377;{subtotal.toLocaleString("en-IN")}</span></div>
                <div className="flex justify-between text-[13px] sm:text-sm"><span className="text-luxury-taupe">Shipping</span><span>{shipping === 0 ? "Free" : `₹${shipping}`}</span></div>
                <div className="flex justify-between text-[13px] sm:text-sm"><span className="text-luxury-taupe">Tax</span><span>&#8377;{tax.toLocaleString("en-IN")}</span></div>
              </div>
              <div className="border-t border-luxury-sand pt-3 sm:pt-4 mt-3 sm:mt-4">
                <div className="flex justify-between"><span className="font-medium">Total</span><span className="font-medium text-base sm:text-lg">&#8377;{total.toLocaleString("en-IN")}</span></div>
              </div>
              <div className="mt-4 sm:mt-6 flex items-center gap-1.5 text-[11px] sm:text-xs text-luxury-taupe"><Lock size={11} /> Secure checkout</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
