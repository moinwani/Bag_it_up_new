import { NextRequest, NextResponse } from "next/server";
import { getSupabaseForRequest, getSupabaseAdmin } from "@/lib/supabase";
import { mapProductFromDB, mapProductToDB } from "@/lib/mapper";
import { requireAdmin } from "@/lib/admin-auth";

const demoProducts = [
  { id: "1", name: "The Signature Tote", slug: "signature-tote", price: 24900, compareAtPrice: 29900, description: "A masterpiece of Italian craftsmanship, the Signature Tote embodies effortless elegance. Crafted from the finest full-grain leather, each bag is meticulously hand-stitched by master artisans in Florence. The spacious interior is lined with sumptuous suede, while the signature gold-toned hardware adds a touch of refined luxury.", images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80", "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80", "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80", "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80"], category: "Tote Bags", material: "Full-grain Italian Leather", dimensions: "35cm x 28cm x 15cm", weight: "0.8 kg", color: "Noir", colors: ["Noir", "Cognac", "Ivory"], stock: 10, rating: 4.8, reviewCount: 156 },
  { id: "2", name: "Italian Leather Satchel", slug: "italian-leather-satchel", price: 34900, description: "The Italian Leather Satchel combines classic sophistication with modern functionality. Handcrafted from premium full-grain leather that develops a beautiful patina over time.", images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80", "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80"], category: "Leather Bags", material: "Full-grain Leather", dimensions: "30cm x 22cm x 12cm", weight: "0.9 kg", color: "Cognac", colors: ["Cognac", "Noir", "Bordeaux"], stock: 5, rating: 4.9, reviewCount: 89 },
  { id: "3", name: "Evening Clutch Noir", slug: "evening-clutch-noir", price: 18900, compareAtPrice: 22900, description: "The Evening Clutch Noir is the epitome of evening elegance. Wrapped in sumptuous satin with leather trim, this clutch features a magnetic closure and chain strap.", images: ["https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80", "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80"], category: "Handbags", material: "Satin & Leather", dimensions: "22cm x 12cm x 5cm", weight: "0.3 kg", color: "Noir", colors: ["Noir", "Champagne", "Ruby"], stock: 15, rating: 4.7, reviewCount: 67 },
  { id: "4", name: "The Luxe Carryall", slug: "luxe-carryall", price: 45900, description: "The Luxe Carryall represents the pinnacle of our Luxury Collection. Crafted from exquisite croc-embossed leather with hand-painted edges and silk lining.", images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80", "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80"], category: "Luxury Collection", material: "Croc-embossed Leather", dimensions: "38cm x 25cm x 18cm", weight: "1.1 kg", color: "Onyx", colors: ["Onyx", "Pearl", "Gold"], stock: 3, rating: 5.0, reviewCount: 42 },
  { id: "5", name: "The Milano", slug: "the-milano", price: 28900, description: "Inspired by the timeless elegance of Milan, this handbag features pebbled leather with a buttery soft texture, gold chain strap, and the iconic Bag It Up clasp.", images: ["https://images.unsplash.com/photo-1591561954557-26941169b49e?w=800&q=80", "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=800&q=80"], category: "Handbags", material: "Pebbled Leather", dimensions: "25cm x 18cm x 10cm", weight: "0.6 kg", color: "Blush", colors: ["Blush", "Noir", "Sage"], stock: 8, rating: 4.8, reviewCount: 124 },
  { id: "6", name: "Vintage Leather Crossbody", slug: "vintage-crossbody", price: 19900, compareAtPrice: 25900, description: "The Vintage Leather Crossbody carries the soul of heritage craftsmanship. Made from vintage-effect leather with antique brass hardware.", images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80", "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80"], category: "Leather Bags", material: "Vintage Leather", dimensions: "20cm x 15cm x 7cm", weight: "0.4 kg", color: "Tan", colors: ["Tan", "Noir", "Olive"], stock: 12, rating: 4.9, reviewCount: 89 },
  { id: "7", name: "The Soho Sling", slug: "soho-sling", price: 15900, description: "Urban sophistication meets hands-free convenience. Crafted from durable nylon with buttery leather accents.", images: ["https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=800&q=80", "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80"], category: "Sling Bags", material: "Nylon & Leather", dimensions: "18cm x 28cm x 8cm", weight: "0.35 kg", color: "Charcoal", colors: ["Charcoal", "Navy", "Sand"], stock: 20, rating: 4.7, reviewCount: 56 },
  { id: "8", name: "Executive Briefcase", slug: "executive-briefcase", price: 39900, description: "Command the boardroom with the Executive Briefcase. Full-grain leather with padded laptop compartment.", images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80", "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80"], category: "Leather Bags", material: "Full-grain Leather", dimensions: "40cm x 30cm x 12cm", weight: "1.3 kg", color: "Noir", colors: ["Noir", "Brown"], stock: 6, rating: 4.9, reviewCount: 212 },
  { id: "9", name: "The Kyoto Tote", slug: "kyoto-tote", price: 22900, description: "Inspired by the serene aesthetics of Kyoto, this tote blends Japanese minimalism with Italian craftsmanship.", images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80", "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80"], category: "Tote Bags", material: "Canvas & Leather", dimensions: "40cm x 32cm x 16cm", weight: "0.65 kg", color: "Ivory", colors: ["Ivory", "Navy"], stock: 14, rating: 4.6, reviewCount: 38 },
  { id: "10", name: "Mini Saddle Bag", slug: "mini-saddle", price: 18900, description: "A contemporary icon in the making. Distinctive curved silhouette, smooth leather finish, and gold chain detail.", images: ["https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80", "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=800&q=80"], category: "Sling Bags", material: "Smooth Leather", dimensions: "18cm x 15cm x 6cm", weight: "0.3 kg", color: "Burgundy", colors: ["Burgundy", "Noir", "Cream"], stock: 11, rating: 4.8, reviewCount: 73 },
  { id: "11", name: "The Palermo Hobo", slug: "palermo-hobo", price: 27900, description: "Capturing the effortless glamour of Sicilian summers. Supple, slouchy leather with braided handle.", images: ["https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=800&q=80", "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=800&q=80"], category: "Handbags", material: "Supple Leather", dimensions: "33cm x 28cm x 14cm", weight: "0.7 kg", color: "Caramel", colors: ["Caramel", "Noir", "Olive"], stock: 7, rating: 4.7, reviewCount: 91 },
  { id: "12", name: "Quilted Evening Bag", slug: "quilted-evening", price: 31900, description: "A testament to artisanal excellence. Each diamond quilt is individually stitched on the softest lambskin.", images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80", "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80"], category: "Luxury Collection", material: "Quilted Lambskin", dimensions: "20cm x 12cm x 6cm", weight: "0.35 kg", color: "Ivory", colors: ["Ivory", "Noir", "Blush"], stock: 4, rating: 4.9, reviewCount: 28 },
];

function isSupabaseConfigured() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://your-project.supabase.co";
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    const product = demoProducts.find((p) => p.slug === id || p.id === id);
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    return NextResponse.json({ product });
  }

  const supabase = getSupabaseForRequest();
  const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const query = supabase.from("products").select("*");
  if (isUUID) query.eq("id", id);
  else query.eq("slug", id);

  const { data, error } = await query.single();
  if (error || !data) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  return NextResponse.json({ product: mapProductFromDB(data) });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  const supabase = getSupabaseAdmin();
  const { id: recordId } = await params;
  const body = await request.json();
  const { data, error } = await supabase.from("products").update(mapProductToDB(body)).eq("id", recordId).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ product: mapProductFromDB(data) });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  const supabase = getSupabaseAdmin();
  const { id: recordId } = await params;

  const { data: product } = await supabase.from("products").select("images").eq("id", recordId).single();
  if (product?.images?.length) {
    try {
      const { extractKeyFromUrl, deleteFromR2 } = await import("@/lib/r2");
      for (const imgUrl of product.images) {
        const key = extractKeyFromUrl(imgUrl);
        if (key) await deleteFromR2(key);
      }
    } catch {}
  }

  const { error } = await supabase.from("products").delete().eq("id", recordId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ message: "Product deleted" });
}
