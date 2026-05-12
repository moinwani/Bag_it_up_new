"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Shield, CreditCard, Lock, Check } from "lucide-react";
import { useCartStore } from "@/lib/store";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCartStore();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    street: "", city: "", state: "", zipCode: "", country: "India",
  });
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  const subtotal = totalPrice();
  const shipping = subtotal > 10000 ? 0 : 499;
  const tax = Math.round(subtotal * 0.12);
  const total = subtotal + shipping + tax;

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => setRazorpayLoaded(true);
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-luxury-cream">
        <div className="text-center">
          <h1 className="font-serif text-3xl text-luxury-black mb-4">Your cart is empty</h1>
          <Link href="/products" className="btn-luxury inline-flex items-center gap-2">
            <ArrowLeft size={16} /> Shop Now
          </Link>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async () => {
    if (!razorpayLoaded) return;

    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total, receipt: `rcpt_${Date.now()}` }),
      });
      const { orderId } = await res.json();

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_xxx",
        amount: Math.round(total * 100),
        currency: "INR",
        name: "Bag It Up",
        description: "Luxury Fashion Bags",
        order_id: orderId,
        handler: async function (response: any) {
          const verifyRes = await fetch("/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();

          if (verifyData.verified) {
            const orderNum = "BIU-" + Date.now().toString(36).toUpperCase();
            setOrderNumber(orderNum);
            setOrderPlaced(true);
            clearCart();
          }
        },
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: "#0a0a0a" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Payment error:", err);
    }
  };

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-luxury-cream flex items-center justify-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md px-8 py-16">
          <div className="w-20 h-20 bg-luxury-gold/10 rounded-full flex items-center justify-center mx-auto mb-8">
            <Check size={36} className="text-luxury-gold" />
          </div>
          <h1 className="font-serif text-3xl text-luxury-black mb-4">Order Confirmed</h1>
          <p className="text-luxury-taupe mb-4">Thank you for your purchase. Your order has been placed successfully.</p>
          <p className="text-sm text-luxury-black mb-8">Order Number: <span className="font-medium tracking-wider">{orderNumber}</span></p>
          <Link href="/" className="btn-luxury inline-block">Return to Home</Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-cream">
      <div className="max-w-[1440px] mx-auto px-8 py-12">
        <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-luxury-taupe hover:text-luxury-black mb-8">
          <ArrowLeft size={16} /> Back to Cart
        </Link>

        <div className="flex items-center gap-4 mb-12">
          {["Shipping", "Payment", "Review"].map((s, i) => (
            <div key={s} className="flex items-center gap-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                i + 1 <= step ? "bg-luxury-black text-white" : "bg-luxury-sand text-luxury-taupe"
              }`}>{i + 1}</div>
              <span className={`text-sm ${i + 1 <= step ? "text-luxury-black font-medium" : "text-luxury-taupe"}`}>{s}</span>
              {i < 2 && <div className="w-12 h-px bg-luxury-sand" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            {step === 1 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 luxury-card">
                <h2 className="font-serif text-2xl text-luxury-black mb-8">Shipping Address</h2>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { name: "firstName", label: "First Name", type: "text" },
                    { name: "lastName", label: "Last Name", type: "text" },
                  ].map((f) => (
                    <div key={f.name}>
                      <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">{f.label}</label>
                      <input type={f.type} name={f.name} value={(formData as any)[f.name]} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold transition-colors" required />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  {[
                    { name: "email", label: "Email", type: "email" },
                    { name: "phone", label: "Phone", type: "tel" },
                  ].map((f) => (
                    <div key={f.name}>
                      <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">{f.label}</label>
                      <input type={f.type} name={f.name} value={(formData as any)[f.name]} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold transition-colors" required />
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">Street Address</label>
                  <input type="text" name="street" value={formData.street} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold transition-colors" required />
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  {[
                    { name: "city", label: "City" },
                    { name: "state", label: "State" },
                    { name: "zipCode", label: "ZIP Code" },
                    { name: "country", label: "Country" },
                  ].map((f) => (
                    <div key={f.name}>
                      <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">{f.label}</label>
                      <input type="text" name={f.name} value={(formData as any)[f.name]} onChange={handleChange} className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold transition-colors" required />
                    </div>
                  ))}
                </div>
                <button onClick={() => setStep(2)} className="btn-luxury mt-8">Continue to Payment</button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 luxury-card">
                <h2 className="font-serif text-2xl text-luxury-black mb-8">Payment Method</h2>
                <div className="space-y-4">
                  {[
                    { value: "card", label: "Credit / Debit Card", icon: CreditCard },
                    { value: "upi", label: "UPI", icon: Shield },
                    { value: "cod", label: "Cash on Delivery", icon: Lock },
                  ].map((method) => (
                    <label key={method.value} className={`flex items-center gap-4 p-5 border cursor-pointer transition-all ${
                      paymentMethod === method.value ? "border-luxury-gold bg-luxury-beige/50" : "border-luxury-sand hover:border-luxury-black"
                    }`}>
                      <input type="radio" name="payment" value={method.value} checked={paymentMethod === method.value} onChange={(e) => setPaymentMethod(e.target.value)} className="accent-luxury-gold" />
                      <method.icon size={20} className="text-luxury-taupe" />
                      <span className="text-sm text-luxury-black">{method.label}</span>
                    </label>
                  ))}
                </div>
                {paymentMethod === "card" && (
                  <div className="mt-6 space-y-4">
                    <div>
                      <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">Card Number</label>
                      <input type="text" placeholder="1234 5678 9012 3456" className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">Expiry</label>
                        <input type="text" placeholder="MM/YY" className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
                      </div>
                      <div>
                        <label className="block text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-2">CVV</label>
                        <input type="text" placeholder="123" className="w-full px-4 py-3 border border-luxury-sand text-sm outline-none focus:border-luxury-gold" />
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex gap-4 mt-8">
                  <button onClick={() => setStep(1)} className="btn-luxury-outline">Back</button>
                  <button onClick={() => setStep(3)} className="btn-luxury">Review Order</button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 luxury-card">
                <h2 className="font-serif text-2xl text-luxury-black mb-8">Review Your Order</h2>
                <div className="space-y-4">
                  {items.map((item) => (
                    <div key={item.productId} className="flex gap-4 py-3 border-b border-luxury-sand">
                      <img src={item.image} alt={item.name} className="w-16 h-20 object-cover" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-luxury-black">{item.name}</p>
                        <p className="text-xs text-luxury-taupe">Qty: {item.quantity}</p>
                        <p className="text-sm text-luxury-black mt-1">&#8377;{(item.price * item.quantity).toLocaleString("en-IN")}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-luxury-sand">
                  <h3 className="font-serif text-lg text-luxury-black mb-4">Shipping To</h3>
                  <p className="text-sm text-luxury-taupe">
                    {formData.firstName} {formData.lastName}, {formData.street}, {formData.city}, {formData.state} {formData.zipCode}
                  </p>
                </div>

                <div className="flex gap-4 mt-8">
                  <button onClick={() => setStep(2)} className="btn-luxury-outline">Back</button>
                  <button onClick={handlePlaceOrder} className="btn-luxury bg-luxury-gold text-luxury-black hover:bg-luxury-gold-light">
                    Place Order &mdash; &#8377;{total.toLocaleString("en-IN")}
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          <div>
            <div className="bg-white p-8 luxury-card sticky top-28">
              <h3 className="font-serif text-xl text-luxury-black mb-6">Order Summary</h3>
              <div className="space-y-4 mb-6 border-b border-luxury-sand pb-6">
                {items.map((item) => (
                  <div key={item.productId} className="flex justify-between text-sm">
                    <span className="text-luxury-taupe truncate max-w-[180px]">{item.name} x{item.quantity}</span>
                    <span className="text-luxury-black">&#8377;{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm"><span className="text-luxury-taupe">Subtotal</span><span>&#8377;{subtotal.toLocaleString("en-IN")}</span></div>
                <div className="flex justify-between text-sm"><span className="text-luxury-taupe">Shipping</span><span>{shipping === 0 ? "Free" : `₹${shipping}`}</span></div>
                <div className="flex justify-between text-sm"><span className="text-luxury-taupe">Tax</span><span>&#8377;{tax.toLocaleString("en-IN")}</span></div>
              </div>
              <div className="border-t border-luxury-sand pt-4">
                <div className="flex justify-between">
                  <span className="font-medium">Total</span>
                  <span className="font-medium text-lg">&#8377;{total.toLocaleString("en-IN")}</span>
                </div>
              </div>
              <div className="mt-6 flex items-center gap-2 text-xs text-luxury-taupe">
                <Lock size={12} /> Secure checkout with SSL encryption
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
