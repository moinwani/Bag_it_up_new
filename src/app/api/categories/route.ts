import { NextRequest, NextResponse } from "next/server";
import { getSupabaseForRequest } from "@/lib/supabase";
import { mapCategoryFromDB } from "@/lib/mapper";

export async function GET() {
  const supabase = getSupabaseForRequest();
  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ categories: (categories || []).map(mapCategoryFromDB) });
}

export async function POST(request: NextRequest) {
  const supabase = getSupabaseForRequest();
  const body = await request.json();
  const { data, error } = await supabase.from("categories").insert(body).select().single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ category: mapCategoryFromDB(data) }, { status: 201 });
}
