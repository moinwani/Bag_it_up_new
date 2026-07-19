import { NextRequest, NextResponse } from "next/server";
import { getSupabaseForRequest, getSupabaseAdmin } from "@/lib/supabase";
import { mapProductFromDB, mapProductToDB } from "@/lib/mapper";
import { requireAdmin } from "@/lib/admin-auth";

const demoProducts = [
  { id: "1", name: "The Signature Tote", slug: "signature-tote", price: 24900, compareAtPrice: 29900, images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80"], category: "Tote Bags", rating: 4.8, reviewCount: 156, material: "Italian Leather", featured: true, bestseller: true },
  { id: "2", name: "Italian Leather Satchel", slug: "italian-leather-satchel", price: 34900, images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80"], category: "Leather Bags", rating: 4.9, reviewCount: 89, material: "Full-grain Leather", bestseller: true },
  { id: "3", name: "Evening Clutch Noir", slug: "evening-clutch-noir", price: 18900, compareAtPrice: 22900, images: ["https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80"], category: "Handbags", rating: 4.7, reviewCount: 67, material: "Satin & Leather" },
  { id: "4", name: "The Luxe Carryall", slug: "luxe-carryall", price: 45900, images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80"], category: "Luxury Collection", rating: 5.0, reviewCount: 42, material: "Croc-embossed Leather", featured: true },
  { id: "5", name: "The Milano", slug: "the-milano", price: 28900, images: ["https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600&q=80"], category: "Handbags", rating: 4.8, reviewCount: 124, material: "Pebbled Leather", bestseller: true },
  { id: "6", name: "Vintage Leather Crossbody", slug: "vintage-crossbody", price: 19900, compareAtPrice: 25900, images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80"], category: "Leather Bags", rating: 4.9, reviewCount: 89, material: "Vintage Leather", bestseller: true },
  { id: "7", name: "The Soho Sling", slug: "soho-sling", price: 15900, images: ["https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=600&q=80"], category: "Sling Bags", rating: 4.7, reviewCount: 56, material: "Nylon & Leather" },
  { id: "8", name: "Executive Briefcase", slug: "executive-briefcase", price: 39900, images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80"], category: "Leather Bags", rating: 4.9, reviewCount: 212, material: "Full-grain Leather", bestseller: true },
  { id: "9", name: "The Kyoto Tote", slug: "kyoto-tote", price: 22900, images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80"], category: "Tote Bags", rating: 4.6, reviewCount: 38, material: "Canvas & Leather", newArrival: true },
  { id: "10", name: "Mini Saddle Bag", slug: "mini-saddle", price: 18900, images: ["https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80"], category: "Sling Bags", rating: 4.8, reviewCount: 73, material: "Smooth Leather", newArrival: true },
  { id: "11", name: "The Palermo Hobo", slug: "palermo-hobo", price: 27900, images: ["https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=600&q=80"], category: "Handbags", rating: 4.7, reviewCount: 91, material: "Supple Leather", newArrival: true },
  { id: "12", name: "Quilted Evening Bag", slug: "quilted-evening", price: 31900, images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80"], category: "Luxury Collection", rating: 4.9, reviewCount: 28, material: "Quilted Lambskin", featured: true, newArrival: true },
];

function getDemoProducts(searchParams: URLSearchParams) {
  let products = [...demoProducts];
  const featured = searchParams.get("featured");
  const bestseller = searchParams.get("bestseller");
  const newArrival = searchParams.get("newArrival");
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const limit = parseInt(searchParams.get("limit") || "20");

  if (featured === "true") products = products.filter((p) => p.featured);
  if (bestseller === "true") products = products.filter((p) => p.bestseller);
  if (newArrival === "true") products = products.filter((p) => p.newArrival);
  if (category && category !== "All") products = products.filter((p) => p.category === category);
  if (search) {
    const q = search.toLowerCase();
    products = products.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }
  if (sort === "price-asc") products.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") products.sort((a, b) => b.price - a.price);
  if (sort === "bestselling") products.sort((a, b) => b.reviewCount - a.reviewCount);

  return products.slice(0, limit);
}

function isSupabaseConfigured() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://your-project.supabase.co";
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  if (!isSupabaseConfigured()) {
    const products = getDemoProducts(searchParams);
    return NextResponse.json({ products, total: products.length, page: 1, totalPages: 1 });
  }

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
    const fallback = getDemoProducts(searchParams);
    return NextResponse.json({ products: fallback, total: fallback.length, page: 1, totalPages: 1 });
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

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }
  const supabase = getSupabaseAdmin();
  const body = await request.json();
  const dbData = mapProductToDB(body);
  const { data, error } = await supabase.from("products").insert(dbData).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ product: mapProductFromDB(data) }, { status: 201 });
}
