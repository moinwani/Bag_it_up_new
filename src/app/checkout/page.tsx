"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Lock, Check, Truck, Store, MessageCircle } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";
import { deliveryFeeFor } from "@/lib/delivery";
import { PHONE_TEL, PHONE_DISPLAY, whatsappUrl } from "@/lib/contact";
import { trackBeginCheckout, trackPurchase, AnalyticsItem } from "@/lib/analytics";

const toAnalyticsItems = (items: { productId: string; name: string; price: number; quantity: number; color?: string }[]): AnalyticsItem[] =>
  items.map((i) => ({ item_id: i.productId, item_name: i.name, price: i.price, quantity: i.quantity, item_variant: i.color }));

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCartStore();
  const { session } = useAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", phone: "", street: "", landmark: "", city: "", state: "", zipCode: "", country: "India" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">("delivery");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  const subtotal = totalPrice();
  const homeDeliveryFee = deliveryFeeFor(subtotal);
  const shipping = deliveryMethod === "pickup" ? 0 : homeDeliveryFee;
  const total = subtotal + shipping;

  // Fire begin_checkout once per checkout visit (not on the empty-cart screen).
  useEffect(() => {
    const cart = useCartStore.getState().items;
    if (cart.length > 0) trackBeginCheckout(toAnalyticsItems(cart), useCartStore.getState().totalPrice());
  }, []);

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
    if (errors[e.target.name]) {
      const next = { ...errors };
      delete next[e.target.name];
      setErrors(next);
    }
  };

  // Owner calls this number to coordinate delivery — validate hard.
  const normalizePhone = (raw: string) => raw.replace(/[\s()-]/g, "").replace(/^(\+91|91|0)(?=[6-9]\d{9}$)/, "");

  const validateForm = () => {
    const e: Record<string, string> = {};
    if (!formData.firstName.trim()) e.firstName = "Please enter your first name";
    if (!formData.lastName.trim()) e.lastName = "Please enter your last name";
    const phone = normalizePhone(formData.phone);
    if (!phone) e.phone = "Please enter your phone number — we call to confirm your order";
    else if (!/^[6-9]\d{9}$/.test(phone)) e.phone = "Please enter a valid 10-digit mobile number";
    // Pickup needs only name + phone; email is optional but must be valid if given.
    if (deliveryMethod === "pickup") {
      if (formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email.trim())) e.email = "That email doesn't look right";
      return e;
    }
    if (!formData.email.trim()) e.email = "Please enter your email";
    else if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) e.email = "That email doesn't look right";
    if (!formData.street.trim()) e.street = "Please enter your address";
    if (!formData.landmark.trim()) e.landmark = "A nearby landmark helps us find your door";
    if (!formData.city.trim()) e.city = "Please enter your city";
    if (!formData.state.trim()) e.state = "Please enter your state";
    const pin = formData.zipCode.trim();
    if (!pin) e.zipCode = "Please enter your PIN code";
    else if (!/^\d{6}$/.test(pin)) e.zipCode = "Please enter a 6-digit PIN code";
    else if (!pin.startsWith("190")) e.zipCode = "We currently deliver within Srinagar (PIN 190xxx). Coming to more cities soon!";
    return e;
  };

  // Inline validation on blur — she should never reach the button and fail.
  const validateField = (name: string) => {
    const all = validateForm();
    setErrors((prev) => {
      const next = { ...prev };
      if (all[name]) next[name] = all[name];
      else delete next[name];
      return next;
    });
  };

  const handleContinueToPayment = () => {
    const validation = validateForm();
    setErrors(validation);
    if (Object.keys(validation).length === 0) setStep(2);
  };

  const inputClass = (name: string) =>
    `w-full px-3 sm:px-4 py-2.5 sm:py-3 border text-[15px] sm:text-sm outline-none ${errors[name] ? "border-red-400 focus:border-red-500" : "border-luxury-sand focus:border-luxury-gold"}`;

  const fieldError = (name: string) =>
    errors[name] ? <p className="mt-1.5 text-[12px] text-red-600">{errors[name]}</p> : null;

  const handlePlaceOrder = async () => {
    const validation = validateForm();
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setStep(1);
      return;
    }

    setOrderError("");
    setPlacingOrder(true);
    const phone = normalizePhone(formData.phone);
    const shippingAddress =
      deliveryMethod === "pickup"
        ? { firstName: formData.firstName, lastName: formData.lastName, email: formData.email, phone, delivery_method: "pickup" }
        : { ...formData, phone, delivery_method: "delivery" };
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          items,
          delivery_method: deliveryMethod,
          shipping_address: shippingAddress,
          subtotal,
          shipping,
          tax: 0,
          total,
          payment_method: paymentMethod,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.order?.order_number) {
        throw new Error(data.error || "Something went wrong while placing your order.");
      }

      trackPurchase({ transactionId: data.order.order_number, value: total, shipping, items: toAnalyticsItems(items) });
      setOrderNumber(data.order.order_number);
      setOrderPlaced(true);
      clearCart();
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : "Could not place your order. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (orderPlaced) {
    const nextSteps = deliveryMethod === "pickup"
      ? ["We'll call to confirm", "We'll set your bag aside", "Collect anytime in the next 3 days"]
      : ["We'll call to confirm", "We pack your bag", "At your door today or tomorrow"];
    return (
      <div className="min-h-screen bg-luxury-cream flex items-center justify-center px-5 py-12">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-luxury-gold/10 rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8"><Check size={32} className="text-luxury-gold" /></div>
          <h1 className="font-serif text-2xl sm:text-3xl text-luxury-black mb-2">Shukriya, {formData.firstName}!</h1>
          <p className="text-luxury-taupe text-[14px] mb-6">Your order is confirmed.</p>
          <p className="font-serif text-3xl sm:text-4xl text-luxury-black tracking-wider mb-8 sm:mb-10">{orderNumber}</p>

          <div className="text-left bg-white luxury-card p-5 sm:p-6 mb-6 sm:mb-8">
            {nextSteps.map((s, i) => (
              <div key={s} className="flex items-start gap-3 py-2">
                <span className="w-6 h-6 shrink-0 rounded-full bg-luxury-beige text-luxury-black text-[11px] font-medium flex items-center justify-center">{i + 1}</span>
                <p className="text-[13px] sm:text-sm text-luxury-black pt-0.5">{s}</p>
              </div>
            ))}
          </div>

          {deliveryMethod === "pickup" && (
            <p className="text-[13px] text-luxury-taupe bg-luxury-beige/60 border border-luxury-sand px-4 py-3 mb-6 sm:mb-8 leading-relaxed text-left">
              We&rsquo;ll hold your order for 3 days at our shop in Lalbazar, near Eves Garden School, Srinagar. Pay when you collect (cash or UPI).
            </p>
          )}

          <a
            href={whatsappUrl(`Hi! My order number is ${orderNumber}. Saving this to track it.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-luxury-outline border-luxury-wa-green text-luxury-wa-green inline-flex items-center justify-center gap-2 sm:w-auto mb-3"
          >
            <MessageCircle size={15} /> Save Order on WhatsApp
          </a>
          <Link href="/" className="btn-luxury block sm:inline-block sm:w-auto">Return to Home</Link>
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

        {/* Trust line at every step — reassurance where payment fear peaks */}
        <p className="text-[12px] sm:text-[13px] text-luxury-taupe mb-8 sm:mb-10 -mt-4 sm:-mt-8">
          Local Srinagar business · Pay on delivery · Call us: <a href={`tel:${PHONE_TEL}`} className="text-luxury-black font-medium hover:text-luxury-gold">{PHONE_DISPLAY}</a>
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12">
          <div className="lg:col-span-2">
            {step === 1 && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-5 sm:p-8 luxury-card">
                <h2 className="font-serif text-xl sm:text-2xl text-luxury-black mb-5 sm:mb-8">{deliveryMethod === "pickup" ? "Your Details" : "Shipping Address"}</h2>
                <div className="space-y-3 mb-5 sm:mb-8">
                  {([
                    { v: "delivery" as const, l: "Home Delivery", d: "To your door in Srinagar", icon: Truck, fee: homeDeliveryFee === 0 ? "FREE" : `₹${homeDeliveryFee}` },
                    { v: "pickup" as const, l: "Pickup from our shop", d: "Lalbazar, near Eves Garden School, Srinagar", icon: Store, fee: "FREE" },
                  ]).map((m) => (
                    <label key={m.v} className={`flex items-start gap-3 p-4 border cursor-pointer transition-all ${deliveryMethod === m.v ? "border-luxury-gold bg-luxury-beige/50" : "border-luxury-sand active:border-luxury-black"}`}>
                      <input type="radio" name="deliveryMethod" value={m.v} checked={deliveryMethod === m.v} onChange={() => setDeliveryMethod(m.v)} className="accent-luxury-gold mt-0.5" />
                      <m.icon size={18} className="text-luxury-taupe mt-0.5 shrink-0" strokeWidth={1.5} />
                      <span className="flex-1 flex items-start justify-between gap-2">
                        <span>
                          <span className="block text-[14px] sm:text-sm text-luxury-black font-medium">{m.l}</span>
                          <span className="block text-[12px] sm:text-xs text-luxury-taupe mt-0.5">{m.d}</span>
                        </span>
                        <span className={`text-[12px] sm:text-sm font-medium shrink-0 ${m.fee === "FREE" ? "text-luxury-sage" : "text-luxury-black"}`}>{m.fee}</span>
                      </span>
                    </label>
                  ))}
                  {deliveryMethod === "pickup" && (
                    <p className="text-[12px] sm:text-[13px] text-luxury-black bg-luxury-beige/60 border border-luxury-sand px-4 py-3 leading-relaxed">
                      We&rsquo;ll hold your order for 3 days at our shop in Lalbazar, near Eves Garden School, Srinagar. Pay when you collect (cash or UPI).
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {[{ n: "firstName", l: "First Name" }, { n: "lastName", l: "Last Name" }].map((f) => (
                    <div key={f.n}><label className="block text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5 sm:mb-2">{f.l}</label><input type="text" name={f.n} value={(formData as any)[f.n]} onChange={handleChange} onBlur={() => validateField(f.n)} className={inputClass(f.n)} required />{fieldError(f.n)}</div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
                  {[{ n: "email", l: deliveryMethod === "pickup" ? "Email (Optional)" : "Email", t: "email" }, { n: "phone", l: "Phone", t: "tel" }].map((f) => (
                    <div key={f.n}><label className="block text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5 sm:mb-2">{f.l}</label><input type={f.t} inputMode={f.n === "phone" ? "tel" : undefined} name={f.n} value={(formData as any)[f.n]} onChange={handleChange} onBlur={() => validateField(f.n)} className={inputClass(f.n)} required />{fieldError(f.n)}</div>
                  ))}
                </div>
                {deliveryMethod === "delivery" && (<>
                <div className="mt-3 sm:mt-4"><label className="block text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5 sm:mb-2">Street / House Address</label><input type="text" name="street" value={formData.street} onChange={handleChange} onBlur={() => validateField("street")} className={inputClass("street")} required />{fieldError("street")}</div>
                <div className="mt-3 sm:mt-4"><label className="block text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5 sm:mb-2">Landmark</label><input type="text" name="landmark" value={formData.landmark} onChange={handleChange} onBlur={() => validateField("landmark")} placeholder="e.g. near Eves Garden School" className={inputClass("landmark")} required />{fieldError("landmark")}</div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
                  {[{ n: "city", l: "City" }, { n: "state", l: "State" }, { n: "zipCode", l: "PIN Code" }].map((f) => (
                    <div key={f.n}><label className="block text-[10px] sm:text-xs tracking-[0.1em] uppercase text-luxury-taupe mb-1.5 sm:mb-2">{f.l}</label><input type="text" name={f.n} value={(formData as any)[f.n]} onChange={handleChange} onBlur={() => validateField(f.n)} inputMode={f.n === "zipCode" ? "numeric" : undefined} maxLength={f.n === "zipCode" ? 6 : undefined} className={inputClass(f.n)} required />{fieldError(f.n)}</div>
                  ))}
                </div>
                </>)}
                <button onClick={handleContinueToPayment} className="btn-luxury mt-6 sm:mt-8">Continue to Payment</button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-5 sm:p-8 luxury-card">
                <h2 className="font-serif text-xl sm:text-2xl text-luxury-black mb-5 sm:mb-8">Payment</h2>
                <div className="space-y-3 sm:space-y-4">
                  {/* Online payments (card/upi) are hidden until Razorpay actually
                      charges — offering them while they collect nothing is
                      dishonest. Re-add { v: "upi" } / { v: "card" } here once
                      /api/payment is wired. */}
                  {[{ v: "cod", l: deliveryMethod === "pickup" ? "Pay at Our Shop" : "Pay at Your Door", d: deliveryMethod === "pickup" ? "Pay when you collect your order — cash or UPI." : "No advance payment. Pay when you receive your bag — cash or UPI.", i: Lock }].map((m) => (
                    <label key={m.v} className={`flex items-start gap-3 sm:gap-4 p-4 sm:p-5 border cursor-pointer transition-all ${paymentMethod === m.v ? "border-luxury-gold bg-luxury-beige/50" : "border-luxury-sand active:border-luxury-black"}`}>
                      <input type="radio" name="payment" value={m.v} checked={paymentMethod === m.v} onChange={(e) => setPaymentMethod(e.target.value)} className="accent-luxury-gold mt-1" />
                      <m.i size={18} className="text-luxury-taupe mt-0.5" strokeWidth={1.5} />
                      <span>
                        <span className="block text-[14px] sm:text-sm text-luxury-black font-medium">{m.l}</span>
                        <span className="block text-[12px] sm:text-xs text-luxury-taupe mt-1">{m.d}</span>
                      </span>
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
                    <div key={`${item.productId}-${item.color ?? ""}`} className="flex gap-3 sm:gap-4 py-2.5 sm:py-3 border-b border-luxury-sand">
                      <img src={item.image} alt={item.name} className="w-14 h-16 sm:w-16 sm:h-20 object-cover" />
                      <div className="flex-1"><p className="text-[13px] sm:text-sm font-medium text-luxury-black">{item.name}</p><p className="text-[11px] sm:text-xs text-luxury-taupe">{item.color ? `Color: ${item.color} · ` : ""}Qty: {item.quantity}</p><p className="text-[13px] sm:text-sm text-luxury-black mt-1">&#8377;{(item.price * item.quantity).toLocaleString("en-IN")}</p></div>
                    </div>
                  ))}
                </div>

                {/* Address readback — seeing it written back builds confidence it'll actually arrive right */}
                <div className="mt-5 sm:mt-6 p-4 bg-luxury-beige/50 text-[13px] sm:text-sm text-luxury-black leading-relaxed">
                  <p className="font-medium">{formData.firstName} {formData.lastName} · {formData.phone}</p>
                  {deliveryMethod === "pickup" ? (
                    <p className="text-luxury-taupe mt-1">Pickup at Lalbazar, near Eves Garden School, Srinagar. Held for 3 days.</p>
                  ) : (
                    <p className="text-luxury-taupe mt-1">
                      {formData.street}{formData.landmark ? `, near ${formData.landmark}` : ""}<br />
                      {formData.city}, {formData.state} {formData.zipCode}
                    </p>
                  )}
                </div>

                {orderError && <p className="mt-6 sm:mt-8 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-[13px] sm:text-sm">{orderError}</p>}
                <div className="flex gap-3 sm:gap-4 mt-6 sm:mt-8">
                  <button onClick={() => setStep(2)} disabled={placingOrder} className="btn-luxury-outline sm:w-auto disabled:opacity-50">Back</button>
                  <button onClick={handlePlaceOrder} disabled={placingOrder} className="btn-luxury sm:w-auto disabled:opacity-50">{placingOrder ? "Placing My Order…" : "Place My Order — Pay at My Door"}</button>
                </div>
                <p className="text-[12px] text-luxury-taupe mt-3 flex flex-wrap items-center gap-x-1.5">
                  No advance payment · Pay cash or UPI when it arrives. Questions?
                  <a href={whatsappUrl("Hi! I have a question about my order.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-luxury-black font-medium hover:text-luxury-gold">
                    <MessageCircle size={13} /> WhatsApp us: {PHONE_DISPLAY}
                  </a>
                </p>
              </motion.div>
            )}
          </div>

          <div>
            <div className="bg-white p-5 sm:p-8 luxury-card lg:sticky lg:top-24">
              <h3 className="font-serif text-lg sm:text-xl text-luxury-black mb-4 sm:mb-6">Order Summary</h3>
              <div className="space-y-3 sm:space-y-4 pb-4 sm:pb-6 border-b border-luxury-sand">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.color ?? ""}`} className="flex justify-between text-[13px] sm:text-sm"><span className="text-luxury-taupe truncate max-w-[140px] sm:max-w-[180px]">{item.name}{item.color ? ` (${item.color})` : ""} x{item.quantity}</span><span className="text-luxury-black">&#8377;{(item.price * item.quantity).toLocaleString("en-IN")}</span></div>
                ))}
              </div>
              <div className="space-y-2.5 sm:space-y-3 pt-4 sm:pt-6">
                <div className="flex justify-between text-[13px] sm:text-sm"><span className="text-luxury-taupe">Subtotal</span><span>&#8377;{subtotal.toLocaleString("en-IN")}</span></div>
                <div className="flex justify-between text-[13px] sm:text-sm"><span className="text-luxury-taupe">{deliveryMethod === "pickup" ? "Shop Pickup" : "Delivery"}</span><span>{shipping === 0 ? <span className="text-luxury-sage">Free</span> : `₹${shipping}`}</span></div>
              </div>
              <div className="border-t border-luxury-sand pt-3 sm:pt-4 mt-3 sm:mt-4">
                <div className="flex justify-between"><span className="font-medium">Total</span><span className="font-medium text-base sm:text-lg">&#8377;{total.toLocaleString("en-IN")}</span></div>
                <p className="text-[11px] sm:text-xs text-luxury-taupe mt-1">Incl. of all taxes</p>
              </div>
              <div className="mt-4 sm:mt-6 flex items-center gap-1.5 text-[11px] sm:text-xs text-luxury-taupe"><Lock size={11} /> Secure checkout</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
