import "server-only";
import { createHmac, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { after, NextResponse } from "next/server";
import { createInquiryReference } from "@/features/inquiries/server/inquiry-reference";
import { readDispatchConfig } from "@/features/inquiries/server/inquiry-email-delivery";
import { dispatchInquiryEmails } from "@/features/inquiries/server/inquiry-email";
import { verifyTurnstile } from "@/features/inquiries/server/verify-turnstile";
import { adminDb } from "@/lib/supabase";
import {
  contactSchema,
  quoteSchema,
  allowedExtensions,
  FILE_LIMIT,
  MAX_FILES,
} from "@/features/inquiries/server/inquiry-validation";

export const runtime = "nodejs";
const BUCKET = "quote-documents";
const MAX_BODY = FILE_LIMIT + 128 * 1024;
const BODY_TIMEOUT_MS = 30_000;
const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const common = [
  "kind",
  "fullName",
  "email",
  "phone",
  "website",
  "consent",
  "submissionKey",
];
const CAPTCHA_FIELD = "turnstileToken";
const nullIfEmpty = (value: string) => value || null;

class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
function reply(
  status: number,
  body: object,
  extra: Record<string, string> = {},
) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...extra },
  });
}
function fail(
  status: number,
  message: string,
  extra: Record<string, string> = {},
  diagnosticId?: string,
) {
  return reply(
    status,
    { ok: false, message, ...(diagnosticId ? { diagnosticId } : {}) },
    extra,
  );
}

// Only log an allowlisted error code; database details may contain submitted PII.
function safeErrorCode(error: unknown) {
  if (!error || typeof error !== "object") return "UNKNOWN";
  const e = error as { code?: unknown; statusCode?: unknown };
  const code = e.code ?? e.statusCode;
  return typeof code === "string" &&
    /^(?:[0-9A-Z]{5}|PGRST[0-9]{3}|[1-5][0-9]{2})$/.test(code)
    ? code
    : "UNKNOWN";
}
function success(reference: string) {
  // Local-only wake-up: the hosted database cannot reach localhost. Production
  // continues to use the signed database wake-up and conditional recovery job.
  // Only schedule after an insert (or idempotent lookup) has confirmed persistence.
  if (
    process.env.NODE_ENV === "development" &&
    process.env.INQUIRY_EMAIL_LOCAL_AUTO_DISPATCH === "true" &&
    process.env.INQUIRY_EMAIL_DISPATCH_ENABLED === "true"
  ) {
    const config = readDispatchConfig(process.env);
    if (!config) console.error("Local inquiry email dispatch not configured");
    else {
      try {
        after(async () => {
          try {
            await dispatchInquiryEmails(config);
          } catch {
            console.error(
              "Local inquiry email dispatch failed; inspect outbox",
            );
          }
        });
      } catch {
        console.error("Local inquiry email dispatch could not be scheduled");
      }
    }
  }
  return reply(200, {
    ok: true,
    reference,
    message: "Thank you. Your enquiry has been received.",
  });
}

function identifier(request: Request) {
  const secret = process.env.INQUIRY_RATE_LIMIT_SECRET;
  const header = process.env.INQUIRY_TRUSTED_IP_HEADER;
  const origins = (process.env.INQUIRY_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const local = process.env.NODE_ENV === "development";
  if (
    !secret ||
    !/^[0-9a-f]{64}$/i.test(secret) ||
    (!local && (!header || !origins.length))
  ) {
    throw new RequestError(503, "Submission service is not configured.");
  }
  if (local)
    origins.push(
      "http://localhost:3000",
      "http://localhost:3100",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:3100",
    );
  const origin = request.headers.get("origin");
  if (!origin || !origins.includes(origin))
    throw new RequestError(403, "Request origin is not permitted.");
  // Only configure a header that the hosting ingress overwrites and protects from spoofing.
  const ip = header
    ? request.headers.get(header)?.trim()
    : local
      ? "127.0.0.1"
      : null;
  if (!ip || !isIP(ip))
    throw new RequestError(
      503,
      "Submission service is temporarily unavailable.",
    );
  return {
    ipKey: createHmac("sha256", secret).update(ip).digest("hex"),
    hostname: new URL(origin).hostname,
  };
}

async function readForm(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data\s*;/i.test(type))
    throw new RequestError(415, "Unsupported request format.");
  const length = request.headers.get("content-length");
  if (length && Number(length) > MAX_BODY)
    throw new RequestError(413, "Upload exceeds the 4 MB combined limit.");
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError(400, "Missing form data.");
  const chunks: Uint8Array[] = [];
  let total = 0;
  let expired = false;
  // Bound the application-level read. The public ingress must also enforce
  // upload limits and timeouts before buffering or forwarding requests.
  const timer = setTimeout(() => {
    expired = true;
    void reader.cancel().catch(() => undefined);
  }, BODY_TIMEOUT_MS);
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (expired)
        throw new RequestError(408, "Upload timed out. Please try again.");
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY) {
        void reader.cancel().catch(() => undefined);
        throw new RequestError(413, "Upload exceeds the 4 MB combined limit.");
      }
      chunks.push(value);
    }
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  try {
    return await new Response(bytes.buffer, {
      headers: { "Content-Type": type },
    }).formData();
  } catch {
    throw new RequestError(400, "Invalid form data.");
  }
}

function textField(form: FormData, name: string) {
  const values = form.getAll(name);
  if (values.length > 1 || values.some((v) => typeof v !== "string"))
    throw new RequestError(400, "Invalid form fields.");
  return (values[0] as string | undefined) ?? "";
}

// Signature checks are basic format screening, not antivirus or archive inspection.
async function inspectFile(file: File) {
  const name = file.name;
  if (!name || name.length > 255 || /[\x00-\x1f\x7f/\\]/.test(name))
    throw new RequestError(400, "Invalid filename.");
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (!name.includes(".") || !allowedExtensions.has(ext))
    throw new RequestError(400, "Unsupported document format.");
  const bytes = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  const ascii = new TextDecoder().decode(bytes);
  const starts = (...prefix: number[]) =>
    prefix.every((b, i) => bytes[i] === b);
  const zip = starts(0x50, 0x4b, 0x03, 0x04);
  const ole = starts(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1);
  const types: Record<string, [boolean, string]> = {
    pdf: [ascii.startsWith("%PDF-"), "application/pdf"],
    dwg: [/^AC10\d{2}/.test(ascii), "application/acad"],
    dxf: [
      /^AutoCAD Binary DXF/.test(ascii) ||
        /^(?:\s*999\s*[^\r\n]*\r?\n)*\s*0\s*\r?\n\s*SECTION\b/i.test(ascii),
      "application/dxf",
    ],
    xls: [ole, "application/vnd.ms-excel"],
    doc: [ole, "application/msword"],
    xlsx: [
      zip,
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ],
    docx: [
      zip,
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    zip: [zip, "application/zip"],
    jpg: [starts(0xff, 0xd8, 0xff), "image/jpeg"],
    jpeg: [starts(0xff, 0xd8, 0xff), "image/jpeg"],
    png: [starts(137, 80, 78, 71, 13, 10, 26, 10), "image/png"],
    webp: [
      starts(82, 73, 70, 70) &&
        bytes[8] === 87 &&
        bytes[9] === 69 &&
        bytes[10] === 66 &&
        bytes[11] === 80,
      "image/webp",
    ],
    tif: [starts(73, 73, 42, 0) || starts(77, 77, 0, 42), "image/tiff"],
    tiff: [starts(73, 73, 42, 0) || starts(77, 77, 0, 42), "image/tiff"],
  };
  const [valid, contentType] = types[ext];
  if (!valid)
    throw new RequestError(
      400,
      "A document does not match its expected file format.",
    );
  return { file, ext, contentType };
}

export async function POST(request: Request) {
  const diagnosticId = randomUUID();
  let stage = "request-security";
  try {
    const { ipKey, hostname } = identifier(request);
    stage = "database-client";
    const db = adminDb();
    stage = "rate-limit";
    const { data: retryAfter, error: limitError } = await db
      .rpc("consume_inquiry_rate_limit_with_retry", { p_identifier: ipKey })
      .abortSignal(AbortSignal.timeout(5000));
    if (
      limitError ||
      typeof retryAfter !== "number" ||
      !Number.isInteger(retryAfter) ||
      retryAfter < 0 ||
      retryAfter > 900
    ) {
      console.error("Inquiry rate-limit failed", {
        diagnosticId,
        stage,
        code: safeErrorCode(limitError),
      });
      return fail(
        503,
        "Submission service is temporarily unavailable.",
        {},
        diagnosticId,
      );
    }
    if (retryAfter > 0)
      return fail(429, "Too many attempts. Please try again later.", {
        "Retry-After": String(retryAfter),
      });
    stage = "form-validation";
    const form = await readForm(request);
    const kind = textField(form, "kind");
    if (kind !== "contact" && kind !== "quote")
      throw new RequestError(400, "Invalid enquiry type.");
    const names =
      kind === "contact"
        ? [...common, "topic", "message"]
        : [...common, "projectName", "scope", "trades", "planLink", "notes"];
    for (const key of form.keys())
      if (
        !names.includes(key) &&
        key !== CAPTCHA_FIELD &&
        !(kind === "quote" && key === "files")
      )
        throw new RequestError(400, "Unexpected form field.");
    if (textField(form, "website") || textField(form, "consent") !== "yes")
      throw new RequestError(
        400,
        "Please verify your form details and consent.",
      );
    const submissionKey = textField(form, "submissionKey");
    if (!UUID.test(submissionKey))
      throw new RequestError(
        400,
        "Invalid submission reference. Refresh the page and try again.",
      );
    const input = Object.fromEntries(
      names.map((name) => [name, textField(form, name)]),
    );
    const parsed =
      kind === "contact"
        ? contactSchema.safeParse(input)
        : quoteSchema.safeParse(input);
    if (!parsed.success)
      throw new RequestError(
        400,
        "Please check the required fields, lengths and document link.",
      );
    const inquiry = parsed.data;
    const table =
      inquiry.kind === "contact" ? "contact_inquiries" : "quote_requests";
    const rawFiles = form.getAll("files");
    if (rawFiles.some((f) => typeof f === "string"))
      throw new RequestError(400, "Invalid document upload.");
    const files = (rawFiles as File[]).filter(
      (f) => f.name !== "" || f.size !== 0,
    );
    if (
      files.length > MAX_FILES ||
      files.some((f) => !f.size) ||
      files.reduce((sum, f) => sum + f.size, 0) > FILE_LIMIT
    )
      throw new RequestError(
        400,
        "Upload up to 10 non-empty files with a combined maximum of 4 MB.",
      );
    if (inquiry.kind === "quote" && !files.length && !inquiry.planLink)
      throw new RequestError(
        400,
        "Provide project documents or an HTTPS link.",
      );
    const checked = await Promise.all(files.map(inspectFile));
    stage = "captcha-verification";
    const verification = await verifyTurnstile(
      textField(form, CAPTCHA_FIELD),
      kind,
      hostname,
    );
    if (verification !== "verified") {
      console.error("Inquiry security verification rejected", {
        diagnosticId,
        reason: verification,
        kind,
      });
      if (verification === "missing_configuration" || verification === "provider_error" || verification === "connectivity_error")
        return fail(503, "Security check is temporarily unavailable. Please try again.", {}, diagnosticId);
      return fail(
        400,
        verification === "expired_or_duplicate"
          ? "Your security check expired. Please verify again."
          : "Please complete the security check to continue.",
        {}, diagnosticId,
      );
    }
    const lookup = () =>
      db
        .from(table)
        .select("id,reference")
        .eq("submission_key", submissionKey)
        .maybeSingle();
    stage = `lookup:${table}`;
    const previous = await lookup();
    if (previous.error) throw previous.error;
    if (previous.data) return success(previous.data.reference);
    // Each upload attempt has its own folder. Concurrent retries cannot overwrite each other.
    const id = randomUUID();
    const storage = db.storage.from(BUCKET);
    const paths: string[] = [];
    const attachments: {
      original_name: string;
      object_path: string;
      content_type: string;
      size_bytes: number;
    }[] = [];
    async function removeAttemptFiles() {
      if (!paths.length) return;
      try {
        const { error } = await storage.remove(paths);
        if (error) console.error("Inquiry upload rollback failed", { id });
      } catch {
        console.error("Inquiry upload rollback failed", { id });
      }
    }
    stage = "storage-upload";
    try {
      for (const { file, ext, contentType } of checked) {
        const path = `${id}/${randomUUID()}.${ext}`;
        paths.push(path); // Track even ambiguous upload failures.
        const { error } = await storage.upload(path, file, {
          contentType,
          upsert: false,
        });
        if (error) throw error;
        attachments.push({
          original_name: file.name,
          object_path: path,
          content_type: contentType,
          size_bytes: file.size,
        });
      }
    } catch (error) {
      await removeAttemptFiles();
      throw error;
    }
    // Public reference is separate from the immutable UUID and storage paths.
    // Existing UNIQUE constraints are authoritative, even during concurrent inserts.
    stage = `insert:${table}`;
    for (let attempt = 0; attempt < 4; attempt++) {
      const reference = createInquiryReference(kind);
      const base = {
        id,
        reference,
        submission_key: submissionKey,
        full_name: inquiry.fullName,
        email: inquiry.email,
        phone: nullIfEmpty(inquiry.phone),
      };
      const { error: insertError } =
        inquiry.kind === "contact"
          ? await db.from("contact_inquiries").insert({
              ...base,
              topic: nullIfEmpty(inquiry.topic),
              message: inquiry.message,
            })
          : await db.from("quote_requests").insert({
              ...base,
              project_name: inquiry.projectName,
              scope: nullIfEmpty(inquiry.scope),
              trades: nullIfEmpty(inquiry.trades),
              document_link: nullIfEmpty(inquiry.planLink),
              notes: nullIfEmpty(inquiry.notes),
              attachments,
            });
      if (!insertError) return success(reference);
      // A failed HTTP response may still represent a committed insert. Resolve
      // submission idempotency before considering a reference collision retry.
      const winner = await lookup();
      if (!winner.error && winner.data) {
        if (winner.data.id !== id) await removeAttemptFiles();
        return success(winner.data.reference);
      }
      // Retry only an explicit UNIQUE violation with a successful empty lookup.
      // Keep the same UUID and uploaded files; rejected inserts create no jobs.
      if (insertError.code === "23505" && !winner.error && attempt < 3)
        continue;
      if (/^(22|23)/.test(insertError.code ?? "")) await removeAttemptFiles();
      else console.error("Inquiry insert outcome unresolved", { id });
      throw insertError;
    }
    throw new Error("Reference generation exhausted");
  } catch (error) {
    if (error instanceof RequestError) return fail(error.status, error.message);
    console.error("Inquiry submission failed", {
      diagnosticId,
      stage,
      code: safeErrorCode(error),
    });
    return fail(
      503,
      "We could not confirm that your enquiry was saved. Please try again.",
      {},
      diagnosticId,
    );
  }
}
