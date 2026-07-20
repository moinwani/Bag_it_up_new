@AGENTS.md

# CLAUDE.md — Bag It Up

## What this project is

Bag It Up is an ecommerce site for a real family business in Srinagar, Kashmir, selling women's bags and purses (the owner's father's business). **Price range: ₹500–₹4,000. Market: Srinagar / Kashmir ONLY (hyperlocal). Delivery: done by the owner himself, to the customer's door, with payment on delivery (cash or UPI).** Traffic comes from geo-targeted Meta/Instagram ads, ~90% mobile.

The core strategy: **weaponize the local advantage.** National players (Amazon, Meesho, Flipkart) cannot match same-day/next-day doorstep delivery in Srinagar with zero advance payment. Every page should make this unmissable.

## Real business details (use these verbatim on the site)

- **Physical shop**: Lalbazar, near Eves Garden School, Srinagar, J&K. Show in footer, contact page, and checkout trust line as: "Visit our shop: Lalbazar, near Eves Garden School, Srinagar." (No Google Maps listing yet — do NOT link a maps pin until the owner creates one; text address only.)
- **Phone & WhatsApp**: +91 77808 62658 (same number for both). Use for the header phone link (`tel:+917780862658`) and all WhatsApp CTAs (`https://wa.me/917780862658`).
- WhatsApp product CTA should prefill: `https://wa.me/917780862658?text=Hi! I want to order: <product name> (<page URL>)`.
- The shop's existence is the #1 trust anchor — a walkable, verifiable location outranks any badge for local buyers. Surface it prominently.

Stack: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind 4 · Zustand (persisted cart/wishlist/auth) · Supabase (Postgres) · Razorpay · Resend · Cloudflare R2 · Framer Motion.

## Positioning — IMPORTANT

The current codebase has leftover "luxury Italian / Dior-style" template content (₹24,900 totes, "master artisans in Florence"). **This is wrong for a ₹500–₹4,000 local store and must be replaced.**
- KEEP the clean premium design system (serif headings, whitespace, gold/black/cream) — it makes affordable bags look above their price.
- REPLACE the luxury copy with honest local warmth: "Srinagar's own bag store. Quality bags, honest prices, delivered to your door."
- The strongest psychological lever is **Unity (local identity)**: real local phone number in the header, "We're from Srinagar", the true family-business story. A real person behind the site beats any trust badge.

---

## 🔴 CRITICAL BUGS — fix before any feature work

1. **Orders are never persisted.** `src/app/checkout/page.tsx` → `handlePlaceOrder` generates an order number client-side, clears the cart, sends an email — but never calls `/api/orders`. Wire it: validate → POST `/api/orders` → real order id → confirmation. Admin dashboard must show every order (the owner runs deliveries from it).
2. **Razorpay is unwired.** `razorpayLoaded` is never used; `/api/payment/create-order` and `/api/payment/verify` are never called. For v1 this matters less (COD-first model) but online UPI prepay should work as an option.
3. **No form validation.** Checkout step 1 advances with empty fields. Validate: name, 10-digit Indian phone (critical — it's how the owner coordinates delivery), address with landmark, 6-digit PIN. Inline errors.
4. **Color selector is dead.** `src/app/products/[id]/page.tsx` color buttons have no onClick/state. Add `selectedColor`, pass into `addItem` (extend `CartItem` in `src/lib/store.ts`).
5. **Placeholder content.** Unsplash images and fake Italian-luxury seed copy. Replace with real product photos and true descriptions before launch.

---

## ⛔ Honesty policy — non-negotiable

- **No fabricated social proof.** Delete hardcoded fake testimonials (`src/components/home/Testimonials.tsx`) and fake seeded `rating`/`review_count` in `seed.sql`. Fake reviews violate India's Consumer Protection (E-commerce) Rules and are instantly suspicious on a new site. In a city like Srinagar word-of-mouth is everything — one caught lie kills the brand.
- Real reviews only: collect from actual customers (WhatsApp messages with permission, real first names, photos of bags in use). Offline customers of the father's business count — mark them "verified buyer (in-store)".
- Scarcity must be real inventory. "Only 2 left" only when stock=2. No fake timers.
- All product claims (material, size, color accuracy) must be true — the owner personally faces every customer at their door.

---

## 🧠 Conversion playbook (hyperlocal Srinagar edition)

### The three messages that must appear on EVERY key surface
1. **"Delivered to your door in Srinagar — same day / next day"** (speed no one else can match)
2. **"Pay only when your bag is in your hands — cash or UPI at the door"** (removes all payment fear)
3. **A real local phone/WhatsApp number** (real humans, local business)

### Product page (`src/app/products/[id]/page.tsx`) — highest priority
- **Sticky mobile CTA bar** (price + Add to Cart) — CTA must never scroll away on mobile.
- **"Order on WhatsApp" secondary CTA** next to Add to Cart, deep-linking to wa.me/<number> with the product name prefilled. Much of Kashmir shops via DM; low-trust first-timers will order this way. A WhatsApp order is a captured sale.
- COD/pay-at-door badge directly under the price.
- Delivery promise near CTA: "Delivery in Srinagar: today/tomorrow."
- **Honest scarcity near CTA** when `stock <= 5`: "Only {stock} left" (currently buried in Details grid).
- Keep price anchoring (compare-at + "Save ₹X") — works at every price point.
- Visible add-to-cart feedback (drawer opens or button success state).
- Cross-sell row "Pairs well with" (matching purse/wallet) — at ₹500–₹4,000, adding a ₹500 item meaningfully lifts AOV.

### Pricing & delivery economics — FINAL MODEL (implemented)
- **All prices final and inclusive of taxes.** No tax line anywhere; cart and checkout say "Incl. of all taxes". The old +12% math is gone.
- **Srinagar home delivery: FREE on orders ₹999+, flat ₹49 below.** Constants live in `src/lib/delivery.ts` — the single source of truth used by cart, checkout, and the server-side total recomputation in `/api/orders`. Change fees only there.
- **FREE shop pickup** as an alternative at checkout: zero fee at any order value. Customer collects from the shop (Lalbazar, near Eves Garden School, Srinagar), pays on collection (cash or UPI); order is held for 3 days. Pickup orders need only name + phone, carry `delivery_method: "pickup"` in `shipping_address`, and are marked PICKUP in the admin orders page and both order emails.
- **Goal-gradient bar in cart** (implemented): "Add ₹X more for FREE delivery" with progress bar → drives adding a small purse.
- **Rest-of-India delivery: parked for phase 2**, after Razorpay online payment works. Until then the checkout enforces Srinagar PINs (190xxx) for home delivery.

### Checkout (`src/app/checkout/page.tsx`)
- Guest-first (already true — keep).
- **Payment order: 1) Pay at door (cash/UPI) — default & recommended, 2) UPI now, 3) Card.** Reassurance under pay-at-door: "No advance payment. Pay when you receive your bag."
- Remove the Country field (hardcode India). Add a **Landmark** field — Srinagar addresses navigate by landmarks.
- **Restrict to Srinagar PINs (190xxx)** with friendly copy: "We currently deliver within Srinagar. Coming to more cities soon!" Prevents unfulfillable orders.
- Phone number is the most important field — validate hard; owner calls to confirm delivery.
- Trust line at every step: "Local Srinagar business · Pay on delivery · Call us: +91 77808 62658".

### Homepage
- Hero answers in 3 seconds: what (quality bags ₹500–₹4,000), why trust (Srinagar local, pay at door), what next (Shop Now). One primary CTA.
- Replace fake Testimonials with a **true trust strip**: Pay at your door · Same/next-day Srinagar delivery · Easy exchange · Visit our shop in Lalbazar.
- Brand story = the real story: father's bag business, Srinagar roots. Feature the real shop: "Find us in Lalbazar, near Eves Garden School" — the offline anchor is a massive online trust signal.

### Site-wide
- Performance is psychology: swap raw `<img>` for `next/image`, lazy-load below fold, fast LCP (Kashmir mobile networks can be slow — heavy pages lose sales).
- GA4 events: `view_item`, `add_to_cart`, `begin_checkout`, `purchase`, plus a custom `whatsapp_order_click` — WhatsApp orders must be measured or half the funnel is invisible. Mirror the Wular Sports GTM setup.
- Every persuasion element must pass: "Would we be comfortable if the customer knew exactly why this element is here?" If no, don't build it.

---

## Working preferences

- Owner (Moin) prefers direct, honest recommendations — flag problems bluntly, propose the fix, don't just agree.
- Mobile-first always; test at 375px.
- Small, reviewable commits, in priority order: bugs → pricing/delivery economics → product page → checkout → cart → homepage.
- When adding a persuasion element, name the principle in the commit message (e.g., "unity — local identity strip", "goal gradient — free delivery bar").
- Workflow: each change is developed on its own branch; after the owner confirms it works in his browser, it is merged to master and pushed. Never merge anything the owner hasn't confirmed.
