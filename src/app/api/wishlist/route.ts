import { NextRequest, NextResponse } from "next/server";
import { getSupabaseForRequest, getSupabaseAdmin } from "@/lib/supabase";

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

  // Service client scoped to the verified user — the anon client has no auth
  // context, so RLS would return nothing.
  const { data } = await getSupabaseAdmin()
    .from("wishlists")
    .select("product_ids")
    .eq("user_id", user.id)
    .single();

  return NextResponse.json({ product_ids: data?.product_ids || [] });
}

export async function POST(request: NextRequest) {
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

  const { product_id } = await request.json();
  const admin = getSupabaseAdmin();

  const { data: existing } = await admin
    .from("wishlists")
    .select("product_ids")
    .eq("user_id", user.id)
    .single();

  const currentIds: string[] = existing?.product_ids || [];
  const updated = currentIds.includes(product_id)
    ? currentIds.filter((id) => id !== product_id)
    : [...currentIds, product_id];

  const { error } = await admin
    .from("wishlists")
    .upsert({ user_id: user.id, product_ids: updated });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ product_ids: updated });
}
