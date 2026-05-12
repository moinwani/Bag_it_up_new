import { NextResponse } from "next/server";
import { getSupabaseForRequest } from "@/lib/supabase";

export async function GET() {
  try {
    const supabase = getSupabaseForRequest();
    const { data, error } = await supabase
      .from("banners")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ banners: data || [] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
