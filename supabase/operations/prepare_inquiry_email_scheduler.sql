-- Phase 3.5: MANUAL OPERATION, not a migration. Install on test DB first.
-- Replaces the previous polling-only preparation script. No emails/HTTP on install.
-- Do not rerun the outbox baseline. Existing inquiries and jobs are preserved.
begin;
do $preflight$
begin
  if to_regclass('public.inquiry_email_jobs') is null
     or to_regclass('vault.decrypted_secrets') is null
     or to_regclass('cron.job') is null
     or to_regprocedure('extensions.hmac(bytea,bytea,text)') is null
     or not exists (select 1 from pg_extension where extname='pg_net') then
    raise exception 'Outbox, Vault, pg_cron, pg_net and pgcrypto in extensions are required';
  end if;
  if exists (select 1 from cron.job where jobname='dispatch-inquiry-emails' and active) then
    raise exception 'Pause legacy dispatch-inquiry-emails before installing';
  end if;
  if exists (select 1 from cron.job where jobname='recover-inquiry-emails') then
    raise exception 'Recovery scheduler already exists; inspect before reinstalling';
  end if;
end;
$preflight$;

create schema inquiry_dispatch;
revoke all on schema inquiry_dispatch from public, anon, authenticated, service_role;
create table inquiry_dispatch.settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false
);
insert into inquiry_dispatch.settings default values;
alter table inquiry_dispatch.settings enable row level security;
revoke all on inquiry_dispatch.settings from public, anon, authenticated, service_role;

-- pg_net queues headers in plaintext. Only a short-lived signature is queued,
-- never the permanent secret. The worker still fences individual email claims.
create function inquiry_dispatch.sign_request(p_secret text, p_timestamp bigint)
returns text language sql immutable strict set search_path to '' as $fn$
  select 'Dispatch v1.' || p_timestamp::text || '.' || encode(
    extensions.hmac(convert_to('usestimating:inquiry-email-dispatch:v1:' || p_timestamp::text,'UTF8'),
                    convert_to(p_secret,'UTF8'),'sha256'), 'hex');
$fn$;

-- Must mirror the existing claim RPC, including expired leases that need review.
create function inquiry_dispatch.has_due_jobs()
returns boolean language sql stable set search_path to '' as $fn$
  select exists (
    select 1 from public.inquiry_email_jobs j
    where (j.state in ('pending','retry') and j.next_attempt_at <= now())
       or (j.state in ('claimed','sending') and j.locked_until < now())
       or (j.state='retry' and j.first_attempt_at <= now()-interval '23 hours')
  );
$fn$;

create function inquiry_dispatch.request_dispatch()
returns bigint language plpgsql security definer set search_path to '' as $fn$
declare
  v_url text;
  v_secret text;
  v_timestamp bigint;
  v_id bigint;
begin
  if not exists (select 1 from inquiry_dispatch.settings where singleton and enabled) then return null; end if;
  select decrypted_secret into strict v_url from vault.decrypted_secrets where name='inquiry_email_worker_url';
  select decrypted_secret into strict v_secret from vault.decrypted_secrets where name='inquiry_email_worker_secret';
  if v_url is null or v_url !~ '^https://[a-zA-Z0-9.-]+(:[0-9]{1,5})?/api/internal/inquiry-email-dispatch$'
     or v_secret is null or v_secret !~ '^[0-9a-fA-F]{64}$' then
    raise exception 'Invalid dispatch configuration';
  end if;
  v_timestamp := floor(extract(epoch from clock_timestamp()))::bigint;
  v_id := net.http_post(url := v_url,
    headers := jsonb_build_object('Content-Type','application/json','Authorization',inquiry_dispatch.sign_request(v_secret,v_timestamp)),
    body := '{}'::jsonb, timeout_milliseconds := 60000);
  return v_id;
exception when others then
  -- A failed wake-up must not roll back the inquiry/outbox transaction.
  -- Do not expose URL, headers, secret or exception details in database logs.
  raise warning 'Inquiry email dispatch wake-up failed; recovery check will retry';
  return null;
end;
$fn$;

-- The existing enqueue function inserts both email jobs in a single statement.
-- Statement-level trigger = one wake-up for the pair, not one per row.
create function inquiry_dispatch.on_new_jobs()
returns trigger language plpgsql security definer set search_path to '' as $fn$
begin
  if exists (select 1 from new_email_jobs) then
    perform inquiry_dispatch.request_dispatch();
  end if;
  return null;
end;
$fn$;
create trigger inquiry_email_jobs_wake_dispatch
  after insert on public.inquiry_email_jobs
  referencing new table as new_email_jobs
  for each statement execute function inquiry_dispatch.on_new_jobs();

create function inquiry_dispatch.recover_due_jobs()
returns bigint language plpgsql security definer set search_path to '' as $fn$
begin
  if not exists (select 1 from inquiry_dispatch.settings where singleton and enabled) then return null; end if;
  if not inquiry_dispatch.has_due_jobs() then return null; end if;
  return inquiry_dispatch.request_dispatch();
end;
$fn$;

revoke all on all functions in schema inquiry_dispatch from public, anon, authenticated, service_role;
-- The cron job runs as the installing DB administrator; no API role needs execute.
do $prepare$
declare v_job bigint;
begin
  v_job := cron.schedule('recover-inquiry-emails','*/5 * * * *',
    'select inquiry_dispatch.recover_due_jobs();');
  perform cron.alter_job(v_job, active := false);
end;
$prepare$;
commit;

-- Inspection only; no secrets or HTTP request headers returned.
select s.enabled, j.jobname, j.schedule, j.active
from inquiry_dispatch.settings s cross join cron.job j
where s.singleton and j.jobname='recover-inquiry-emails';
