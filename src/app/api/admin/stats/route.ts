import { NextResponse } from "next/server";
import { getSupabaseForRequest, getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  try {
    const supabase = getSupabaseForRequest();
    const supabaseAdmin = getSupabaseAdmin();

    const [{ count: totalProducts }, { count: totalOrders }] = await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
    ]);

    let totalCustomers = 0;
    try {
      const { data: usersData } = await supabaseAdmin.auth.admin.listUsers();
      totalCustomers = usersData?.users?.length || 0;
    } catch {}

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
      stats: { totalProducts: totalProducts || 0, totalOrders: totalOrders || 0, totalCustomers, totalRevenue },
      recentOrders: recentOrders || [],
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
