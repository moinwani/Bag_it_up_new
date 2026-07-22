import type { Metadata } from "next";
import { getSupabaseForRequest } from "@/lib/supabase";
import ProductDetail from "./ProductDetail";

interface MetaProduct {
  name: string;
  price: number;
  description?: string;
  images?: string[];
}

// Server-side fetch used only for per-product metadata (shared link previews
// on WhatsApp / Instagram ads). The interactive UI still loads client-side.
async function fetchProductForMeta(idOrSlug: string): Promise<MetaProduct | null> {
  try {
    const supabase = getSupabaseForRequest();
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    const query = supabase.from("products").select("name, price, description, images");
    if (isUUID) query.eq("id", idOrSlug);
    else query.eq("slug", idOrSlug);
    const { data } = await query.single();
    if (!data) return null;
    return { name: data.name, price: data.price, description: data.description, images: data.images };
  } catch {
    return null;
  }
}

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProductForMeta(id);
  if (!product) {
    return { title: "Product Not Found" };
  }
  const title = `${product.name} — ₹${product.price.toLocaleString("en-IN")}`;
  const description = `${product.name}. Delivered to your door in Srinagar — pay on delivery, cash or UPI. ${(product.description || "").slice(0, 120)}`.trim();
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: product.images?.length ? [{ url: product.images[0] }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: product.images?.length ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage(
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return <ProductDetail slug={id} />;
}
