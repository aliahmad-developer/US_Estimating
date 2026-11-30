import "server-only";
import { randomUUID } from "node:crypto";
import { adminDb } from "@/lib/supabase";
import { prepareEmail, sendPreparedEmail, validateJob, validateAttachments, loadEmailAttachments, type DispatchConfig } from "./inquiry-email-delivery";

// Small bounded runs: each claim has its own fencing ID and a 120-second lease.
// No inquiry insert or provider request is triggered unless the protected route is called.
const dbSignal = () => AbortSignal.timeout(5000);
export async function dispatchInquiryEmails(config: DispatchConfig) {
  const db = adminDb();
  const counts = { claimed: 0, accepted: 0, retry: 0, failed: 0, ambiguous: 0, fenced: 0 };
  const deadline = Date.now() + 55_000;
  for (let i = 0; i < 2 && Date.now() + 48_000 <= deadline; i++) {
    const workerId = randomUUID();
    const claimed = await db.rpc("claim_inquiry_email_jobs", { p_worker_id: workerId, p_limit: 1, p_lease_seconds: 120 }).abortSignal(dbSignal());
    if (claimed.error || !Array.isArray(claimed.data) || claimed.data.length > 1) throw new Error("claim_failed");
    if (!claimed.data.length) break;
    const job: unknown = claimed.data[0];
    if (!validateJob(job)) throw new Error("claim_shape_invalid");
    counts.claimed++;
    const isContact = !!job.contact_inquiry_id;
    const table = isContact ? "contact_inquiries" : "quote_requests";
    const fields = isContact ? (job.message_kind === "customer_acknowledgement" ? "id,reference,email" : "id,reference,email,full_name,phone,topic,message") : "id,reference,email,full_name,phone,project_name,scope,trades,document_link,notes,attachments,documents_deleted_at";
    const result = await db.from(table).select(fields).eq("id", job.contact_inquiry_id ?? job.quote_request_id!).abortSignal(dbSignal()).maybeSingle();
    if (result.error) throw new Error("inquiry_read_failed");
    const row = (result.data ?? {}) as unknown as Record<string, unknown>;
    const failPreparation = async () => {
      const failed = await db.rpc("fail_inquiry_email_preparation", { p_job_id: job.id, p_worker_id: workerId, p_error_code: "invalid_stored_inquiry" }).abortSignal(dbSignal());
      if (failed.error || typeof failed.data !== "boolean") throw new Error("preparation_update_failed");
      if (failed.data) counts.failed++; else counts.fenced++;
    };
    let metadata;
    try { metadata = isContact ? [] : validateAttachments(job.quote_request_id!, row.attachments); }
    catch { await failPreparation(); continue; }
    // Only read from the private bucket and only the exact inquiry's validated paths.
    // A temporary storage failure leaves the claim to expire; no provider call occurred.
    const attachments = await loadEmailAttachments(metadata, async (path, signal) => {
      const { data, error } = await db.storage.from("quote-documents").download(path, {}, { signal, cache: "no-store" });
      if (error || !data) throw new Error("attachment_download_failed");
      return data;
    });
    let priorDigest: string | undefined;
    if (job.attempt_count > 0) {
      const prior = await db.from("inquiry_email_jobs").select("payload_sha256").eq("id", job.id).abortSignal(dbSignal()).maybeSingle();
      if (prior.error || typeof prior.data?.payload_sha256 !== "string") throw new Error("retry_digest_read_failed");
      priorDigest = prior.data.payload_sha256;
    }
    let prepared;
    try { prepared = prepareEmail(job, row, config, attachments, priorDigest); }
    catch { await failPreparation(); continue; }
    const begun = await db.rpc("begin_inquiry_email_send", { p_job_id: job.id, p_worker_id: workerId, p_payload_sha256: prepared.digest }).abortSignal(dbSignal());
    if (begun.error || typeof begun.data !== "boolean") throw new Error("begin_failed");
    if (!begun.data) { counts.fenced++; continue; }
    const outcome = await sendPreparedEmail(config, job, prepared.body);
    const complete = await db.rpc("complete_inquiry_email_send", {
      p_job_id: job.id, p_worker_id: workerId, p_outcome: outcome.outcome,
      p_provider_email_id: outcome.providerId ?? null, p_error_code: outcome.errorCode ?? null,
      p_retry_after_seconds: outcome.retryAfter ?? 60,
    }).abortSignal(dbSignal());
    // If acceptance could not be committed, do NOT resend. Expired sending leases become ambiguous.
    if (complete.error || typeof complete.data !== "boolean") throw new Error("completion_failed");
    if (!complete.data) { counts.fenced++; break; }
    if (outcome.outcome === "failed_permanent") counts.failed++;
    else counts[outcome.outcome]++;
    if (outcome.stop) break;
  }
  return counts;
}
