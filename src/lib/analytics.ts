// Central analytics helper — every tracked event on the site goes through
// this file. GA4 fires via window.gtag (loaded in AnalyticsScripts when
// NEXT_PUBLIC_GA_ID is set). Microsoft Clarity records sessions on its own,
// no per-event calls needed.
//
// Meta Pixel (no account yet): every helper already mirrors its event to
// window.fbq, which is a no-op until the Pixel script exists. When the Meta
// account is created, add the Pixel <Script> to AnalyticsScripts.tsx and set
// NEXT_PUBLIC_META_PIXEL_ID — no changes needed here.

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export interface AnalyticsItem {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_variant?: string;
}

function gtagEvent(name: string, params: Record<string, unknown>) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", name, params);
  }
}

function fbqEvent(name: string, params: Record<string, unknown>) {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("track", name, params);
  }
}

export function trackViewItem(item: AnalyticsItem) {
  gtagEvent("view_item", { currency: "INR", value: item.price, items: [item] });
  fbqEvent("ViewContent", { content_ids: [item.item_id], content_name: item.item_name, content_type: "product", currency: "INR", value: item.price });
}

export function trackAddToCart(item: AnalyticsItem) {
  gtagEvent("add_to_cart", { currency: "INR", value: item.price * item.quantity, items: [item] });
  fbqEvent("AddToCart", { content_ids: [item.item_id], content_name: item.item_name, content_type: "product", currency: "INR", value: item.price * item.quantity });
}

export function trackBeginCheckout(items: AnalyticsItem[], value: number) {
  gtagEvent("begin_checkout", { currency: "INR", value, items });
  fbqEvent("InitiateCheckout", { content_ids: items.map((i) => i.item_id), num_items: items.reduce((n, i) => n + i.quantity, 0), currency: "INR", value });
}

export function trackPurchase(opts: { transactionId: string; value: number; shipping: number; items: AnalyticsItem[] }) {
  gtagEvent("purchase", {
    transaction_id: opts.transactionId,
    currency: "INR",
    value: opts.value,
    shipping: opts.shipping,
    items: opts.items,
  });
  fbqEvent("Purchase", { content_ids: opts.items.map((i) => i.item_id), content_type: "product", currency: "INR", value: opts.value });
}

// Custom event: a WhatsApp order is a captured sale — without this, half the
// funnel is invisible. Call from every WhatsApp CTA.
export function trackWhatsAppOrderClick(productName?: string) {
  gtagEvent("whatsapp_order_click", { product_name: productName || "(none)" });
  fbqEvent("Contact", { content_name: productName || "(none)" });
}
