import { NextRequest, NextResponse } from "next/server";
import { getSupabaseForRequest, getSupabaseAdmin } from "@/lib/supabase";
import { mapProductFromDB, mapProductToDB } from "@/lib/mapper";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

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

  const supabase = getSupabaseAdmin();
  const { id: recordId } = await params;

  const { data: product } = await supabase.from("products").select("images, slug").eq("id", recordId).single();
  if (product?.images?.length) {
    try {
      const { extractKeyFromUrl, deleteFromR2 } = await import("@/lib/r2");
      for (const imgUrl of product.images) {
        const key = extractKeyFromUrl(imgUrl);
        if (key) await deleteFromR2(key);
      }
    } catch {}
  }
  // Belt-and-suspenders: sweep the whole products/<slug>/ prefix too, in case
  // any upload never made it into (or fell out of) the saved images[] above.
  if (product?.slug) {
    try {
      const { deleteR2Prefix } = await import("@/lib/r2");
      await deleteR2Prefix(`products/${product.slug}/`);
    } catch {}
  }

  const { error } = await supabase.from("products").delete().eq("id", recordId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ message: "Product deleted" });
}
