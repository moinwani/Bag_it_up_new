import { NextRequest, NextResponse } from "next/server";
import { getSupabaseForRequest, getSupabaseAdmin } from "@/lib/supabase";
import { mapCategoryFromDB } from "@/lib/mapper";

const demoCategories = [
  { id: "1", name: "Tote Bags", slug: "tote-bags", description: "Effortless elegance for every day", featured: true, sortOrder: 1, isActive: true },
  { id: "2", name: "Leather Bags", slug: "leather-bags", description: "Timeless craftsmanship in premium leather", featured: true, sortOrder: 2, isActive: true },
  { id: "3", name: "Sling Bags", slug: "sling-bags", description: "Modern silhouettes for hands-free style", featured: false, sortOrder: 3, isActive: true },
  { id: "4", name: "Handbags", slug: "handbags", description: "Sophisticated silhouettes for every occasion", featured: true, sortOrder: 4, isActive: true },
  { id: "5", name: "Luxury Collection", slug: "luxury-collection", description: "Our most exquisite limited editions", featured: true, sortOrder: 5, isActive: true },
];

function isSupabaseConfigured() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://your-project.supabase.co";
}

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ categories: demoCategories });
  }

  const supabase = getSupabaseForRequest();
  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !categories?.length) {
    return NextResponse.json({ categories: demoCategories });
  }

  return NextResponse.json({ categories: (categories?.length ? categories : demoCategories).map(mapCategoryFromDB) });
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }
  const supabase = getSupabaseAdmin();
  const body = await request.json();
  const { data, error } = await supabase.from("categories").insert(body).select().single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ category: mapCategoryFromDB(data) }, { status: 201 });
}
