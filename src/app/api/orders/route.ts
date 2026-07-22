import { NextRequest, NextResponse } from "next/server";
import { getSupabaseForRequest, getSupabaseAdmin } from "@/lib/supabase";
import { deliveryFeeFor } from "@/lib/delivery";
import { sendOrderConfirmation } from "@/lib/email";

export async function POST(request: NextRequest) {
  const supabase = getSupabaseForRequest();
  const adminClient = getSupabaseAdmin();

  // Checkout is guest-first: a token links the order to an account, but is optional.
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  let userId: string | null = null;
  if (token) {
    const { data: { user } } = await supabase.auth.getUser(token);
    userId = user?.id ?? null;
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { items, shipping_address, delivery_method, subtotal, shipping, tax, total, payment_method } = body || {};
  const isPickup = delivery_method === "pickup";

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Order has no items" }, { status: 400 });
  }
  if (!shipping_address || typeof shipping_address !== "object") {
    return NextResponse.json({ error: "Shipping address is required" }, { status: 400 });
  }
  // Pickup orders only need a name and phone; delivery needs a full Srinagar address.
  for (const field of isPickup ? ["firstName", "phone"] : ["firstName", "phone", "street", "city"]) {
    if (!String(shipping_address[field] || "").trim()) {
      return NextResponse.json({ error: `Shipping address is missing ${field}` }, { status: 400 });
    }
  }
  const phone = String(shipping_address.phone).replace(/[\s()-]/g, "").replace(/^(\+91|91|0)(?=[6-9]\d{9}$)/, "");
  if (!/^[6-9]\d{9}$/.test(phone)) {
    return NextResponse.json({ error: "A valid 10-digit Indian mobile number is required" }, { status: 400 });
  }
  if (!isPickup) {
    const pin = String(shipping_address.zipCode || "").trim();
    if (!/^190\d{3}$/.test(pin)) {
      return NextResponse.json({ error: "We currently deliver within Srinagar (PIN 190xxx). Coming to more cities soon!" }, { status: 400 });
    }
  }
  if (![subtotal, shipping, tax, total].every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0)) {
    return NextResponse.json({ error: "Invalid order totals" }, { status: 400 });
  }

  // Store the normalized number — it's what the owner dials to coordinate delivery.
  shipping_address.phone = phone;
  shipping_address.delivery_method = isPickup ? "pickup" : "delivery";

  // Never trust client-sent prices: recompute everything from the products table.
  for (const item of items) {
    if (typeof item?.productId !== "string" || !Number.isInteger(item?.quantity) || item.quantity < 1 || item.quantity > 99) {
      return NextResponse.json({ error: "Invalid item in order" }, { status: 400 });
    }
  }
  const { data: dbProducts, error: productsError } = await adminClient
    .from("products")
    .select("id, name, price, is_active, stock")
    .in("id", items.map((i) => i.productId));
  if (productsError) {
    return NextResponse.json({ error: productsError.message }, { status: 500 });
  }
  const productById = new Map((dbProducts || []).map((p) => [p.id, p]));
  let serverSubtotal = 0;
  for (const item of items) {
    const product = productById.get(item.productId);
    if (!product || !product.is_active) {
      return NextResponse.json({ error: `"${item.name || item.productId}" is no longer available — please refresh your cart` }, { status: 400 });
    }
    if (item.price !== product.price) {
      return NextResponse.json({ error: "Prices have changed since you added items — please refresh your cart" }, { status: 400 });
    }
    if (item.quantity > product.stock) {
      return NextResponse.json({
        error: product.stock <= 0
          ? `"${product.name}" is sold out — please remove it from your cart`
          : `Only ${product.stock} left of "${product.name}" — please reduce the quantity`,
      }, { status: 409 });
    }
    serverSubtotal += product.price * item.quantity;
  }
  const serverShipping = isPickup ? 0 : deliveryFeeFor(serverSubtotal);
  const serverTotal = serverSubtotal + serverShipping;
  if (subtotal !== serverSubtotal || shipping !== serverShipping || tax !== 0 || total !== serverTotal) {
    return NextResponse.json({ error: "Order total doesn't match current prices — please refresh your cart" }, { status: 400 });
  }

  // Atomically claim stock before creating the order. The Postgres function
  // rolls back all decrements if any line has too little stock, so two
  // simultaneous orders can never oversell the last bag.
  const stockItems = items.map((i) => ({ id: i.productId, qty: i.quantity }));
  const { error: stockError } = await adminClient.rpc("claim_order_stock", { p_items: stockItems });
  if (stockError) {
    const soldOutId = stockError.message?.match(/OUT_OF_STOCK:([0-9a-f-]+)/i)?.[1];
    const soldOutName = soldOutId ? productById.get(soldOutId)?.name : undefined;
    return NextResponse.json({
      error: soldOutName
        ? `"${soldOutName}" just sold out — please refresh your cart`
        : "An item in your cart just sold out — please refresh your cart",
    }, { status: 409 });
  }

  const orderNumber = "BIU-" + Date.now().toString(36).toUpperCase();

  const { data, error } = await adminClient
    .from("orders")
    .insert({
      user_id: userId,
      order_number: orderNumber,
      items,
      shipping_address,
      subtotal: serverSubtotal,
      shipping: serverShipping,
      tax: 0,
      total: serverTotal,
      payment_method: payment_method || "cod",
      status: "pending",
      payment_status: "pending",
    })
    .select()
    .single();

  if (error) {
    // The order row failed after stock was claimed — give the stock back.
    await adminClient.rpc("restore_order_stock", { p_items: stockItems });
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Emails are sent server-side from validated order data — the old public
  // email route was an open relay. Never fails the order (errors are
  // swallowed inside sendOrderConfirmation).
  await sendOrderConfirmation({
    customerName: `${shipping_address.firstName} ${shipping_address.lastName || ""}`.trim(),
    customerEmail: String(shipping_address.email || "").trim(),
    deliveryMethod: isPickup ? "pickup" : "delivery",
    orderNumber,
    subtotal: serverSubtotal,
    deliveryFee: serverShipping,
    total: serverTotal,
    items: items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price, color: i.color })),
    shipping: {
      street: shipping_address.street || "",
      landmark: shipping_address.landmark || "",
      city: shipping_address.city || "",
      state: shipping_address.state || "",
      zipCode: shipping_address.zipCode || "",
      phone,
    },
  });

  return NextResponse.json({ order: data }, { status: 201 });
}

export async function GET(request: NextRequest) {
  const supabase = getSupabaseForRequest();
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "");

  if (!token) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  // The anon client carries no auth context, so RLS (auth.uid() = user_id)
  // would return zero rows. Query with the service client, scoped to the
  // verified user's id — a customer only ever sees their own orders.
  const { data: orders, error } = await getSupabaseAdmin()
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ orders });
}
