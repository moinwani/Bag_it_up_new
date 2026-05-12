import { NextRequest, NextResponse } from "next/server";
import { getSupabaseForRequest } from "@/lib/supabase";
import { mapProductFromDB } from "@/lib/mapper";

export async function GET(request: NextRequest) {
  const supabase = getSupabaseForRequest();
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;

  let query = supabase.from("products").select("*", { count: "exact" });

  if (search) {
    query = query.or(`name.ilike.%${search}%,category.ilike.%${search}%`);
  }

  const { data: products, count, error } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    products: (products || []).map(mapProductFromDB),
    total: count || 0,
    page,
    totalPages: Math.ceil((count || 0) / limit),
  });
}
