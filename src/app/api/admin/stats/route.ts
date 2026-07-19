import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 401 });
  }

  try {
    // Service-role client: RLS hides guest orders (user_id is null) and
    // inactive products from the anon client, so counts would read low/zero.
    const supabaseAdmin = getSupabaseAdmin();

    const [{ count: totalProducts }, { count: totalOrders }] = await Promise.all([
      supabaseAdmin.from("products").select("*", { count: "exact", head: true }),
      supabaseAdmin.from("orders").select("*", { count: "exact", head: true }),
    ]);

    let totalCustomers = 0;
    try {
      const { data: usersData } = await supabaseAdmin.auth.admin.listUsers();
      totalCustomers = usersData?.users?.length || 0;
    } catch {}

    const { data: revenueData } = await supabaseAdmin
      .from("orders")
      .select("total")
      .neq("status", "cancelled");

    const totalRevenue = revenueData?.reduce((sum, o) => sum + (o.total || 0), 0) || 0;

    const { data: recentOrders } = await supabaseAdmin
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
