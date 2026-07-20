import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;

  let query = supabase.from("orders").select("*", { count: "exact" });

  if (status && status !== "All") {
    query = query.eq("status", status.toLowerCase());
  }

  const { data: orders, count, error } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ orders, total: count || 0, page, totalPages: Math.ceil((count || 0) / limit) });
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const body = await request.json();
  const { orderId, status } = body;

  const { data: current, error: fetchError } = await supabase
    .from("orders")
    .select("status, items")
    .eq("id", orderId)
    .single();
  if (fetchError || !current) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Keep stock in sync with cancellation state.
  const stockItems = (current.items || [])
    .filter((i: any) => i?.productId && Number.isInteger(i?.quantity))
    .map((i: any) => ({ id: i.productId, qty: i.quantity }));
  if (stockItems.length > 0) {
    if (status === "cancelled" && current.status !== "cancelled") {
      await supabase.rpc("restore_order_stock", { p_items: stockItems });
    } else if (current.status === "cancelled" && status !== "cancelled") {
      const { error: claimError } = await supabase.rpc("claim_order_stock", { p_items: stockItems });
      if (claimError) {
        return NextResponse.json({ error: "Cannot reactivate this order — not enough stock left. Restock first." }, { status: 409 });
      }
    }
  }

  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ order: data });
}
