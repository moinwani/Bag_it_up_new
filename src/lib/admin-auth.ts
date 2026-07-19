import { NextRequest } from "next/server";
import { getSupabaseForRequest } from "@/lib/supabase";

// Admin API routes use the service-role client (which bypasses RLS), so every
// caller must present a token belonging to a user with the admin role.
export async function requireAdmin(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return null;
  const supabase = getSupabaseForRequest();
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user || user.user_metadata?.role !== "admin") return null;
  return user;
}
