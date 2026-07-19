import { NextRequest, NextResponse } from "next/server";
import { getSupabaseForRequest, getSupabaseAdmin } from "@/lib/supabase";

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

  const { items, shipping_address, subtotal, shipping, tax, total, payment_method } = body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Order has no items" }, { status: 400 });
  }
  if (!shipping_address || typeof shipping_address !== "object") {
    return NextResponse.json({ error: "Shipping address is required" }, { status: 400 });
  }
  for (const field of ["firstName", "phone", "street", "city"]) {
    if (!String(shipping_address[field] || "").trim()) {
      return NextResponse.json({ error: `Shipping address is missing ${field}` }, { status: 400 });
    }
  }
  const phone = String(shipping_address.phone).replace(/[\s()-]/g, "").replace(/^(\+91|91|0)(?=[6-9]\d{9}$)/, "");
  if (!/^[6-9]\d{9}$/.test(phone)) {
    return NextResponse.json({ error: "A valid 10-digit Indian mobile number is required" }, { status: 400 });
  }
  const pin = String(shipping_address.zipCode || "").trim();
  if (!/^190\d{3}$/.test(pin)) {
    return NextResponse.json({ error: "We currently deliver within Srinagar (PIN 190xxx). Coming to more cities soon!" }, { status: 400 });
  }
  if (![subtotal, shipping, tax, total].every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0)) {
    return NextResponse.json({ error: "Invalid order totals" }, { status: 400 });
  }

  // Store the normalized number — it's what the owner dials to coordinate delivery.
  shipping_address.phone = phone;

  const orderNumber = "BIU-" + Date.now().toString(36).toUpperCase();

  const { data, error } = await adminClient
    .from("orders")
    .insert({
      user_id: userId,
      order_number: orderNumber,
      items,
      shipping_address,
      subtotal,
      shipping,
      tax,
      total,
      payment_method: payment_method || "cod",
      status: "pending",
      payment_status: "pending",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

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

  const { data: orders, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ orders });
}
