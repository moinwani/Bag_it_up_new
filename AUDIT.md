# Bag It Up — Cold-Eyes Launch Audit

**Date:** 2026-07-20 · **Branch audited:** `claude/color-and-pickup` (includes all merged work to date)
**Context:** hyperlocal Srinagar bag store, ₹500–₹4,000, ~90% mobile ad traffic, pay-at-door default, guest-first checkout, strict honesty policy. Launch assumed next week.

**Verdict up front:** the transactional core (order persistence, validation, price recomputation, admin gating) is now solid — the work done so far holds. But the site that wraps that core is still the luxury template wearing your family's name. It shows fake reviews, fake testimonials, a fake Instagram feed, a wrong phone number in structured data, ₹24,900 Florence-artisan products, and it has **zero analytics** — you would be buying Meta ads with no way to measure a single conversion. Several customer-facing features (my-orders, wishlist sync, customer login routing) are silently broken. And the admin orders table does not show the customer's name, phone, or address — your father literally cannot deliver from it. Do not spend ad money on this site as it stands.

---

## 1. SECURITY

### Verification of previous fixes — all HOLD

- `/api/admin/*` (orders, stats, products, banners, customers) all reject calls without a verified admin token — confirmed by code inspection and endpoint tests. ✅
- Customers self-promotion PATCH is admin-gated. ✅
- `/api/upload`, `/api/products` POST, `/api/products/[id]` PUT/DELETE admin-gated; public GETs open. ✅
- `/api/orders` recomputes item prices, subtotal, delivery, and total from the products table and rejects mismatches; whitelisted insert fields. ✅

### New findings

**CRITICAL — `/api/categories` POST/PUT/DELETE are completely unauthenticated.**
`src/app/api/categories/route.ts:24-57`. All three write methods use the service-role client with no auth check — the exact same hole family we fixed for products and banners, missed because it lives outside `/api/admin/`. Anyone on the internet can delete every category or inject content into your storefront navigation. *Fix: add the same `requireAdmin` guard to POST/PUT/DELETE; leave GET public.*

**CRITICAL — `/api/email/order-confirmation` is an open mail relay.**
`src/app/api/email/order-confirmation/route.ts`. Unauthenticated, takes an arbitrary JSON body, and sends emails from YOUR Resend identity to ANY address, with attacker-controlled "order" content — plus a copy to your father's admin inbox. This can be scripted to (a) send phishing mail that appears to come from Bag It Up, (b) burn your Resend quota, (c) destroy your sending-domain reputation right when order confirmations matter, (d) flood the admin inbox. For a trust-dependent local business this is brand poison. *Fix: move email sending server-side into the `/api/orders` POST handler after successful insert and delete this public route (best), or require a signed order id.*

**HIGH — Banners RLS lets ANY logged-in user write banners directly.**
`schema.sql:149` — `CREATE POLICY "Admin all banners" ON banners FOR ALL USING (auth.role() = 'authenticated')`. The anon key is public by design; anyone who registers an account can bypass your API entirely and write to the `banners` table via the Supabase REST endpoint — i.e., replace your homepage hero with anything they like. *Fix: change the policy to the admin-role check used by the other tables (see next finding for the right way).*

**HIGH — Admin RLS policies query `auth.users` and likely error at runtime.**
`schema.sql:112,116,121` — policies like `auth.uid() IN (SELECT id FROM auth.users …)`. The `anon`/`authenticated` Postgres roles do not have SELECT on `auth.users` in Supabase; policies referencing it commonly fail with "permission denied for table users", which makes the *whole query* fail for public readers. This is very plausibly the real root cause of your product-click crash: `/api/products` errors → silently serves demo products → clicking one 404s → (now-fixed) page crash. *Fix: rewrite admin policies to read the JWT claim instead: `(auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'`. Then verify `/api/products` returns your real DB products, not the demo list.*

**HIGH — Customer login is routed to the admin panel.**
`src/app/auth/login/page.tsx` — every successful login does `router.push("/admin")`; regular customers get bounced admin→home by the layout, which reads as "the site is broken". The page copy is "Sign in to manage your store" — on a customer-facing login. *Fix: route by role (`admin → /admin`, else `/account`) and fix the copy.*

**MEDIUM — `/api/payment/create-order` is unauthenticated and accepts arbitrary amounts.**
Anyone can create unlimited Razorpay orders (noise in your Razorpay dashboard, potential rate-limit trouble), and the amount is client-chosen rather than derived from a real order. Not currently exploited because Razorpay is unwired (known bug #2), but wire-up must recompute the amount server-side from the order, not trust the client. *Fix when doing bug #2.*

**MEDIUM — PostgREST filter injection in product search.**
`src/app/api/products/route.ts:74` — `query.or(\`name.ilike.%${search}%,description.ilike.%${search}%\`)` interpolates raw user input into the PostgREST filter DSL; commas/parentheses in a search let callers alter the filter or force errors. Impact is limited (read-only, active products), but it's free 500s for a vandal. Same pattern in the (admin-gated) `/api/admin/products`. *Fix: strip `,().` from the search term or use two `.ilike` calls.*

**MEDIUM — No rate limiting on order creation.**
`/api/orders` POST accepts unauthenticated orders by design (guest-first — correct), but nothing stops a script from creating thousands of well-formed fake orders, each writing a DB row and emailing your father. He calls every order to confirm, so fake orders directly waste his time. *Fix: cheap first line — Vercel/Upstash rate limit per IP + a hidden honeypot field at checkout.*

**LOW — Upload route has no file-size cap** (Vercel's ~4.5MB body limit is the only guard) and the `folder` form field is used raw in the R2 key. Harmless today; tighten when convenient.
**LOW — `/api/auth/login|register` run through the service-role client.** Works, but these should use the anon client; the service key should never touch password flows it doesn't need.

---

## 2. DATABASE & DATA INTEGRITY

**CRITICAL — Stock is never checked and never decremented. Yes, two simultaneous orders can oversell the last bag — so can one order.**
`/api/orders` validates price and `is_active` but never reads `stock`, and nothing anywhere decrements it. A customer can order 99 units of a bag you have 1 of; two customers can both "buy" the last piece; the storefront's stock number drifts from reality forever. For a business whose honesty policy says "Only 2 left — only when stock=2", the stock number is currently fiction, which means honest scarcity is *impossible to build* until this is fixed. Pay-at-door softens the blast radius (your father calls every customer), but every oversold order is an embarrassing phone call. *Fix: in `/api/orders`, decrement stock atomically inside a Postgres function (`UPDATE products SET stock = stock - qty WHERE id = ? AND stock >= qty` — check row count, roll back the order if any line fails). Restore stock on cancellation.*

**HIGH — Fake `rating`/`review_count` are in the schema, the seed, and the UI.**
`schema.sql:25-26`, `seed.sql` (4.8★/156 reviews etc.), rendered on the product page (`products/[id]/page.tsx:81-83`) and homepage tiles (`BestsellersSection.tsx:78-80`). There is no review system — every star on the site is fabricated. Direct honesty-policy violation and an E-commerce Rules exposure. *Fix: stop rendering ratings anywhere until a real review system exists; zero the seeded values.*

**MEDIUM — `orders.user_id ... ON DELETE CASCADE`** (`schema.sql:52`): deleting a user account destroys their order history — business/accounting records should outlive accounts. *Fix: `ON DELETE SET NULL`.*

**MEDIUM — Item `name` (and image) in orders is client-controlled.**
The server validates `productId`, price, and quantity but stores the client-sent `name` string, which is then rendered into the admin email and admin dashboard. A prankster can make your father's "New Order" email say anything. *Fix: overwrite item name/image from the DB row during the server recompute (you already fetched it).*

**MEDIUM — `products.category` is a free-text name, not a FK** to `categories`; renaming a category in admin silently orphans every product in it. *Fix: reference by slug/id, or block category renames.*

**LOW — `delivery_method` lives inside the `shipping_address` JSONB** (deliberate, migration-free). Fine for now; add a real column when you next run SQL so the admin can filter pickup orders.
**LOW — No index on `orders(created_at)`** (admin sorts by it) and none on `products(is_active)`. Irrelevant at your scale; free to add.
**LOW — `order_number` = base-36 timestamp**: two orders in the same millisecond collide and the second insert 500s. Astronomically unlikely at your volume; add a random suffix when convenient.
**LOW — Admin revenue counts pending orders** (`/api/admin/stats` uses `.neq("status","cancelled")`): "Total Revenue" includes orders that were never delivered or paid. Count only `delivered` (or `paid`).

---

## 3. ECOMMERCE FUNDAMENTALS — the skeptical mobile buyer's walk

Ad click → home → product → cart → checkout → confirmation, on a phone, first visit, low trust:

**CRITICAL — The demo-product fallback poisons the whole funnel.**
`/api/products` silently serves 12 fake ₹15,900–₹45,900 "Italian luxury" products whenever the DB query fails (see the RLS finding above — this may be happening in production *right now*). Ads would land buyers on products that don't exist and can't be ordered (the server price check correctly rejects them). *Fix: delete the demo fallback; let a DB failure be loud. Verify real products load.*

**HIGH — Your father cannot run deliveries from the admin orders table.**
`src/app/admin/orders/page.tsx` shows order #, date, items, total, status, payment — **no customer name, no phone, no address, no landmark**, and there is no order-detail view. Everything he needs to actually deliver is buried in a JSONB blob only visible in Supabase Studio. The delivery email helps, but the dashboard is supposed to be the ops tool. *Fix: add customer name + phone (click-to-call `tel:` link!) + address/landmark to the table or an expandable row.*

**HIGH — Selecting "UPI" or "Card" at checkout takes no payment but still places the order.**
Checkout offers Card (the default!), UPI, COD. Razorpay is unwired (bug #2), so a customer who picks Card gets... an order with no payment step, and confusion. Worse, COD — your entire business model — is listed *last* and labeled "Cash on Delivery" instead of the reassuring pay-at-door framing. *Fix now, before Razorpay: make pay-at-door the only visible option (default, first, with "No advance payment. Pay when you receive your bag."); re-add UPI/Card only when they actually charge.*

**HIGH — "My Orders" is always empty; wishlist server-sync never works.**
`/api/orders` GET and `/api/wishlist` both verify the token but then query with the plain anon client — no JWT attached — so RLS returns zero rows/blocks the upsert every time. A customer who makes an account to track their order sees "no orders". Guests have no tracking at all, and the footer "Track Order" link leads to this broken page behind a login wall. *Fix: attach the user's token to the Supabase client for those queries (create the client with the Authorization header), and give the confirmation page a "save this number / WhatsApp us to track" affordance for guests.*

**MEDIUM — Out-of-stock is a dead end that still takes orders.** Product page shows "Out of Stock" buried in the Details grid, but Add to Cart stays enabled (and the quantity `+` on a 0-stock item can set quantity to 0 via `Math.min(stock, q+1)`). Server accepts it (no stock check). Product tiles show no stock state at all. *Fix: disable Add to Cart at stock 0 with a "message us on WhatsApp" fallback CTA; cap quantity at stock; tie to the stock fix in §2.*

**MEDIUM — Add-to-cart has no feedback anywhere.** Product page button and every homepage/listing tile add silently; the only signal is the tiny header badge. On mobile this reads as "the button doesn't work" → double-adds or abandonment. *Fix: button success state or a mini cart drawer (already in CLAUDE.md).*

**MEDIUM — Registration demands email confirmation** ("Check your email to confirm") — heavy friction for a WhatsApp-first audience, though guest checkout being the default mitigates it. *Consider disabling confirmation in Supabase settings for launch.*

**LOW — Price-range filter runs 0–₹100,000 in ₹5,000 steps** (`products/page.tsx`) — one step spans your entire catalog. *Fix: 0–₹5,000 in ₹250 steps.*
**LOW — "Bestselling" sort ranks by the fake `review_count`** — i.e., by fiction. Sort by real order counts later; hide the option for now.
**LOW — Missing legal/help pages:** Contact, Shipping & Returns, FAQ, About, Privacy, Terms all render `href="#"` (Footer). India's e-commerce rules expect seller identity/grievance info, and Meta ad review looks for a working privacy policy. *Fix: one simple page each; even short honest text beats dead links.*

---

## 4. CONVERSION PSYCHOLOGY — scored against the CLAUDE.md playbook

### The three mandatory messages ("door delivery", "pay at door", "real phone")
**Score: 0/3 on every public surface.** The phone number +91 77808 62658 appears nowhere on the site. "Pay at door" appears nowhere outside the checkout radio label. Same/next-day Srinagar delivery appears nowhere. The shop address (your #1 trust anchor) appears nowhere — not in the footer, not on a contact page. A skeptical Srinagar buyer landing from an Instagram ad finds a faceless "luxury" template with zero evidence a real local human is behind it.

### Honesty-policy violations currently LIVE (worst section of this audit)
1. **Fake testimonials** — `src/components/home/Testimonials.tsx`: "Priya Sharma, Mumbai", "Ananya Patel, Delhi", "Meera Kapoor, Bangalore" — three invented women in cities you don't even serve, on the homepage. CLAUDE.md explicitly orders this deleted. **Delete before any ad runs.**
2. **Fake star ratings** — every product shows ratings/review counts that were typed into a seed file (§2).
3. **Fake Instagram feed** — `InstagramShowcase.tsx`: six Unsplash stock photos presented as "@BagItUp … #BagItUpStyle", linking to generic `instagram.com`. Fabricated social proof.
4. **Fake newsletter, twice** — `Newsletter.tsx` and the Footer form accept an email, store it nowhere, and print "Welcome to the Bag It Up family." A lie to the customer, and lost leads for you. Wire to a store or remove.
5. **False service claims** — product page promises "2 Year Warranty" and "Easy Returns · 15-day policy" (`products/[id]/page.tsx:127`) with no warranty program and no returns policy page. Your father personally faces these customers; every claim must be one he'll honor.
6. **Wrong phone number in structured data** — `src/app/page.tsx` JSON-LD: `telephone: "+919876543210"` (a placeholder, not your number), a stock-photo `image`, `sameAs: instagram.com`, and "₹₹₹" price range. This is what Google shows about the business.
7. **Luxury fiction everywhere** — hero: "New Collection 2024" (it's 2026), "master artisans in Florence" seed copy, "Luxury Edit" CTA, `seed.sql` products at ₹15,900–₹45,900 — 4–11× your real top price. Positioning inversion of the actual strategy.

### Playbook items simply missing
- No sticky mobile CTA bar on the product page (CTA scrolls away — 90% of traffic is mobile).
- No "Order on WhatsApp" CTA anywhere (CLAUDE.md calls a WhatsApp order "a captured sale"; much of your market shops by DM).
- No COD/pay-at-door badge under price; no delivery-promise line near the CTA.
- Honest scarcity impossible (stock is fiction, §2) and what exists is buried in the Details grid.
- No cross-sell ("Pairs well with") — the AOV lever at your price point.
- No local identity: header has no phone, footer has no address, no brand-story section, hero is generic luxury.
- Checkout has no trust line ("Local Srinagar business · Pay on delivery · Call us…").
- Good news: goal-gradient bar ✅, price anchoring ✅, "Incl. of all taxes" ✅, pickup option with real shop address ✅ (currently the only place the shop exists on the site).

**Net assessment: the current homepage would actively *lower* conversion for your actual audience** — it signals "expensive national brand you've never heard of" instead of "the bag shop in Lalbazar, now online".

---

## 5. PERFORMANCE & AD-READINESS

**CRITICAL — Zero analytics.** No GA4, no GTM, no Meta Pixel — not one tracking tag or event in the entire codebase (`grep` confirms). You cannot measure `view_item`, `add_to_cart`, `begin_checkout`, `purchase`, or `whatsapp_order_click`; Meta cannot optimize delivery without conversion signals; every rupee of ad spend is unmeasurable. **Do not launch ads before this exists.** *Fix: GTM + GA4 + Meta Pixel with the five playbook events.*

**HIGH — Everything is client-rendered.** Every page is `"use client"` with data fetched after JS loads: ad-landing pages paint a spinner first on Kashmir's mobile networks, and product pages serve an empty shell to crawlers/link-unfurlers. *Fix (biggest wins first): make the product page a server component (or add `generateMetadata`) and server-render the homepage sections.*

**HIGH — Not a single `next/image` in the project.** 14 files use raw `<img>`; the hero inline-styles a 1920px Unsplash background (loaded even when a banner exists, at 18% opacity); listing tiles pull 600–800px remote images unsized. LCP on 4G will be poor, and slow pages on ad traffic are paid-for bounces. *Fix: `next/image` with explicit sizes; add your R2 public domain to `next.config.ts` `remotePatterns` (currently only Unsplash is allowed — uploaded product photos can't even use the optimizer).*

**MEDIUM — Entry animations delay perceived load.** Framer-motion fades everything in with 0.2–0.8s staggered delays — the hero headline waits ~0.4s *after* hydration on purpose. On fast connections it's polish; on Srinagar mobile it stacks on top of slow LCP. *Fix: cut delays to ≤0.2s on, or gate animations to desktop.*

**MEDIUM — SEO is for the wrong business.** Metadata targets "luxury bags, designer handbags… Indian luxury brand"; the word **Srinagar appears in zero bytes of HTML**. No local keywords, no per-product titles/descriptions/OG (client page), Google verification is the literal string `"your-google-verification-code"`, `metadataBase` falls back to `bagitup.com` (not your domain), JSON-LD has the wrong phone (§4). Local SEO ("bags in Srinagar") is a free, durable channel you're forfeiting. *Fix: rewrite metadata around Srinagar + bags, correct JSON-LD (`Store` with real address/phone/geo), per-product `generateMetadata`, set `NEXT_PUBLIC_SITE_URL`.*

**LOW — Emails send from `onboarding@resend.dev`** unless `RESEND_FROM_EMAIL` is set — order confirmations from a stranger's domain land in spam and look fake. Verify your domain in Resend before launch; confirm `ADMIN_EMAIL` is set in Vercel or your father receives nothing.
**LOW — Sitemap includes `/auth/login`, `/auth/register`, `/cart`** — noise; drop them.
**LOW — Build fails without `RESEND_API_KEY`** (module-scope `new Resend(...)` in `src/lib/email.ts`) — pre-existing; lazy-init it so preview builds don't depend on secrets.

---

## TOP 10 PRIORITIES (in order, for an ads-soon launch)

1. **Install analytics** — GTM + GA4 + Meta Pixel with `view_item`, `add_to_cart`, `begin_checkout`, `purchase`, `whatsapp_order_click`. Without this, ads are blind spend. (§5)
2. **Purge every honesty violation in one sweep** — delete Testimonials, hide all star ratings, remove the fake Instagram feed, remove warranty/returns claims, fix/remove the fake newsletters, fix the JSON-LD phone. One caught lie in Srinagar kills the brand. (§4)
3. **Close the two unauthenticated write holes** — `/api/categories` writes and the open email relay (move email sending into `/api/orders`). Fix the banners RLS policy at the same time. (§1)
4. **Fix the RLS `auth.users` policies and delete the demo-product fallback** — then verify the live site serves your real products; this likely explains the product-page crash and means real inventory work can start. (§1, §3)
5. **Replace placeholder catalog with real products** — real photos, honest descriptions, real ₹500–₹4,000 prices (critical bug #5). Ads pointing at Florence-artisan fiction convert nobody in Lalbazar.
6. **Make the admin orders table an actual delivery tool** — customer name, click-to-call phone, address + landmark, PICKUP flag (already done) visible per order. (§3)
7. **Checkout payment honesty** — pay-at-door only (first, default, reassurance copy) until Razorpay actually charges; fix customer login routing to `/account` while in that area. (§3, §1)
8. **Stock: check at order time + atomic decrement** — stops overselling, makes honest scarcity buildable, and makes "Only 2 left" true. (§2)
9. **Local trust layer sitewide** — phone number in header, shop address + WhatsApp in footer, trust strip replacing testimonials, checkout trust line, WhatsApp order CTA + sticky CTA bar + COD badge on the product page. This is the conversion strategy itself. (§4)
10. **Performance pass for ad landings** — `next/image` everywhere (add R2 to remotePatterns), server-render product page + homepage, cut animation delays, Srinagar-focused metadata. (§5)

*Fix-before-ads, hard gate: items 1–5. Items 6–8 within the same week. 9–10 immediately after.*

---
*Report only — no code was changed. Findings verified by code inspection on the audited branch; endpoint behavior spot-checked against a local dev server where noted. Items marked "likely" (the RLS `auth.users` failure) need one check against the live Supabase project to confirm.*
