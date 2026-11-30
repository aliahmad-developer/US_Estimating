# Resend transactional outbox plan

## Decision

Use the Postgres database as the transactional outbox. Do not add another queue
service. The existing Supabase Cron/`pg_net` capability can invoke a protected
server worker, unless the final hosting platform provides an equally reliable
native scheduler.

`supabase/proposals/20261130_transactional_email_outbox.sql` is a reviewable,
non-executable schema proposal. It must not move into `supabase/migrations/`
until the worker, webhook endpoint, tests, deployment configuration, and
recovery runbook are ready together.

## Existing application assessment

- `src/app/api/inquiries/route.ts` validates and persists the split live tables
  but does not currently send email.
- `src/features/inquiries/server/inquiry-email-templates.ts` contains the four
  approved V3 outputs: contact/quote customer acknowledgements and
  contact/quote internal notifications. Internal quote content intentionally
  now includes submitted links and attached files (Phase 3.4).
- `src/features/inquiries/server/inquiry-email.ts` was an obsolete direct sender.
  Phase 3.2 replaced it with the protected outbox worker; no direct sender
  remains on the inquiry submission path.
- The server-side Supabase client correctly disables session persistence and
  auto-refresh. Its secret key must remain server-only.
- Both local environment files contain the Resend and Supabase variable names,
  but neither declares `INQUIRY_TRUSTED_IP_HEADER`, which the production API
  requires unless the hosting environment injects it separately.

## Persistence model

An `AFTER INSERT` trigger on each inquiry table creates exactly two jobs in the
same database transaction:

1. `internal_notification`
2. `customer_acknowledgement`

The jobs reference the inquiry row and store no duplicated customer address,
message, drawing name, object path, or document link. Unique parent/message
indexes and stable keys such as
`inquiry/quote/<inquiry-id>/customer/v3` make enqueueing idempotent.

Each job tracks claiming, attempts, provider acceptance, confirmed delivery,
terminal outcomes, and manual-review state separately. The reviewed proposal
adds a request fingerprint, first-attempt timestamp, and bounded attempt count. Resend's idempotency
window is only 24 hours, so the database uniqueness constraint remains the
long-lived source of truth.

## Worker and concurrency

Recommended flow:

1. A protected worker calls `claim_inquiry_email_jobs` with a unique worker ID.
   The function uses `FOR UPDATE SKIP LOCKED` and a bounded lease.
2. Expired `claimed` jobs may be reclaimed because no provider call has begun.
3. Immediately before calling Resend, the worker calls
   `begin_inquiry_email_send` with a SHA-256 fingerprint of a canonical outbound
   request (including all sender, recipient, reply-to, subject and content fields).
   The function verifies the claim, increments attempts and rejects changed
   payloads. Permanent local preparation errors use
   `fail_inquiry_email_preparation`; a missing global configuration stops the
   worker before it claims anything.
4. Send each job with Resend's single-email API and the stored idempotency key.
   Do not use the batch API: the two jobs require independent success, retry,
   and recovery behavior.
5. Treat the Resend API response as provider acceptance only. Call
   `complete_inquiry_email_send` with the provider ID. The database records
   acceptance and reconciles buffered webhook events in the same transaction.
   If this RPC fails after an API call, never issue another send just to recover
   a database write.
6. Retry only documented, explicitly rejected transient requests with bounded
   exponential backoff (for example, an explicit rate-limit response).
   Use a maximum of five provider attempts and a conservative 23-hour window
   from the first attempt. Do not automatically retry unknown outcomes,
   validation or idempotency conflicts. The implementation also treats explicit
   401/403 responses as retryable configuration errors and stops that worker
   invocation; investigate and pause dispatch if these recur. Error codes
   passed into the RPC must be short allowlisted operational codes, not messages.
7. A timeout or crash after entering `sending` becomes `ambiguous`. Never
   reclaim it automatically. The claim RPC flags expired sending leases and
   expired retry windows as ambiguous. No manual requeue/reset RPC is provided. The operator-only resolution
   function below can link confirmed provider acceptance or close without
   resending. An explicit separate business decision is needed before any
   replacement message is sent.

The current `notification_status` and `acknowledgement_status` columns remain a
coarse projection: `pending` before provider acceptance or during manual review, `sent` after
provider acceptance, and `failed` for permanent failures, bounces, complaints,
suppression or cancellation. Detailed delivery truth belongs in the outbox job.
A complaint after delivery preserves `delivered_at` even as the current state
and parent summary change.

## Webhook endpoint

Add a Node.js route at `src/app/api/webhooks/resend/route.ts` during
implementation:

1. Read the raw request text before any JSON parsing.
2. Verify `svix-id`, `svix-timestamp`, and `svix-signature` with
   `RESEND_WEBHOOK_SECRET`.
3. Reject an invalid or stale signature without writing anything.
4. Call `record_resend_webhook_event` with only the Svix ID, provider email ID,
   event type/time, and a SHA-256 payload digest. A primary key on the Svix ID
   deduplicates retries. The database locks by provider ID and records the
   event plus status update atomically. If acceptance has not been recorded,
   the event remains buffered; a false RPC result means unmatched, not failure.
   An unknown provider ID must never be guessed from a recipient or subject.
5. Do not persist the raw webhook payload because it may duplicate recipient
   metadata.
6. The reconciler preserves delivery facts despite late `sent` or delayed
   events. Complaint outranks bounce, then suppression, delivery, failure,
   delay and acceptance. `email.failed` is supported. A confirmed delivery can
   supersede a prior failure event; a subsequent complaint or bounce remains a
   stronger negative outcome. These precedence rules are a proposed business
   policy, not a guarantee of provider event ordering.
7. Return a success response for already-recorded valid events.

Signature verification must happen before deduplication or event processing.

## Templates and privacy

Render the existing V3 templates at send time from the authoritative inquiry
row. Use the stored `template_key` to select the exact branch. Do not serialize
HTML/text into the outbox.

- Customer contact acknowledgements contain the reference and process language; quote acknowledgements additionally include submitted links and attachments.
- Internal notifications contain full validated contact/project fields, submitted links and actual attachments. Never include internal object paths or keys.
- Uploaded files remain in private Storage; the worker downloads them using server credentials and attaches the original bytes. Email copies are not removed by storage cleanup.
- Avoid logging rendered content, recipients, provider payloads, or errors that
  echo customer data.

Terminal job metadata should be removed after 90 days. Processed webhook
metadata should be removed after 30 days and unmatched metadata after 90 days.
Ambiguous jobs remain until an operator resolves them. Accepted/delayed jobs
without a terminal webhook also need an operational review policy before
activation. The proposal stores neither email bodies nor raw
webhook payloads.

## Least privilege

RLS is enabled with no client policies. Anonymous and authenticated roles have
no access. The server-only service role can select jobs and webhook metadata but writes
through the granted SECURITY DEFINER RPCs only; internal helpers are not exposed
to API roles. Scheduled cleanup runs as the database owner. API keys and webhook secrets remain only in the hosting secret
store. A scheduler-to-worker shared secret should use a separate value stored
in both the hosting secret store and Supabase Vault.

## Affected files for implementation

Existing files to modify later:

- `src/app/api/inquiries/route.ts` — no direct send; retain transactional insert
  and server-confirmed success behavior.
- `src/features/inquiries/server/inquiry-email-templates.ts` — reuse all four V3
  variants without changing approved artwork/content.
- `src/features/inquiries/server/inquiry-email.ts` — retire the legacy renderer.
- `src/lib/supabase.ts` — optionally add narrowly named server helpers without
  creating browser access to the service key.
- `.env.example` — document worker/webhook variables when dispatch is activated.

New implementation files anticipated:

- `src/features/inquiries/server/inquiry-email-worker.ts`
- `src/features/inquiries/server/inquiry-email-repository.ts`
- `src/app/api/internal/inquiry-email-dispatch/route.ts`
- `src/app/api/webhooks/resend/route.ts`
- focused unit tests for templates, transitions, signature verification,
  idempotency, retry classification, and ambiguous outcomes

## Activation gates

Do not activate dispatch until all are true:

- the outbox migration passes on an isolated Supabase database;
- trigger tests prove two jobs commit or roll back with each inquiry;
- two workers cannot claim the same job;
- Resend domain authentication and a sending-only API key are confirmed;
- webhook signature and duplicate-event tests pass;
- delivered, bounced, complained, suppressed, delayed, timeout, and 409 paths
  are tested;
- the scheduler secret and trusted IP header are configured by the actual host;
- an operator has a documented ambiguous-delivery recovery procedure;
- both quote emails have the correct files/links and no internal storage paths or credentials; the client approves email retention and consent wording.

## Phase 3.1 verification status

The SQL remains a proposal. Do not move it into the executable migration
directory or apply it on production. `supabase/tests/inquiry_email_outbox.sql`
contains owner-run synthetic single-session assertions for atomic enqueueing,
privileges, claim fencing, early events, deduplication, outcome projection,
changed payloads and expired sending leases. Run only on a fresh disposable
Supabase database with the proposal installed. True concurrent execution,
production parity, webhook signature verification, and worker/provider tests
remain outstanding.

Historical note: Phase 3.1 initially omitted structured links and free text. Phase 3.4 supersedes that policy at the client’s request.

## Phase 3.2 — application implementation (not activated)

The worker now lives in `src/features/inquiries/server/inquiry-email.ts` (replacing
its obsolete and unused direct sender). `inquiry-email-delivery.ts` validates
claims, builds the existing V3 variants, hashes exact JSON bytes and sends via
Resend's REST API with an 15-second abortable timeout (Phase 3.4). Each claim has a unique
worker UUID and a 120-second lease. A run claims one job at a time, at most two,
with 5-second database-operation timeouts and a conservative execution budget.
The outbox proposal now returns the attempt count for exponential backoff.
The inquiry API itself is unchanged; triggers in the **unapplied** proposal
would enqueue new jobs transactionally. There is no historical backfill.

The POST worker route `/api/internal/inquiry-email-dispatch` requires a separate
64-hex-character bearer secret and `INQUIRY_EMAIL_DISPATCH_ENABLED=true`.
All sender, reply-to, recipient and signing-secret settings must be present
before any job is claimed. The approved sender domain is currently
`notifications.usestimating.com`; if that verification changes, review the
configuration guard deliberately. The webhook route `/api/webhooks/resend`
verifies the raw UTF-8 body via the Resend SDK, then persists only event ID,
provider ID, event type, timestamp and a digest through the atomic RPC. It
remains independent of the dispatch toggle to allow late events during rollback.

**Updated privacy decision (Phase 3.4):** the client approves actual document attachments in both quote emails and full inquiry details in company notifications. Storage remains private. The worker validates inquiry-scoped object paths, filename/type, file count and aggregate size, downloads bytes under a shared 12-second timeout, verifies size, and hashes the final wire payload including attachments. Never fetch submitted external links; include them as submitted text. A download failure occurs before a provider attempt; the claim expires for later retry. Review persistent failures rather than enabling endless operational retries. Existing attempted jobs retain their fingerprint guard; never reset them to force a new payload. Customer addresses are syntactically validated, not ownership verified; disclose the copy behavior before submission. Email copies may remain after the seven-day Storage purge. Do not send confidential real documents during testing.

Only explicitly rejected 429/401/403 responses receive bounded automatic
retries; 400/404/422 are treated as permanent rejections. Unknown responses,
409 conflicts, 5xx responses and transport timeouts go to manual review rather
than risk duplicates. No job is retried after the database's 23-hour window.
The job UUID is a Resend tag for authorized operator correlation. Do not resend
an ambiguous job with a new key automatically. Check the provider's dashboard
or API for the matching tag, then follow the Phase 3.3 operator recovery procedure below. Do not manually overwrite
job state or provider IDs without preserving the webhook reconciliation rules.

### GoDaddy deployment prerequisites

The locked Supabase SDK requires Node.js 22+. GoDaddy's newer Node.js Hosting
supports Node.js 22, but the actual existing plan and ingress behavior are
unverified. Use a persistent Next.js server (`npm run build`, `npm start`), not
static export. Verify build-time dependency installation (TypeScript/Tailwind),
platform PORT binding, HTTPS, public email artwork URLs, upload size/timeouts,
and the exact single-IP ingress-overwritten header. Do not set a guessed
forwarding header. Configure separate preview/test database credentials; never
run synthetic tests against the live project. A legacy unrelated `codex` npm
package is present in the uploaded manifest and should be reviewed separately.

Keep dispatch disabled and the outbox in `supabase/proposals/` until database
replay, true concurrent claims, SDK signature tests, route tests and full build
pass. Phase 3.2 installs no scheduler. Phase 3.3 adds a separate, disabled-by-default manual preparation script. After approval, use Supabase
Cron/pg_net with the worker URL and secret from Vault to POST periodically to
the protected worker. Do not hardcode production URLs or secrets in a replayable
migration. Confirm the scheduler can reach the *published* endpoint and inspect
HTTP responses without printing authorization headers. Register the Resend
webhook only after the route is deployed; configure its signing secret before
enabling dispatch. Verify test submission, two jobs, both delivery statuses and
retention using synthetic data. Disable the worker and scheduler for rollback;
leave persisted enquiries and delivery records intact.

Run `node --test scripts/test-inquiry-email.cjs` after `npm ci`. The isolated
synthetic tests cover the four variants, privacy projection, configuration,
authorization, deterministic body, provider outcomes and event metadata.
The SDK signature test skips if Resend is not installed; a skipped test is not
a pass. SQL replay and two-session concurrency tests remain release gates.


## Phase 3.3 — provider smoke test, recovery and activation

### 1. Local verification (no real emails)

After installing the locked dependencies using Node.js 22+, run in PowerShell:

```powershell
$env:REQUIRE_RESEND_SDK_TEST = '1'
node --test scripts/test-inquiry-email.cjs
Remove-Item Env:REQUIRE_RESEND_SDK_TEST
npm run typecheck
npm run lint
npm run build
python scripts/architecture_audit.py
node scripts/smoke-inquiry-email.cjs
```

The route tests intercept `fetch` and use a fake database. The SDK tests use
actual installed Resend signature verification, not a mocked verifier.
The strict flag makes an absent SDK fail the test suite. A mocked route pass
is not evidence that PostgreSQL locks or PostgREST calls work.

### 2. Optional real provider test (no database or real recipients)

With a verified sender and a sending-only Resend key in `.env.local`, run:

```powershell
node --env-file=.env.local scripts/smoke-inquiry-email.cjs --send-test-emails
```

The command explicitly sends up to four synthetic V3 emails, overrides both
notification and customer addresses with Resend test addresses, and stops on
any non-accepted outcome. Three sends target `delivered@resend.dev`, one
simulates a bounce at `bounced@resend.dev`. It uses the real template and
provider REST transport but does not access Supabase, require a webhook secret,
or enable the application dispatcher. It may consume provider quota and emit
webhook events if a webhook is already registered; use a test account/key or
verify existing webhook configuration first. Check the provider IDs in the
Resend dashboard. Do not equate HTTP acceptance with delivery or with a passing
application integration test. New runs create new synthetic IDs; do not repeat
blindly after an ambiguous response.

### 3. Isolated database verification

Use a fresh local Supabase instance (CLI and Docker) or a separate explicitly
identified disposable project, never the production project. Apply the baseline
and rate migration only on this isolated target, then execute the current outbox
proposal there. Run `supabase/tests/inquiry_email_outbox.sql` as the database
owner in the disposable database; it uses a rollback transaction and refuses
nonempty inquiry/job tables. No dispatch scheduler is needed. The proposal's
metadata retention cron only deletes old metadata locally; it calls no HTTP
endpoint.

For actual concurrent claims, after the single-session test rolls back, insert
one committed synthetic contact fixture in the empty disposable instance:

```sql
insert into public.contact_inquiries(id,reference,submission_key,full_name,email,message)
values ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa',
'US-C-AAAAAAAA-1111-4111-8111-AAAAAAAAAAAA',
'bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb','Synthetic concurrency test',
'delivered@resend.dev','Synthetic concurrency test only');
```

Open two independent database connections, with dispatch disabled and no other
worker. In session A, execute these statements and leave the transaction open:

```sql
begin;
select id from public.claim_inquiry_email_jobs('cccccccc-1111-4111-8111-cccccccccccc',1,120);
```

While A remains open, run in session B:

```sql
begin;
select id from public.claim_inquiry_email_jobs('dddddddd-1111-4111-8111-dddddddddddd',1,120);
rollback;
```

B must return promptly with a **different** job ID. Roll back A, then delete
only the synthetic fixture in the disposable instance (its two jobs cascade):

```sql
rollback;
delete from public.contact_inquiries
where id='aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa'
  and submission_key='bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb';
```

The SQL Editor may use a different session per request; use two actual persistent
connections, for example two `psql` consoles. Reset the disposable instance if
anything interrupts the test. Test both application submissions on isolated
credentials with the development server and no scheduler. For provider-connected
staging tests, use only test recipients, configure a public HTTPS staging webhook,
set its signing secret, manually enable dispatch in staging and invoke the worker
with the independent bearer secret (never put it in the URL). Confirm each new
inquiry creates two jobs, duplicates create no additional jobs, and provider
acceptance/delivery/bounce states reconcile. Pause staging dispatch afterwards.

### 4. Operator recovery (owner-only, no resend)

Review operational metadata without reading customer records:

```sql
select id, message_kind, state, attempt_count, manual_review_reason,
       provider_email_id, created_at, updated_at
from public.inquiry_email_jobs
where state='ambiguous'
   or (state in ('accepted','delayed') and updated_at < now()-interval '7 days')
order by created_at;
```

The job UUID is attached to the outgoing Resend request as the `inquiry_job` tag.
For an ambiguous job, match that exact tag in authorized provider records and
verify the intended sender/recipient and request time before linking a provider
ID. Never guess an ID from a recipient or a subject. When the correct ID is
confirmed, the database owner may execute (replace the placeholders locally):

```sql
select public.resolve_ambiguous_inquiry_email(
  '<job-uuid>'::uuid,'confirmed_accepted','<verified-resend-email-uuid>');
```

The function preserves the attempt count, key and payload fingerprint and
reconciles already buffered signed webhooks. If the operator explicitly decides
not to send a replacement after checking provider records, close the job:

```sql
select public.resolve_ambiguous_inquiry_email(
  '<job-uuid>'::uuid,'closed_without_resend');
```

Absence from provider search is not proof of non-delivery. Closing records an
operator decision, not a confirmed provider failure. Both actions are owner-only,
reject repeated resolutions and never call Resend. Accepted/delayed jobs missing
terminal events need provider review; replay the actual signed event from Resend
where available. There is deliberately no automatic resend or synthetic webhook
creation. Review unresolved jobs regularly; accepted/delayed jobs remain retained
until terminal reconciliation, so the 90-day purge does not remove them.

### 5. Production activation, only after all gates pass

1. Confirm current live catalog and migration history, take a backup and adopt
   the baseline without executing it on production, following the existing
   database runbook. Do not silently overwrite an applied migration.
2. After isolated execution and tests, promote the exact reviewed outbox SQL
   into a new forward migration with a fresh unused timestamp. Review the
   pending rate change separately. Do not backfill historical inquiries. The
   outbox trigger will enqueue *new* inquiries even with dispatch disabled.
3. Deploy the server application with `INQUIRY_EMAIL_DISPATCH_ENABLED=false`.
   Confirm the actual hosting ingress trusted IP header, public artwork URL,
   sender domain and company mailbox. Verify team access to private inquiries.
4. Register `/api/webhooks/resend` at the approved HTTPS host with `email.sent`,
   `email.delivered`, `email.delivery_delayed`, `email.bounced`, `email.complained`,
   `email.suppressed`, and `email.failed`. Store its signing secret server-side.
5. In Supabase Vault create `inquiry_email_worker_url` (full HTTPS worker endpoint)
   and `inquiry_email_worker_secret` (same independent 64-hex secret as the app).
   Phase 3.5 replaces the polling-only script. Use short-lived HMAC wake-ups
   rather than queueing a permanent bearer in pg_net. Review Vault permissions.
   Run `supabase/operations/prepare_inquiry_email_scheduler.sql` on the approved
   target; it installs a disabled event trigger path and five-minute recovery job.
6. Enable dispatch in the approved environment and perform one explicitly
   authorized synthetic submission using manual worker invocation. Verify both
   jobs and their provider events. Then run the separate activation SQL after
   reviewing pending recipients. Verify a fresh controlled automatic submission.
   Inspect cron status and HTTP delivery metadata without selecting headers,
   bodies, or secret values. HTTP queue success is not proof of email delivery.
7. Rollback: disable both database wake-up mechanisms and dispatch flag; keep the webhook active
   for delayed events. Preserve enquiries and job metadata. No automatic
   resending of ambiguous jobs. Pause any in-flight requests before intervention.

Production activation is not performed by this patch. PostgreSQL replay and
concurrent tests, full project typecheck/lint/build, actual SDK signature tests,
provider delivery and staging integration must be verified in the target
workstation/environment. GoDaddy credentials are not necessary for steps 1–3
of this Phase 3.3 verification sequence.

## Phase 3.4 — controlled local worker test

With only synthetic pending jobs in an isolated test database, set `INQUIRY_EMAIL_DISPATCH_ENABLED=true` and, if no actual webhook signing secret exists, `INQUIRY_EMAIL_ALLOW_UNTRACKED_LOCAL_TEST=true` in development only. Production still requires the signing secret. Restart `npm run dev`; POST to `/api/internal/inquiry-email-dispatch` with the existing worker bearer secret. A run processes at most two jobs; check job states before invoking again. Provider acceptance is not confirmed delivery; check Resend dashboard/inbox. Disable both flags afterward. No SQL changes required for this content revision.


## Phase 3.5 — Event-driven dispatch + conditional recovery

New outbox jobs wake the worker once per INSERT statement (the two jobs from
one inquiry are inserted together). pg_net dispatches after commit. A failed
wake-up does not roll back the inquiry. Every five minutes, the recovery job
checks for due pending/retry work and expired claims/sending leases. No HTTP
request is queued when there is no actionable work. Overlap is safe through the
existing claim fencing and idempotency; under load the two-job worker cap or
55-second time budget can leave more work for recovery. No new service required.

Install in the isolated test project using the full
`supabase/operations/prepare_inquiry_email_scheduler.sql`. This replaces the old
polling-only preparation file, not the installed outbox. Both paths are disabled;
no Vault values needed until activation. Run `supabase/tests/inquiry_email_dispatch.sql`
with no existing due work; it permits existing accepted/terminal test records,
rolls back synthetic rows, and makes no HTTP requests. It does not replace the
original empty-database outbox/concurrency tests. Keep dispatch disabled locally
except for deliberate controlled manual or local automatic tests (see Phase 3.6).

Deployment: deploy the updated `authorizeWorker` implementation first, register
real production webhook, confirm worker URL responds on HTTPS without redirect,
then create exactly one Vault entry `inquiry_email_worker_url` containing the full
`https://<approved-host>/api/internal/inquiry-email-dispatch` and one
`inquiry_email_worker_secret` with the same random 64-hex secret as the server.
Do not display secrets. The short-lived signed Authorization header expires at
300 seconds (30 seconds future skew); queue access may allow replay during that
window, but no recipient or job data is accepted and the existing worker fences
claims. Manual bearer invocations remain supported. Do not put the permanent
bearer into pg_net. Inspect effective Vault privileges. Keep the legacy polling
job disabled if present. Run `supabase/operations/enable_inquiry_email_dispatch.sql`
only after approval; existing pending jobs can send on the first recovery check.

Pause: set `INQUIRY_EMAIL_DISPATCH_ENABLED=false` on the server and run:

```sql
begin;
update inquiry_dispatch.settings set enabled=false where singleton;
select cron.alter_job(jobid, active := false) from cron.job
where jobname='recover-inquiry-emails';
commit;
```

Already in-flight sends cannot be recalled. Do not drop queue records. The
existing send retry policy is unchanged: 1/2/4/8-minute minimum delays for
explicit 429/401/403 rejections, max five provider attempts and 23-hour window;
Retry-After may extend the delay. With a five-minute recovery cadence actual
waits can be longer, and backlog can add more time. Unknown outcomes and expired
sending leases go to manual review. A storage/read failure before send does not
consume a provider attempt; an expired claimed lease may be recovered repeatedly
until the underlying issue is fixed. Do not treat accepted emails as confirmed
delivery or automatically resend bounced mail. Review failures with a read-only
query for `failed_permanent`, `ambiguous`, and stale `claimed`/`retry` jobs.

### Phase 3.6: local automatic wake-up (no tunnel)

With a separate test database and controlled recipients, use `next dev` and set
`INQUIRY_EMAIL_DISPATCH_ENABLED=true`, `INQUIRY_EMAIL_ALLOW_UNTRACKED_LOCAL_TEST=true`
(if no local webhook), and `INQUIRY_EMAIL_LOCAL_AUTO_DISPATCH=true`. Restart. A
confirmed successful inquiry insert or idempotent lookup registers a Next.js
`after()` callback to call the existing worker directly after the response. No
HTTP self-call, public URL, database activation, or new dependencies are needed.
The worker claims up to two eligible jobs from the whole queue, so ensure all
eligible test jobs have controlled recipients. No local retry timer is added;
future due retries or excess backlog need another wake-up or manual recovery.
The hosted production recovery schedule remains the durable retry mechanism.
Set all three flags false after testing. The new wake-up is development-only,
including when the local auto-dispatch flag is accidentally set in production.
