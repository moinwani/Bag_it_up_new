import { NextRequest, NextResponse } from "next/server";
import { getSupabaseForRequest } from "@/lib/supabase";
import { mapProductFromDB, mapProductToDB } from "@/lib/mapper";

export async function GET(request: NextRequest) {
  const supabase = getSupabaseForRequest();
  const { searchParams } = new URL(request.url);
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
  if (search) query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);

  switch (sort) {
    case "price-asc": query = query.order("price", { ascending: true }); break;
    case "price-desc": query = query.order("price", { ascending: false }); break;
    case "bestselling": query = query.order("review_count", { ascending: false }); break;
    default: query = query.order("created_at", { ascending: false });
  }

  query = query.range(offset, offset + limit - 1);

  const { data: products, count, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const mapped = (products || []).map(mapProductFromDB);
  const total = count || 0;
  return NextResponse.json({ products: mapped, total, page, totalPages: Math.ceil(total / limit) });
}

export async function POST(request: NextRequest) {
  const supabase = getSupabaseForRequest();
  const body = await request.json();
  const dbData = mapProductToDB(body);
  const { data, error } = await supabase.from("products").insert(dbData).select().single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ product: mapProductFromDB(data) }, { status: 201 });
}
