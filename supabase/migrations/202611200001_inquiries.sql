create extension if not exists pgcrypto;
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  kind text not null check(kind in ('quote','contact')),
  full_name text not null,
  email text not null,
  phone text,
  topic text,
  message text,
  project_name text,
  scope text,
  trades text,
  document_link text,
  notes text,
  attachments jsonb not null default '[]'::jsonb,
  notification_status text not null default 'pending' check(notification_status in('pending','sent','failed')),
  acknowledgement_status text not null default 'pending' check(acknowledgement_status in('pending','sent','failed')),
  created_at timestamptz not null default now()
);
create index if not exists inquiries_created_at_idx on public.inquiries(created_at desc);
create index if not exists inquiries_email_idx on public.inquiries(email);
alter table public.inquiries enable row level security;
revoke all on public.inquiries from anon,authenticated;
insert into storage.buckets (id,name,public,file_size_limit)
values ('quote-documents','quote-documents',false,4194304)
on conflict(id) do update set public=false,file_size_limit=4194304;
create table if not exists public.inquiry_rate_limits (
  identifier text not null,
  window_start timestamptz not null,
  hits integer not null default 1,
  primary key (identifier,window_start)
);
alter table public.inquiry_rate_limits enable row level security;
revoke all on public.inquiry_rate_limits from anon,authenticated;
create or replace function public.consume_inquiry_rate_limit(
 p_identifier text,p_max_hits int default 5,p_window_minutes int default 15
) returns boolean language plpgsql security definer set search_path = '' as $$
declare n integer; bucket timestamptz;
begin
 if length(p_identifier)!=64 or p_max_hits not between 1 and 50 or p_window_minutes not between 1 and 120 then return false; end if;
 bucket:=to_timestamp(floor(extract(epoch from now())/(p_window_minutes*60))*(p_window_minutes*60));
 insert into public.inquiry_rate_limits(identifier,window_start,hits)
 values(p_identifier,bucket,1)
 on conflict(identifier,window_start) do update set hits=public.inquiry_rate_limits.hits+1
 returning hits into n;
 return n<=p_max_hits;
end;$$;
revoke all on function public.consume_inquiry_rate_limit(text,int,int) from public,anon,authenticated;
grant execute on function public.consume_inquiry_rate_limit(text,int,int) to service_role;
