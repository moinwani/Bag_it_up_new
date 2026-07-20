import { NextRequest, NextResponse } from "next/server";
import { getSupabaseForRequest, getSupabaseAdmin } from "@/lib/supabase";
import { mapProductFromDB, mapProductToDB } from "@/lib/mapper";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const supabase = getSupabaseForRequest();
  const featured = searchParams.get("featured");
  const bestseller = searchParams.get("bestseller");
  const newArrival = searchParams.get("newArrival");
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const limit = parseInt(searchParams.get("limit") || "20");
  const page = parseInt(searchParams.get("page") || "1");
  const offset = (page - 1) * limit;

  let query = supabase.from("products").select("*", { count: "exact" }).eq("is_active", true);

  if (featured === "true") query = query.eq("featured", true);
  if (bestseller === "true") query = query.eq("bestseller", true);
  if (newArrival === "true") query = query.eq("new_arrival", true);
  if (category && category !== "All") query = query.eq("category", category);
  if (search) {
    // Strip PostgREST filter metacharacters — raw interpolation lets callers
    // alter the .or() filter expression.
    const safe = search.replace(/[,().]/g, " ").trim();
    if (safe) query = query.or(`name.ilike.%${safe}%,description.ilike.%${safe}%`);
  }

  switch (sort) {
    case "price-asc": query = query.order("price", { ascending: true }); break;
    case "price-desc": query = query.order("price", { ascending: false }); break;
    default: query = query.order("created_at", { ascending: false });
  }

  query = query.range(offset, offset + limit - 1);

  const { data: products, count, error } = await query;

  // No demo fallback: a DB failure must be loud, not masked by fake products.
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const mapped = (products || []).map(mapProductFromDB);
  const total = count || 0;
  return NextResponse.json({ products: mapped, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const body = await request.json();
  const dbData = mapProductToDB(body);
  const { data, error } = await supabase.from("products").insert(dbData).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ product: mapProductFromDB(data) }, { status: 201 });
}
