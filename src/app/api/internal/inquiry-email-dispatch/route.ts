import "server-only";
import { NextResponse } from "next/server";
import {
  authorizeWorker,
  readDispatchConfig,
} from "@/features/inquiries/server/inquiry-email-delivery";
import { dispatchInquiryEmails } from "@/features/inquiries/server/inquiry-email";
export const runtime = "nodejs";
export const maxDuration = 60;
const reply = (status: number, body: object) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function POST(request: Request) {
  if (
    !authorizeWorker(
      request.headers.get("authorization"),
      process.env.INQUIRY_EMAIL_WORKER_SECRET,
    )
  )
    return reply(401, { ok: false });
  if (process.env.INQUIRY_EMAIL_DISPATCH_ENABLED !== "true")
    return reply(503, { ok: false, code: "dispatch_disabled" });
  const config = readDispatchConfig(process.env);
  if (!config)
    return reply(503, { ok: false, code: "dispatch_not_configured" });
  try {
    return reply(200, { ok: true, ...(await dispatchInquiryEmails(config)) });
  } catch {
    console.error("Inquiry email dispatch failed");
    return reply(503, { ok: false, code: "dispatch_failed" });
  }
}
