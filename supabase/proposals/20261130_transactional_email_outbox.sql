-- NON-EXECUTABLE DESIGN PROPOSAL.
-- Move a reviewed version into supabase/migrations/ only when the dispatcher,
-- webhook endpoint, tests, and deployment runbook are ready together.

begin;

create table public.inquiry_email_jobs (
  id uuid primary key default gen_random_uuid(),
  contact_inquiry_id uuid references public.contact_inquiries(id) on delete cascade,
  quote_request_id uuid references public.quote_requests(id) on delete cascade,
  message_kind text not null,
  template_key text not null,
  idempotency_key text not null,
  state text not null default 'pending',
  attempt_count integer not null default 0,
  first_attempt_at timestamptz,
  payload_sha256 text,
  next_attempt_at timestamptz not null default now(),
  locked_by uuid,
  locked_at timestamptz,
  locked_until timestamptz,
  provider_email_id text,
  provider_accepted_at timestamptz,
  delivered_at timestamptz,
  terminal_at timestamptz,
  last_error_code text,
  last_error_at timestamptz,
  manual_review_reason text,
  reviewed_at timestamptz,
  review_resolution text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint inquiry_email_jobs_one_parent_check check (
    (contact_inquiry_id is not null)::integer
      + (quote_request_id is not null)::integer = 1
  ),
  constraint inquiry_email_jobs_message_kind_check check (
    message_kind in ('internal_notification', 'customer_acknowledgement')
  ),
  constraint inquiry_email_jobs_template_key_check check (
    template_key = (case when contact_inquiry_id is not null then 'contact' else 'quote' end)
      || (case when message_kind = 'internal_notification' then '_internal_v3' else '_customer_v3' end)
  ),
  constraint inquiry_email_jobs_idempotency_key_check check (
    char_length(idempotency_key) between 1 and 256
  ),
  constraint inquiry_email_jobs_state_check check (
    state in (
      'pending',
      'claimed',
      'sending',
      'retry',
      'accepted',
      'delayed',
      'delivered',
      'bounced',
      'complained',
      'suppressed',
      'failed_permanent',
      'ambiguous',
      'cancelled'
    )
  ),
  constraint inquiry_email_jobs_attempt_count_check check (attempt_count between 0 and 5),
  constraint inquiry_email_jobs_payload_check check (
    (attempt_count = 0 and first_attempt_at is null and payload_sha256 is null)
    or (attempt_count > 0 and first_attempt_at is not null
        and payload_sha256 is not null and payload_sha256 ~ '^[0-9a-f]{64}$')
  ),
  constraint inquiry_email_jobs_lock_check check (
    (locked_by is null and locked_at is null and locked_until is null)
      or (locked_by is not null and locked_at is not null and locked_until is not null)
  ),
  constraint inquiry_email_jobs_active_lock_check check (
    (state in ('claimed', 'sending')) = (locked_by is not null)
  ),
  constraint inquiry_email_jobs_provider_check check (
    (provider_email_id is null) = (provider_accepted_at is null)
  ),
  constraint inquiry_email_jobs_review_check check (
    (reviewed_at is null and review_resolution is null)
    or (reviewed_at is not null and review_resolution is not null
        and review_resolution in ('confirmed_accepted', 'closed_without_resend'))
  ),
  constraint inquiry_email_jobs_delivery_check check (
    delivered_at is null or provider_accepted_at is not null
  )
);

create unique index inquiry_email_jobs_idempotency_key_uidx
  on public.inquiry_email_jobs (idempotency_key);
create unique index inquiry_email_jobs_contact_kind_uidx
  on public.inquiry_email_jobs (contact_inquiry_id, message_kind)
  where contact_inquiry_id is not null;
create unique index inquiry_email_jobs_quote_kind_uidx
  on public.inquiry_email_jobs (quote_request_id, message_kind)
  where quote_request_id is not null;
create unique index inquiry_email_jobs_provider_email_uidx
  on public.inquiry_email_jobs (provider_email_id)
  where provider_email_id is not null;
create index inquiry_email_jobs_claim_idx
  on public.inquiry_email_jobs (next_attempt_at, created_at)
  where state in ('pending', 'retry', 'claimed');
create index inquiry_email_jobs_manual_review_idx
  on public.inquiry_email_jobs (created_at)
  where state = 'ambiguous';

alter table public.inquiry_email_jobs enable row level security;
revoke all privileges on table public.inquiry_email_jobs from public, anon, authenticated, service_role;
grant select on table public.inquiry_email_jobs to service_role;

create table public.resend_webhook_events (
  svix_id text primary key,
  provider_email_id text not null,
  event_type text not null,
  event_created_at timestamptz,
  payload_sha256 text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  processing_error_code text,
  constraint resend_webhook_events_svix_id_check
    check (char_length(svix_id) between 1 and 255),
  constraint resend_webhook_events_provider_id_check
    check (char_length(provider_email_id) between 1 and 255),
  constraint resend_webhook_events_payload_sha256_check
    check (payload_sha256 ~ '^[0-9a-f]{64}$'::text),
  constraint resend_webhook_events_type_check check (
    event_type in (
      'email.sent',
      'email.delivered',
      'email.delivery_delayed',
      'email.bounced',
      'email.complained',
      'email.suppressed',
      'email.failed'
    )
  )
);

create index resend_webhook_events_provider_email_idx
  on public.resend_webhook_events (provider_email_id, received_at desc);
create index resend_webhook_events_unprocessed_idx
  on public.resend_webhook_events (received_at)
  where processed_at is null;

alter table public.resend_webhook_events enable row level security;
revoke all privileges on table public.resend_webhook_events from public, anon, authenticated, service_role;
grant select on table public.resend_webhook_events to service_role;

-- The trigger is part of the inquiry insert transaction. A committed inquiry
-- therefore always has exactly two durable email jobs, while a rolled-back
-- inquiry has none. The outbox stores no customer address, message, document
-- path, drawing name, or confidential link.
create or replace function public.enqueue_inquiry_email_jobs()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_kind text;
  v_internal_template text;
  v_customer_template text;
begin
  if tg_table_schema <> 'public' then
    raise exception 'Unexpected inquiry schema';
  end if;

  if tg_table_name = 'contact_inquiries' then
    v_kind := 'contact';
    v_internal_template := 'contact_internal_v3';
    v_customer_template := 'contact_customer_v3';

    insert into public.inquiry_email_jobs (
      contact_inquiry_id,
      message_kind,
      template_key,
      idempotency_key
    )
    values
      (new.id, 'internal_notification', v_internal_template,
       format('inquiry/%s/%s/internal/v3', v_kind, new.id)),
      (new.id, 'customer_acknowledgement', v_customer_template,
       format('inquiry/%s/%s/customer/v3', v_kind, new.id));
  elsif tg_table_name = 'quote_requests' then
    v_kind := 'quote';
    v_internal_template := 'quote_internal_v3';
    v_customer_template := 'quote_customer_v3';

    insert into public.inquiry_email_jobs (
      quote_request_id,
      message_kind,
      template_key,
      idempotency_key
    )
    values
      (new.id, 'internal_notification', v_internal_template,
       format('inquiry/%s/%s/internal/v3', v_kind, new.id)),
      (new.id, 'customer_acknowledgement', v_customer_template,
       format('inquiry/%s/%s/customer/v3', v_kind, new.id));
  else
    raise exception 'Unexpected inquiry table';
  end if;

  return new;
end;
$function$;

revoke all on function public.enqueue_inquiry_email_jobs() from public, anon, authenticated, service_role;

create trigger contact_inquiries_enqueue_email_jobs
after insert on public.contact_inquiries
for each row execute function public.enqueue_inquiry_email_jobs();

create trigger quote_requests_enqueue_email_jobs
after insert on public.quote_requests
for each row execute function public.enqueue_inquiry_email_jobs();

-- Claiming never reclaims a job in `sending`: a crash after the provider call
-- has an ambiguous outcome and must be reconciled rather than blindly retried.
-- An expired `claimed` lease is safe to reclaim because the worker must move it
-- to `sending` in a separate transaction immediately before calling Resend.
create or replace function public.claim_inquiry_email_jobs(
  p_worker_id uuid,
  p_limit integer default 10,
  p_lease_seconds integer default 120
)
returns table (
  id uuid,
  contact_inquiry_id uuid,
  quote_request_id uuid,
  message_kind text,
  template_key text,
  idempotency_key text,
  attempt_count integer
)
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if p_worker_id is null then raise exception 'Worker ID required'; end if;
  -- A sending job may have reached Resend. Do not reclaim it.
  with expired as (
    select job.id from public.inquiry_email_jobs as job
    where job.state = 'sending' and job.locked_until < now()
    order by job.locked_until for update skip locked limit 100
  )
  update public.inquiry_email_jobs as job
  set state = 'ambiguous', manual_review_reason = 'sending_lease_expired',
      locked_by = null, locked_at = null, locked_until = null, updated_at = now()
  from expired where job.id = expired.id;

  -- An explicit retry must stay inside the provider idempotency window.
  with expired as (
    select job.id from public.inquiry_email_jobs as job
    where (job.state = 'retry' or (job.state = 'claimed' and job.locked_until < now()))
      and job.first_attempt_at <= now() - interval '23 hours'
    order by job.first_attempt_at for update skip locked limit 100
  )
  update public.inquiry_email_jobs as job
  set state = 'ambiguous', manual_review_reason = 'retry_window_expired',
      locked_by = null, locked_at = null, locked_until = null, updated_at = now()
  from expired where job.id = expired.id;

  return query with candidates as (
    select job.id
    from public.inquiry_email_jobs as job
    where (
      (job.state in ('pending', 'retry') and job.next_attempt_at <= now())
      or (job.state = 'claimed' and job.locked_until < now())
    ) and (job.first_attempt_at is null or job.first_attempt_at > now() - interval '23 hours')
    order by job.next_attempt_at, job.created_at
    for update skip locked
    limit least(greatest(p_limit, 1), 50)
  ), claimed as (
    update public.inquiry_email_jobs as job
    set state = 'claimed',
        locked_by = p_worker_id,
        locked_at = now(),
        locked_until = now() + make_interval(secs => least(greatest(p_lease_seconds, 30), 600)),
        updated_at = now()
    from candidates
    where job.id = candidates.id
    returning job.*
  )
  select
    claimed.id,
    claimed.contact_inquiry_id,
    claimed.quote_request_id,
    claimed.message_kind,
    claimed.template_key,
    claimed.idempotency_key,
    claimed.attempt_count
  from claimed;
end;
$function$;

revoke all on function public.claim_inquiry_email_jobs(uuid, integer, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.claim_inquiry_email_jobs(uuid, integer, integer)
  to service_role;

-- The worker supplies a fingerprint of its canonical outbound request, not the
-- payload itself. Changes to templates, recipients or inquiry data cannot silently
-- reuse a previous idempotency key with different content.
create or replace function public.begin_inquiry_email_send(
  p_job_id uuid, p_worker_id uuid, p_payload_sha256 text
)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_job public.inquiry_email_jobs%rowtype;
begin
  if p_payload_sha256 is null or p_payload_sha256 !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid payload digest';
  end if;
  select * into v_job from public.inquiry_email_jobs
  where id = p_job_id and state = 'claimed' and locked_by = p_worker_id
    and locked_until >= now() for update;
  if not found then return false; end if;
  if v_job.attempt_count >= 5
    or v_job.first_attempt_at <= now() - interval '23 hours'
    or (v_job.payload_sha256 is not null and v_job.payload_sha256 <> p_payload_sha256)
  then
    update public.inquiry_email_jobs set state = 'ambiguous',
      manual_review_reason = 'retry_guard', locked_by = null, locked_at = null,
      locked_until = null, updated_at = now() where id = p_job_id;
    return false;
  end if;
  update public.inquiry_email_jobs set state = 'sending',
    attempt_count = attempt_count + 1, first_attempt_at = coalesce(first_attempt_at, now()),
    payload_sha256 = p_payload_sha256, updated_at = now() where id = p_job_id;
  return true;
end;
$function$;
revoke all on function public.begin_inquiry_email_send(uuid, uuid, text)
  from public, anon, authenticated, service_role;
grant execute on function public.begin_inquiry_email_send(uuid, uuid, text) to service_role;

-- Internal helpers. Keep their execution inaccessible to API roles; only the
-- explicitly granted SECURITY DEFINER RPCs below call them.
create function public.sync_inquiry_email_summary(p_job_id uuid)
returns void language plpgsql security invoker set search_path to ''
as $function$
declare
  j public.inquiry_email_jobs%rowtype;
  v_status text;
begin
  select * into strict j from public.inquiry_email_jobs where id = p_job_id;
  v_status := case
    when j.state in ('bounced','complained','suppressed','failed_permanent','cancelled') then 'failed'
    when j.provider_accepted_at is not null then 'sent'
    else 'pending' end;
  if j.contact_inquiry_id is not null then
    update public.contact_inquiries set
      notification_status = case when j.message_kind = 'internal_notification' then v_status else notification_status end,
      acknowledgement_status = case when j.message_kind = 'customer_acknowledgement' then v_status else acknowledgement_status end
    where id = j.contact_inquiry_id;
  else
    update public.quote_requests set
      notification_status = case when j.message_kind = 'internal_notification' then v_status else notification_status end,
      acknowledgement_status = case when j.message_kind = 'customer_acknowledgement' then v_status else acknowledgement_status end
    where id = j.quote_request_id;
  end if;
end;
$function$;
revoke all on function public.sync_inquiry_email_summary(uuid) from public, anon, authenticated, service_role;

-- Both acceptance and webhook ingestion acquire the same provider-ID advisory
-- transaction lock before touching the job. This closes the early-event race.
-- Caller must hold that lock. A late sent/delayed event cannot erase delivery;
-- a complaint or bounce is a stronger negative outcome, even after delivery.
create function public.reconcile_inquiry_email_events(p_provider_email_id text)
returns boolean language plpgsql security invoker set search_path to ''
as $function$
declare
  j public.inquiry_email_jobs%rowtype;
  e record;
  v_state text;
begin
  select * into j from public.inquiry_email_jobs
    where provider_email_id = p_provider_email_id for update;
  if not found then return false; end if;
  select
    coalesce(bool_or(event_type = 'email.complained'), false) as complained,
    coalesce(bool_or(event_type = 'email.bounced'), false) as bounced,
    coalesce(bool_or(event_type = 'email.suppressed'), false) as suppressed,
    coalesce(bool_or(event_type = 'email.failed'), false) as failed,
    min(coalesce(event_created_at, received_at)) filter (where event_type = 'email.delivered') as delivered,
    coalesce(bool_or(event_type = 'email.delivery_delayed'), false) as delayed
  into e from public.resend_webhook_events
  where provider_email_id = p_provider_email_id;
  v_state := case
    when j.state = 'complained' or e.complained then 'complained'
    when j.state = 'bounced' or e.bounced then 'bounced'
    when j.state = 'suppressed' or e.suppressed then 'suppressed'
    when j.state = 'delivered' or e.delivered is not null then 'delivered'
    when j.state = 'failed_permanent' or e.failed then 'failed_permanent'
    when j.state = 'delayed' or e.delayed then 'delayed'
    else 'accepted' end;
  update public.inquiry_email_jobs set state = v_state,
    delivered_at = least(j.delivered_at, e.delivered),
    terminal_at = case when v_state in ('complained','bounced','suppressed','delivered','failed_permanent')
      then coalesce(j.terminal_at, now()) else null end,
    updated_at = now() where id = j.id;
  update public.resend_webhook_events set processed_at = now(), processing_error_code = null
    where provider_email_id = p_provider_email_id and processed_at is null;
  perform public.sync_inquiry_email_summary(j.id);
  return true;
end;
$function$;
revoke all on function public.reconcile_inquiry_email_events(text) from public, anon, authenticated, service_role;

-- A permanent local preparation failure (invalid stored data, for example)
-- can be recorded without pretending a provider request was attempted.
-- Global configuration failures should stop dispatch before any jobs are claimed.
create function public.fail_inquiry_email_preparation(
  p_job_id uuid, p_worker_id uuid, p_error_code text
)
returns boolean language plpgsql security definer set search_path to ''
as $function$
begin
  if p_error_code is null or p_error_code !~ '^[a-z0-9_]{1,80}$' then
    raise exception 'Invalid operational error code';
  end if;
  update public.inquiry_email_jobs set state = 'failed_permanent',
    terminal_at = now(), last_error_code = p_error_code, last_error_at = now(),
    locked_by = null, locked_at = null, locked_until = null, updated_at = now()
    where id = p_job_id and state = 'claimed' and locked_by = p_worker_id
      and locked_until >= now();
  if not found then return false; end if;
  perform public.sync_inquiry_email_summary(p_job_id);
  return true;
end;
$function$;
revoke all on function public.fail_inquiry_email_preparation(uuid, uuid, text)
  from public, anon, authenticated, service_role;
grant execute on function public.fail_inquiry_email_preparation(uuid, uuid, text) to service_role;

-- Worker completion: accepted is not delivered. Only explicitly rejected,
-- retryable attempts may use 'retry'; unknown outcomes must use 'ambiguous'.
-- The worker must use bounded network timeouts and a unique worker ID per run.
create function public.complete_inquiry_email_send(
  p_job_id uuid, p_worker_id uuid, p_outcome text,
  p_provider_email_id text default null, p_error_code text default null,
  p_retry_after_seconds integer default 60
)
returns boolean language plpgsql security definer set search_path to ''
as $function$
declare
  j public.inquiry_email_jobs%rowtype;
  v_state text;
  v_next timestamptz;
begin
  if p_outcome is null or p_outcome not in ('accepted','retry','failed_permanent','ambiguous') then
    raise exception 'Invalid send outcome';
  end if;
  if p_error_code is not null and p_error_code !~ '^[a-z0-9_]{1,80}$' then
    raise exception 'Invalid operational error code';
  end if;
  if p_outcome = 'accepted' then
    if p_provider_email_id is null or char_length(p_provider_email_id) not between 1 and 255 then
      raise exception 'Provider ID required';
    end if;
    perform pg_advisory_xact_lock(hashtextextended(p_provider_email_id, 0));
  elsif p_provider_email_id is not null then raise exception 'Unexpected provider ID';
  end if;
  select * into j from public.inquiry_email_jobs where id = p_job_id
    and state = 'sending' and locked_by = p_worker_id for update;
  if not found then return false; end if;
  v_state := p_outcome;
  v_next := now() + make_interval(secs => least(greatest(coalesce(p_retry_after_seconds,60),30),3600));
  if v_state = 'retry' and j.attempt_count >= 5 then v_state := 'failed_permanent'; end if;
  if v_state = 'retry' and v_next >= j.first_attempt_at + interval '23 hours' then v_state := 'ambiguous'; end if;
  update public.inquiry_email_jobs set state = v_state,
    provider_email_id = p_provider_email_id,
    provider_accepted_at = case when v_state = 'accepted' then now() else null end,
    terminal_at = case when v_state = 'failed_permanent' then now() else null end,
    next_attempt_at = case when v_state = 'retry' then v_next else next_attempt_at end,
    last_error_code = p_error_code, last_error_at = case when p_error_code is not null then now() else null end,
    manual_review_reason = case when v_state = 'ambiguous' then coalesce(p_error_code,'unknown_outcome') else null end,
    locked_by = null, locked_at = null, locked_until = null, updated_at = now()
    where id = p_job_id;
  if v_state = 'accepted' then
    perform public.reconcile_inquiry_email_events(p_provider_email_id);
  else perform public.sync_inquiry_email_summary(p_job_id); end if;
  return true;
end;
$function$;
revoke all on function public.complete_inquiry_email_send(uuid, uuid, text, text, text, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.complete_inquiry_email_send(uuid, uuid, text, text, text, integer) to service_role;

-- Call only after raw-body signature verification at the server endpoint.
-- An unmatched signed event is retained for reconciliation when acceptance is recorded.
create function public.record_resend_webhook_event(
  p_svix_id text, p_provider_email_id text, p_event_type text,
  p_event_created_at timestamptz, p_payload_sha256 text
)
returns boolean language plpgsql security definer set search_path to ''
as $function$
declare
  v_event public.resend_webhook_events%rowtype;
begin
  if p_provider_email_id is null or char_length(p_provider_email_id) not between 1 and 255 then
    raise exception 'Invalid provider ID';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_provider_email_id, 0));
  insert into public.resend_webhook_events(svix_id, provider_email_id, event_type, event_created_at, payload_sha256)
    values(p_svix_id, p_provider_email_id, p_event_type, p_event_created_at, p_payload_sha256)
    on conflict (svix_id) do nothing;
  select * into strict v_event from public.resend_webhook_events where svix_id = p_svix_id;
  if v_event.payload_sha256 <> p_payload_sha256
     or v_event.provider_email_id <> p_provider_email_id
     or v_event.event_type <> p_event_type then
    raise exception 'Webhook ID digest conflict';
  end if;
  return public.reconcile_inquiry_email_events(p_provider_email_id);
end;
$function$;
revoke all on function public.record_resend_webhook_event(text, text, text, timestamptz, text)
  from public, anon, authenticated, service_role;
grant execute on function public.record_resend_webhook_event(text, text, text, timestamptz, text) to service_role;

-- Owner-only manual resolution. Never sends email, never clears the payload
-- fingerprint, never returns an ambiguous job to the claim queue.
-- The operator must independently match the exact inquiry_job tag, sender,
-- recipient and time in Resend before supplying a confirmed provider ID.
create function public.resolve_ambiguous_inquiry_email(
  p_job_id uuid, p_resolution text, p_provider_email_id text default null
)
returns boolean language plpgsql security invoker set search_path to ''
as $function$
declare
  j public.inquiry_email_jobs%rowtype;
begin
  if p_resolution is null or p_resolution not in ('confirmed_accepted','closed_without_resend') then
    raise exception 'Invalid manual resolution';
  end if;
  if p_resolution = 'confirmed_accepted' then
    if p_provider_email_id is null or p_provider_email_id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      raise exception 'Verified provider UUID required';
    end if;
    -- Same lock order as worker completion and webhook ingestion.
    perform pg_advisory_xact_lock(hashtextextended(p_provider_email_id, 0));
  elsif p_provider_email_id is not null then
    raise exception 'Unexpected provider ID';
  end if;
  select * into j from public.inquiry_email_jobs where id = p_job_id
    and state = 'ambiguous' and provider_email_id is null
    and reviewed_at is null and attempt_count > 0 for update;
  if not found then return false; end if;
  update public.inquiry_email_jobs set
    state = case when p_resolution = 'confirmed_accepted' then 'accepted' else 'cancelled' end,
    provider_email_id = p_provider_email_id,
    -- This is the time acceptance was recorded locally, not the actual send time.
    provider_accepted_at = case when p_resolution = 'confirmed_accepted' then now() else null end,
    terminal_at = case when p_resolution = 'closed_without_resend' then now() else null end,
    reviewed_at = now(), review_resolution = p_resolution, updated_at = now()
    where id = p_job_id;
  if p_resolution = 'confirmed_accepted' then
    perform public.reconcile_inquiry_email_events(p_provider_email_id);
  else perform public.sync_inquiry_email_summary(p_job_id); end if;
  return true;
end;
$function$;
revoke all on function public.resolve_ambiguous_inquiry_email(uuid, text, text)
  from public, anon, authenticated, service_role;

-- Proposed metadata retention: terminal job metadata for 90 days; processed
-- webhook metadata for 30 days. Ambiguous jobs are intentionally retained until
-- an operator resolves them. No email bodies or raw webhook payloads are stored.
select cron.schedule(
  'purge-email-delivery-metadata',
  '17 3 * * *',
  $cron$
    delete from public.resend_webhook_events
    where processed_at < now() - interval '30 days'
       or (processed_at is null and received_at < now() - interval '90 days');

    delete from public.inquiry_email_jobs
    where terminal_at < now() - interval '90 days'
      and state in (
        'delivered', 'bounced', 'complained', 'suppressed',
        'failed_permanent', 'cancelled'
      );
  $cron$
);

commit;
