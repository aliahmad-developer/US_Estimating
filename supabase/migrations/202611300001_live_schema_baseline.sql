-- US Estimating production schema baseline.
--
-- Source: read-only catalog inspection of Supabase project
-- zaaixcdajbodepxhotqm on 2026-11-30.
--
-- This file is for rebuilding a new/local database. Do not execute it against
-- the existing production database. Follow docs/database/production-baseline.md
-- to adopt it as an already-applied baseline.

begin;

create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists supabase_vault with schema vault;

create table public.contact_inquiries (
  id uuid not null default gen_random_uuid(),
  reference text not null,
  submission_key uuid not null,
  full_name text not null,
  email text not null,
  phone text,
  topic text,
  message text not null,
  notification_status text not null default 'pending'::text,
  acknowledgement_status text not null default 'pending'::text,
  created_at timestamptz not null default now(),
  constraint contact_inquiries_pkey primary key (id),
  constraint contact_inquiries_reference_key unique (reference),
  constraint contact_inquiries_submission_key_key unique (submission_key),
  constraint contact_inquiries_full_name_check
    check (char_length(btrim(full_name)) between 1 and 120),
  constraint contact_inquiries_email_check
    check (char_length(btrim(email)) between 3 and 254),
  constraint contact_inquiries_phone_check
    check (char_length(phone) <= 40),
  constraint contact_inquiries_topic_check
    check (char_length(btrim(topic)) between 1 and 150),
  constraint contact_inquiries_message_check
    check (char_length(btrim(message)) between 1 and 5000),
  constraint contact_inquiries_notification_status_check
    check (notification_status = any (array['pending'::text, 'sent'::text, 'failed'::text])),
  constraint contact_inquiries_acknowledgement_status_check
    check (acknowledgement_status = any (array['pending'::text, 'sent'::text, 'failed'::text]))
);

create index contact_inquiries_created_at_idx
  on public.contact_inquiries using btree (created_at desc);
create index contact_inquiries_email_idx
  on public.contact_inquiries using btree (lower(email));

create table public.quote_requests (
  id uuid not null default gen_random_uuid(),
  reference text not null,
  submission_key uuid not null,
  full_name text not null,
  email text not null,
  phone text,
  project_name text not null,
  scope text,
  trades text,
  notes text,
  document_link text,
  attachments jsonb not null default '[]'::jsonb,
  documents_expire_at timestamptz not null default (now() + interval '7 days'),
  documents_deleted_at timestamptz,
  notification_status text not null default 'pending'::text,
  acknowledgement_status text not null default 'pending'::text,
  created_at timestamptz not null default now(),
  constraint quote_requests_pkey primary key (id),
  constraint quote_requests_reference_key unique (reference),
  constraint quote_requests_submission_key_key unique (submission_key),
  constraint quote_requests_full_name_check
    check (char_length(btrim(full_name)) between 1 and 120),
  constraint quote_requests_email_check
    check (char_length(btrim(email)) between 3 and 254),
  constraint quote_requests_phone_check
    check (char_length(phone) <= 40),
  constraint quote_requests_project_name_check
    check (char_length(btrim(project_name)) between 1 and 200),
  constraint quote_requests_scope_check
    check (char_length(scope) <= 5000),
  constraint quote_requests_trades_check
    check (char_length(btrim(trades)) between 1 and 2000),
  constraint quote_requests_notes_check
    check (char_length(notes) <= 5000),
  constraint quote_requests_document_link_check
    check (char_length(document_link) <= 4096),
  constraint quote_attachments_array_check
    check (jsonb_typeof(attachments) = 'array'::text),
  constraint quote_documents_expiry_check
    check (documents_expire_at = (created_at + interval '7 days')),
  constraint quote_documents_deleted_check
    check (documents_deleted_at is null or documents_deleted_at >= created_at),
  constraint quote_documents_required_check
    check (
      case
        when jsonb_typeof(attachments) <> 'array'::text then false
        when documents_deleted_at is not null then jsonb_array_length(attachments) = 0
        else nullif(btrim(document_link), ''::text) is not null
          or jsonb_array_length(attachments) > 0
      end
    ),
  constraint quote_requests_notification_status_check
    check (notification_status = any (array['pending'::text, 'sent'::text, 'failed'::text])),
  constraint quote_requests_acknowledgement_status_check
    check (acknowledgement_status = any (array['pending'::text, 'sent'::text, 'failed'::text]))
);

create index quote_requests_created_at_idx
  on public.quote_requests using btree (created_at desc);
create index quote_requests_document_expiry_idx
  on public.quote_requests using btree (documents_expire_at)
  where documents_deleted_at is null;
create index quote_requests_email_idx
  on public.quote_requests using btree (lower(email));

create table public.inquiry_rate_limits (
  identifier text not null,
  window_start timestamptz not null,
  hits integer not null default 1,
  constraint inquiry_rate_limits_pkey primary key (identifier, window_start),
  constraint inquiry_rate_limits_identifier_check
    check (identifier ~ '^[0-9a-f]{64}$'::text),
  constraint inquiry_rate_limits_hits_check check (hits >= 1)
);

create index inquiry_rate_limits_window_idx
  on public.inquiry_rate_limits using btree (window_start);

alter table public.contact_inquiries enable row level security;
alter table public.quote_requests enable row level security;
alter table public.inquiry_rate_limits enable row level security;

revoke all privileges on table public.contact_inquiries from public, anon, authenticated;
revoke all privileges on table public.quote_requests from public, anon, authenticated;
revoke all privileges on table public.inquiry_rate_limits from public, anon, authenticated;

grant all privileges on table public.contact_inquiries to service_role;
grant all privileges on table public.quote_requests to service_role;
grant select, insert, update on table public.inquiry_rate_limits to service_role;

create or replace function public.consume_inquiry_rate_limit(p_identifier text)
returns boolean
language plpgsql
volatile
set search_path to ''
as $function$
declare
  v_window_start timestamptz;
  v_hits integer;
begin
  if p_identifier is null or p_identifier !~ '^[0-9a-f]{64}$' then
    return false;
  end if;

  v_window_start := date_bin(
    interval '15 minutes',
    now(),
    timestamptz '1970-01-01 00:00:00+00'
  );

  insert into public.inquiry_rate_limits as rl (
    identifier,
    window_start,
    hits
  )
  values (
    p_identifier,
    v_window_start,
    1
  )
  on conflict (identifier, window_start)
  do update
    set hits = rl.hits + 1
    where rl.hits < 3
  returning hits into v_hits;

  return v_hits is not null;
end;
$function$;

revoke all on function public.consume_inquiry_rate_limit(text) from public, anon, authenticated;
grant execute on function public.consume_inquiry_rate_limit(text) to service_role;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'quote-documents',
  'quote-documents',
  false,
  4194304,
  null
)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Protect private quote documents" on storage.objects;
create policy "Protect private quote documents"
on storage.objects
as restrictive
for all
to anon, authenticated
using (bucket_id <> 'quote-documents'::text)
with check (bucket_id <> 'quote-documents'::text);

-- Deliberate replay-safety difference from production: never schedule an HTTP
-- job with a hard-coded production destination in a fresh database. Provision
-- the environment-specific purge endpoint and Vault secret separately after
-- deploying and verifying the purge Edge Function (see production-baseline.md).

select cron.schedule(
  'purge-expired-inquiry-rate-limits',
  '0 * * * *',
  $cron$
    delete from public.inquiry_rate_limits
    where window_start < now() - interval '24 hours';
  $cron$
);

commit;
