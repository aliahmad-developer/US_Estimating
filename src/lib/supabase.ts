import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
let cached: SupabaseClient | undefined;
export function adminDb(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret)
    throw new Error("Supabase server credentials are missing");
  return (cached ??= createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  }));
}
