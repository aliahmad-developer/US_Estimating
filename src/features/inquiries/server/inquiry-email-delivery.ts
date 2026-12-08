import "server-only";
import { validInquiryReference } from "./inquiry-reference";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import {
  renderCustomerAcknowledgement,
  renderInternalNotification,
  type EmailInquiry,
} from "./email-templates/legacy/inquiry-email-templates";

import {
  renderCustomerAcknowledgementV4,
  renderInternalNotificationV4,
} from "./email-templates/legacy/inquiry-email-templates-v4";
import {
  renderCustomerAcknowledgementV5,
  renderInternalNotificationV5,
} from "./email-templates/legacy/inquiry-email-templates-v5";
import {
  renderCustomerAcknowledgementV6,
  renderInternalNotificationV6,
  inlineBrandLogoV6,
} from "./email-templates/legacy/inquiry-email-templates-v6";
import {
  renderCustomerAcknowledgementV7,
  renderInternalNotificationV7,
} from "./email-templates/legacy/inquiry-email-templates-v7";

import {
  renderCustomerAcknowledgementV8,
  renderInternalNotificationV8,
  inlineBrandLogoV8,
} from "./email-templates/legacy/inquiry-email-templates-v8";
import {
  renderCustomerAcknowledgementV9,
  renderInternalNotificationV9,
} from "./email-templates/legacy/inquiry-email-templates-v9";
import {
  renderCustomerAcknowledgementV10,
  renderInternalNotificationV10,
} from "./email-templates/legacy/inquiry-email-templates-v10";
import {
  renderCustomerAcknowledgementV11,
  renderInternalNotificationV11,
} from "./email-templates/current";

export const sha256 = (value: string) =>
  createHash("sha256").update(value, "utf8").digest("hex");
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const mailbox = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
const validMailbox = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 254 && mailbox.test(value);
const sender =
  /^(?:[^<>\r\n]+ <)?[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@notifications\.usestimating\.com>?$/i;
export type DispatchConfig = {
  apiKey: string;
  from: string;
  notifyTo: string;
  replyTo: string;
};
export function readProviderConfig(
  env: NodeJS.ProcessEnv,
): DispatchConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim(),
    from = env.RESEND_FROM?.trim();
  const notifyTo = env.RESEND_NOTIFY_TO?.trim(),
    replyTo = env.RESEND_REPLY_TO_EMAIL?.trim();
  if (
    !apiKey ||
    !/^re_[A-Za-z0-9_-]+$/.test(apiKey) ||
    !from ||
    !sender.test(from) ||
    !validMailbox(notifyTo) ||
    !validMailbox(replyTo)
  )
    return null;
  // Require paired angle brackets for named sender addresses.
  if (from.includes("<") !== from.endsWith(">")) return null;
  return { apiKey, from, notifyTo, replyTo };
}
export function readDispatchConfig(
  env: NodeJS.ProcessEnv,
): DispatchConfig | null {
  if (
    !env.RESEND_WEBHOOK_SECRET?.startsWith("whsec_") &&
    !(
      env.NODE_ENV === "development" &&
      env.INQUIRY_EMAIL_ALLOW_UNTRACKED_LOCAL_TEST === "true"
    )
  )
    return null;
  return readProviderConfig(env);
}
export function authorizeWorker(
  header: string | null,
  secret: string | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
) {
  if (!secret || !/^[0-9a-f]{64}$/i.test(secret) || !header) return false;
  const signed = /^Dispatch v1\.(\d{10})\.([0-9a-f]{64})$/.exec(header);
  if (signed) {
    // pg_net may expose queued headers. The signature expires after five minutes;
    // it carries no permanent credential or customer information. A replay can
    // only wake the same fenced, idempotent queue; it cannot specify recipients.
    const timestamp = Number(signed[1]);
    if (timestamp < nowSeconds - 300 || timestamp > nowSeconds + 30)
      return false;
    const expected = createHmac("sha256", secret)
      .update(`usestimating:inquiry-email-dispatch:v1:${signed[1]}`, "utf8")
      .digest();
    return timingSafeEqual(new Uint8Array(Buffer.from(signed[2], "hex")), new Uint8Array(expected));
  }
  // Preserve existing manual worker invocation; never queue this bearer in pg_net.
  const expected = Buffer.from(`Bearer ${secret}`),
    actual = Buffer.from(header);
  return actual.length === expected.length && timingSafeEqual(new Uint8Array(actual), new Uint8Array(expected));
}
export type EmailJob = {
  id: string;
  contact_inquiry_id: string | null;
  quote_request_id: string | null;
  message_kind: "internal_notification" | "customer_acknowledgement";
  template_key: string;
  idempotency_key: string;
  attempt_count: number;
};
export function validateJob(value: unknown): value is EmailJob {
  if (!value || typeof value !== "object") return false;
  const j = value as EmailJob;
  const contact =
    typeof j.contact_inquiry_id === "string" &&
    uuid.test(j.contact_inquiry_id) &&
    j.quote_request_id === null;
  const quote =
    typeof j.quote_request_id === "string" &&
    uuid.test(j.quote_request_id) &&
    j.contact_inquiry_id === null;
  if (
    (!contact && !quote) ||
    typeof j.id !== "string" ||
    !uuid.test(j.id) ||
    !Number.isInteger(j.attempt_count) ||
    j.attempt_count < 0 ||
    j.attempt_count > 5
  )
    return false;
  if (
    j.message_kind !== "internal_notification" &&
    j.message_kind !== "customer_acknowledgement"
  )
    return false;
  const kind = contact ? "contact" : "quote",
    branch =
      j.message_kind === "internal_notification" ? "internal" : "customer";
  return (
    j.template_key === `${kind}_${branch}_v3` &&
    j.idempotency_key ===
      `inquiry/${kind}/${contact ? j.contact_inquiry_id : j.quote_request_id}/${branch}/v3`
  );
}
const textField = (value: unknown, max: number) =>
  typeof value === "string" && value.length <= max ? value : undefined;
const optionalPhone = (v: unknown) => textField(v, 40);
const oneOf = (v: unknown, options: readonly string[]) =>
  typeof v === "string" && options.includes(v) ? v : undefined;
const fileLimit = 4 * 1024 * 1024;
const fileTypes: Record<string, string> = {
  pdf: "application/pdf",
  dwg: "application/acad",
  dxf: "application/dxf",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  zip: "application/zip",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  tif: "image/tiff",
  tiff: "image/tiff",
};
export type StoredAttachment = {
  original_name: string;
  object_path: string;
  content_type: string;
  size_bytes: number;
};
export type EmailAttachment = {
  filename: string;
  content: string;
  content_type: string;
};
export function validateAttachments(
  parent: string,
  value: unknown,
): StoredAttachment[] {
  if (!Array.isArray(value) || value.length > 10)
    throw new Error("invalid_attachment_metadata");
  let total = 0;
  const paths = new Set<string>();
  return value.map((entry: unknown) => {
    if (!entry || typeof entry !== "object")
      throw new Error("invalid_attachment_metadata");
    const a = entry as StoredAttachment;
    if (
      typeof a.original_name !== "string" ||
      !a.original_name ||
      a.original_name.length > 255 ||
      /[\x00-\x1f\x7f/\\]/.test(a.original_name) ||
      typeof a.object_path !== "string" ||
      !Number.isSafeInteger(a.size_bytes) ||
      a.size_bytes <= 0
    )
      throw new Error("invalid_attachment_metadata");
    const ext = a.original_name.split(".").pop()?.toLowerCase() ?? "";
    const parts = a.object_path.split("/");
    if (
      !a.original_name.includes(".") ||
      !Object.hasOwn(fileTypes, ext) ||
      fileTypes[ext] !== a.content_type ||
      parts.length !== 2 ||
      parts[0] !== parent ||
      !parts[1].endsWith(`.${ext}`) ||
      !uuid.test(parts[1].slice(0, -(ext.length + 1))) ||
      paths.has(a.object_path)
    )
      throw new Error("invalid_attachment_metadata");
    paths.add(a.object_path);
    total += a.size_bytes;
    if (total > fileLimit) throw new Error("attachment_limit_exceeded");
    return a;
  });
}
export async function loadEmailAttachments(
  metadata: StoredAttachment[],
  download: (path: string, signal: AbortSignal) => Promise<Blob>,
): Promise<EmailAttachment[]> {
  const signal = AbortSignal.timeout(12000);
  return Promise.all(
    metadata.map(async (a) => {
      const blob = await download(a.object_path, signal);
      if (blob.size !== a.size_bytes || blob.size > fileLimit)
        throw new Error("attachment_size_mismatch");
      return {
        filename: a.original_name,
        content: Buffer.from(await blob.arrayBuffer()).toString("base64"),
        content_type: a.content_type,
      };
    }),
  );
}
function documentLink(value: unknown): string | undefined {
  if (value == null || value === "") return undefined;
  if (typeof value !== "string" || value.length > 4096 || /[\r\n]/.test(value))
    throw new Error("invalid_document_link");
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    !url.hostname ||
    url.username ||
    url.password
  )
    throw new Error("invalid_document_link");
  return value;
}
export function prepareEmail(
  job: EmailJob,
  row: Record<string, unknown>,
  config: DispatchConfig,
  attachments: EmailAttachment[] = [],
  priorDigest?: string,
) {
  const kind = job.contact_inquiry_id ? "contact" : "quote";
  const parent = job.contact_inquiry_id ?? job.quote_request_id;
  if (
    !validateJob(job) ||
    row.id !== parent ||
    !validMailbox(row.email) ||
    !parent ||
    !validInquiryReference(kind, parent, row.reference)
  )
    throw new Error("invalid_stored_inquiry");
  const internal = job.message_kind === "internal_notification";
  const planLink =
    kind === "quote" ? documentLink(row.document_link) : undefined;
  const metadata =
    kind === "quote" ? validateAttachments(parent!, row.attachments) : [];
  if (
    metadata.length !== attachments.length ||
    metadata.some(
      (a, i) =>
        a.original_name !== attachments[i].filename ||
        a.content_type !== attachments[i].content_type ||
        Buffer.from(attachments[i].content, "base64").length !== a.size_bytes,
    )
  )
    throw new Error("incomplete_attachments");
  if (
    kind === "quote" &&
    ((!metadata.length && !planLink) || row.documents_deleted_at)
  )
    throw new Error("quote_documents_unavailable");
  let current, legacy, branded, embedded, compact, optimized, resized, widened, latest;
  if (!internal) {
    current = renderCustomerAcknowledgementV4(
      kind,
      row.reference,
      attachments.length,
      planLink,
    );
    compact = () =>
      renderCustomerAcknowledgementV7(
        kind,
        row.reference as string,
        attachments.length,
        planLink,
      );
    optimized = () =>
      renderCustomerAcknowledgementV8(
        kind,
        row.reference as string,
        attachments.length,
        planLink,
      );
    resized = () =>
      renderCustomerAcknowledgementV9(
        kind,
        row.reference as string,
        attachments.length,
        planLink,
      );
    widened = () =>
      renderCustomerAcknowledgementV10(
        kind,
        row.reference as string,
        attachments.length,
        planLink,
      );
    latest = () => renderCustomerAcknowledgementV11(
      kind, row.reference as string, attachments.length, planLink, row.created_at,
    );
    embedded = () =>
      renderCustomerAcknowledgementV6(
        kind,
        row.reference as string,
        attachments.length,
        planLink,
      );
    branded = () =>
      renderCustomerAcknowledgementV5(
        kind,
        row.reference as string,
        attachments.length,
        planLink,
      );
    legacy = () =>
      renderCustomerAcknowledgement(
        kind,
        row.reference as string,
        attachments.length,
        planLink,
      );
  } else {
    const base = {
      fullName: textField(row.full_name, 120) ?? "Not supplied",
      email: row.email,
      phone: optionalPhone(row.phone),
    };
    const inquiry: EmailInquiry =
      kind === "contact"
        ? {
            ...base,
            kind,
            topic: oneOf(row.topic, [
              "General question",
              "Existing enquiry",
              "Partnership or business",
              "Other",
            ]),
            message: textField(row.message, 3000) ?? "Not supplied",
          }
        : {
            ...base,
            kind,
            projectName: textField(row.project_name, 160) ?? "Not supplied",
            scope: oneOf(row.scope, [
              "Entire project / General contractor",
              "Selected trades",
            ]),
            trades: textField(row.trades, 400),
            planLink,
            notes: textField(row.notes, 3000),
          };
    current = renderInternalNotificationV4(
      inquiry,
      row.reference,
      attachments.length,
    );
    compact = () =>
      renderInternalNotificationV7(
        inquiry,
        row.reference as string,
        attachments.length,
      );
    optimized = () =>
      renderInternalNotificationV8(
        inquiry,
        row.reference as string,
        attachments.length,
      );
    resized = () =>
      renderInternalNotificationV9(
        inquiry,
        row.reference as string,
        attachments.length,
      );
    widened = () =>
      renderInternalNotificationV10(
        inquiry,
        row.reference as string,
        attachments.length,
      );
    latest = () => renderInternalNotificationV11(
      inquiry, row.reference as string, attachments.length, row.created_at,
    );
    embedded = () =>
      renderInternalNotificationV6(
        inquiry,
        row.reference as string,
        attachments.length,
      );
    branded = () =>
      renderInternalNotificationV5(
        inquiry,
        row.reference as string,
        attachments.length,
      );
    legacy = () =>
      renderInternalNotification(
        inquiry,
        row.reference as string,
        attachments.length,
      );
  }
  // Hash the exact wire body, including attachment bytes and recipient. Never persist the body.
  const serialize = (
    template: typeof current,
    inlineLogo?: typeof inlineBrandLogoV6 | typeof inlineBrandLogoV8,
  ) => {
    const outgoingAttachments = inlineLogo
      ? [...attachments, inlineLogo]
      : attachments;
    const body = JSON.stringify({
      from: config.from,
      to: [internal ? config.notifyTo : row.email],
      reply_to: internal ? row.email : config.replyTo,
      ...template,
      ...(outgoingAttachments.length
        ? { attachments: outgoingAttachments }
        : {}),
      tags: [{ name: "inquiry_job", value: job.id }],
    });
    return { body, digest: sha256(body) };
  };
  // New sends use the branded renderer; retries reproduce their original payload.
  const preferred = serialize(latest(), inlineBrandLogoV8);
  if (job.attempt_count > 0) {
    if (!priorDigest || !/^[0-9a-f]{64}$/.test(priorDigest))
      throw new Error("missing_retry_digest");
    if (preferred.digest === priorDigest) return preferred;
    const previousWidened = serialize(widened(), inlineBrandLogoV8);
    if (previousWidened.digest === priorDigest) return previousWidened;
    const previousResized = serialize(resized(), inlineBrandLogoV8);
    if (previousResized.digest === priorDigest) return previousResized;
    const previousOptimized = serialize(optimized(), inlineBrandLogoV8);
    if (previousOptimized.digest === priorDigest) return previousOptimized;
    const previousCompact = serialize(compact(), inlineBrandLogoV6);
    if (previousCompact.digest === priorDigest) return previousCompact;
    const previousInline = serialize(embedded(), inlineBrandLogoV6);
    if (previousInline.digest === priorDigest) return previousInline;
    const hostedBrand = serialize(branded());
    if (hostedBrand.digest === priorDigest) return hostedBrand;
    const alternate = serialize(current);
    if (alternate.digest === priorDigest) return alternate;
    const previous = serialize(legacy());
    if (previous.digest === priorDigest) return previous;
    // Existing database retry guard fences any unmatched digest.
  }
  return preferred;
}
export type SendOutcome = {
  outcome: "accepted" | "retry" | "failed_permanent" | "ambiguous";
  providerId?: string;
  errorCode?: string;
  retryAfter?: number;
  stop?: boolean;
};
const retryDelay = (attempts: number) =>
  Math.min(3600, 60 * 2 ** Math.min(attempts, 5));
export async function sendPreparedEmail(
  config: DispatchConfig,
  job: EmailJob,
  body: string,
  transport: typeof fetch = fetch,
): Promise<SendOutcome> {
  try {
    // Use the documented REST endpoint for a real, abortable provider timeout.
    const response = await transport("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": job.idempotency_key,
      },
      body,
      signal: AbortSignal.timeout(15000),
      redirect: "error",
      cache: "no-store",
    });
    if (response.ok) {
      const data: unknown = await response.json();
      const id = (data as { id?: unknown } | null)?.id;
      if (typeof id === "string" && uuid.test(id))
        return { outcome: "accepted", providerId: id };
      return { outcome: "ambiguous", errorCode: "invalid_acceptance_response" };
    }
    // Only explicit rejection is retried. Never resend an ambiguous 5xx, timeout or conflict.
    if (
      response.status === 429 ||
      response.status === 401 ||
      response.status === 403
    ) {
      const retryHeader = response.headers.get("retry-after");
      const seconds =
        retryHeader && /^\d+$/.test(retryHeader)
          ? Number(retryHeader)
          : retryHeader
            ? Math.max(0, (Date.parse(retryHeader) - Date.now()) / 1000)
            : 0;
      // The SQL RPC caps retries at one hour; do not retry sooner than the provider requests.
      if (Number.isFinite(seconds) && seconds > 3600)
        return {
          outcome: "failed_permanent",
          errorCode: "retry_after_exceeds_policy",
          stop: true,
        };
      return {
        outcome: "retry",
        errorCode: `provider_${response.status}`,
        retryAfter: Math.max(
          retryDelay(job.attempt_count),
          Number.isFinite(seconds) ? Math.ceil(seconds) : 0,
        ),
        stop: true,
      };
    }
    if ([400, 404, 422].includes(response.status))
      return {
        outcome: "failed_permanent",
        errorCode: `provider_${response.status}`,
      };
    return {
      outcome: "ambiguous",
      errorCode: `provider_${response.status}`,
      stop: true,
    };
  } catch {
    return {
      outcome: "ambiguous",
      errorCode: "provider_transport_unknown",
      stop: true,
    };
  }
}

export const supportedEvents = new Set([
  "email.sent",
  "email.delivered",
  "email.delivery_delayed",
  "email.bounced",
  "email.complained",
  "email.suppressed",
  "email.failed",
]);
export function webhookMetadata(value: unknown, signedId: string, raw: string) {
  if (!value || typeof value !== "object") throw new Error("invalid_event");
  const e = value as {
    type?: unknown;
    created_at?: unknown;
    data?: { email_id?: unknown };
  };
  if (typeof e.type !== "string") throw new Error("invalid_event");
  if (!supportedEvents.has(e.type)) return null;
  if (
    !/^[A-Za-z0-9_-]{1,255}$/.test(signedId) ||
    typeof e.data?.email_id !== "string" ||
    !uuid.test(e.data.email_id) ||
    typeof e.created_at !== "string" ||
    !Number.isFinite(Date.parse(e.created_at))
  )
    throw new Error("invalid_event");
  return {
    p_svix_id: signedId,
    p_provider_email_id: e.data.email_id,
    p_event_type: e.type,
    p_event_created_at: new Date(e.created_at).toISOString(),
    p_payload_sha256: sha256(raw),
  };
}
