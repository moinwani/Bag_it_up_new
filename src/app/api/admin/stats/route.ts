import { NextResponse } from "next/server";
import { getSupabaseForRequest } from "@/lib/supabase";

export async function GET() {
  const supabase = getSupabaseForRequest();

  const [{ count: totalProducts }, { count: totalOrders }, { count: totalCustomers }] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.auth.admin.listUsers().then((r) => ({ data: [], count: r.data?.users?.length || 0, error: r.error })),
  ]);

  const { data: revenueData } = await supabase
    .from("orders")
    .select("total")
    .neq("status", "cancelled");

  const totalRevenue = revenueData?.reduce((sum, o) => sum + (o.total || 0), 0) || 0;

  const { data: recentOrders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5);

  return NextResponse.json({
    stats: { totalProducts: totalProducts || 0, totalOrders: totalOrders || 0, totalCustomers: totalCustomers || 0, totalRevenue },
    recentOrders: recentOrders || [],
  });
}
