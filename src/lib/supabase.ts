import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
let cached: SupabaseClient | undefined;
function createAdminClient(transport?: typeof fetch): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret)
    throw new Error("Supabase server credentials are missing");
  return createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(transport ? { global: { fetch: transport } } : {}),
  });
}

export function adminDb(): SupabaseClient {
  return (cached ??= createAdminClient());
}

export async function downloadQuoteDocument(path: string, signal: AbortSignal): Promise<Blob> {
  // Storage 2.7.1 only accepts transform options; set request controls on
  // an isolated transport so the shared admin client cannot inherit them.
  const client = createAdminClient((input, init) =>
    fetch(input, { ...init, signal, cache: "no-store" }),
  );
  const { data, error } = await client.storage.from("quote-documents").download(path);
  if (error || !data) throw new Error("attachment_download_failed");
  return data;
}
