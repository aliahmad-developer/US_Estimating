import { Webhook } from "npm:svix@1.76.1";
import { createClient } from "npm:@supabase/supabase-js@2.50.0";

const LIMIT = 128 * 1024;
const EVENTS = new Set([
  "email.sent", "email.delivered", "email.delivery_delayed",
  "email.bounced", "email.complained", "email.suppressed", "email.failed",
]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reply = (status: number) => Response.json({ ok: status === 200 }, {
  status, headers: { "Cache-Control": "no-store" },
});

async function rawBody(request: Request): Promise<string> {
  if (!request.body || Number(request.headers.get("content-length")) > LIMIT) {
    throw new Error("invalid_body");
  }
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0, expired = false;
  const timer = setTimeout(() => {
    expired = true;
    void reader.cancel().catch(() => undefined);
  }, 5000);
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (expired) throw new Error("body_timeout");
      if (done) break;
      total += value.byteLength;
      if (total > LIMIT) {
        void reader.cancel().catch(() => undefined);
        throw new Error("body_too_large");
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}

async function metadata(value: unknown, id: string, raw: string) {
  if (!value || typeof value !== "object") throw new Error("invalid_event");
  const e = value as { type?: unknown; created_at?: unknown; data?: { email_id?: unknown } };
  if (typeof e.type !== "string") throw new Error("invalid_event");
  if (!EVENTS.has(e.type)) return null;
  if (!/^[A-Za-z0-9_-]{1,255}$/.test(id) ||
      typeof e.data?.email_id !== "string" || !UUID.test(e.data.email_id) ||
      typeof e.created_at !== "string" || !Number.isFinite(Date.parse(e.created_at))) {
    throw new Error("invalid_event");
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return {
    p_svix_id: id,
    p_provider_email_id: e.data.email_id,
    p_event_type: e.type,
    p_event_created_at: new Date(e.created_at).toISOString(),
    p_payload_sha256: Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join(""),
  };
}

function adminDb() {
  const url = Deno.env.get("SUPABASE_URL");
  const keys = Deno.env.get("SUPABASE_SECRET_KEYS");
  const key = (keys ? JSON.parse(keys).default : undefined) || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || typeof key !== "string" || !key) throw new Error("missing_db_config");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } });
  }
  const secret = Deno.env.get("RESEND_WEBHOOK_SECRET");
  if (!secret?.startsWith("whsec_")) return reply(503);
  const id = request.headers.get("svix-id");
  const timestamp = request.headers.get("svix-timestamp");
  const signature = request.headers.get("svix-signature");
  if (!id || !timestamp || !signature) return reply(400);
  let event;
  try {
    const raw = await rawBody(request);
    const verified = new Webhook(secret).verify(raw, {
      "svix-id": id, "svix-timestamp": timestamp, "svix-signature": signature,
    });
    event = await metadata(verified, id, raw);
  } catch {
    return reply(400);
  }
  if (!event) return reply(200);
  try {
    const { data, error } = await adminDb()
      .rpc("record_resend_webhook_event", event)
      .abortSignal(AbortSignal.timeout(5000));
    if (error || typeof data !== "boolean") throw new Error("event_persist_failed");
    // false = event is persisted, but the worker has not yet linked a job.
    return reply(200);
  } catch {
    console.error("Resend webhook persistence failed");
    return reply(503);
  }
});
