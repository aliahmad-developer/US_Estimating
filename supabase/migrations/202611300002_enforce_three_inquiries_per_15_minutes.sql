-- Forward-only policy change requested after the production baseline snapshot.
-- The window remains 15 minutes; the fourth attempt is rejected.

begin;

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

commit;
