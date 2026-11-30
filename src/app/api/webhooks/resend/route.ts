import "server-only";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { adminDb } from "@/lib/supabase";
import { webhookMetadata } from "@/features/inquiries/server/inquiry-email-delivery";
export const runtime = "nodejs";
const LIMIT = 128 * 1024;
const reply = (status: number, body: object) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
async function rawBody(request: Request) {
  if (!request.body || Number(request.headers.get("content-length")) > LIMIT)
    throw new Error("invalid_body");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0,
    expired = false;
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
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
      Buffer.concat(chunks),
    );
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}
export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET,
    apiKey = process.env.RESEND_API_KEY;
  if (!secret?.startsWith("whsec_") || !apiKey)
    return reply(503, { ok: false });
  const id = request.headers.get("svix-id"),
    timestamp = request.headers.get("svix-timestamp"),
    signature = request.headers.get("svix-signature");
  if (!id || !timestamp || !signature) return reply(400, { ok: false });
  let metadata;
  try {
    const raw = await rawBody(request);
    // Verify the exact body, including timestamp/signature, before parsing or deduplication.
    const verified: unknown = new Resend(apiKey).webhooks.verify({
      payload: raw,
      headers: { id, timestamp, signature },
      webhookSecret: secret,
    });
    metadata = webhookMetadata(verified, id, raw);
  } catch {
    return reply(400, { ok: false });
  }
  if (!metadata) return reply(200, { ok: true });
  try {
    const result = await adminDb()
      .rpc("record_resend_webhook_event", metadata)
      .abortSignal(AbortSignal.timeout(5000));
    if (result.error || typeof result.data !== "boolean")
      throw new Error("event_persist_failed");
    // false means a valid event is stored but not yet matched to a provider ID.
    return reply(200, { ok: true });
  } catch {
    console.error("Resend webhook persistence failed");
    return reply(503, { ok: false });
  }
}
