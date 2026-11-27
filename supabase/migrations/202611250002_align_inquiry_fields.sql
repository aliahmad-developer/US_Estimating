begin;
-- Client retries reuse this UUID. The partial unique index preserves older rows
-- while guaranteeing one committed inquiry per modern submission key.
alter table public.inquiries
  add column if not exists submission_key uuid;

create unique index if not exists inquiries_submission_key_uidx
  on public.inquiries (submission_key)
  where submission_key is not null;

alter table public.inquiries enable row level security;
revoke all privileges on table public.inquiries from public, anon, authenticated;
grant select, insert, update, delete on table public.inquiries to service_role;
commit;
