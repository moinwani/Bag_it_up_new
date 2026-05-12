import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

let _supabase: SupabaseClient | null = null;
let _supabaseAdmin: SupabaseClient | null = null;

function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(supabaseUrl || "http://localhost", supabaseAnonKey || "placeholder");
  }
  return _supabase;
}

function getAdmin() {
  if (!_supabaseAdmin) {
    _supabaseAdmin = createClient(
      supabaseUrl || "http://localhost",
      supabaseServiceRoleKey || "placeholder",
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
  }
  return _supabaseAdmin;
}

export { getSupabase, getAdmin };
export function getSupabaseForRequest() { return getSupabase(); }
export function getSupabaseAdmin() { return getAdmin(); }
