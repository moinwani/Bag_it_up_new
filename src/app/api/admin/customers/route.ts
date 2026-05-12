import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase.auth.admin.listUsers();
    const users = (data?.users || []).map((u) => ({
      id: u.id,
      name: u.user_metadata?.name || u.email?.split("@")[0] || "User",
      email: u.email,
      created_at: u.created_at,
      role: u.user_metadata?.role || "user",
    }));
    return NextResponse.json({ customers: users, total: users.length });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
