-- Additive migration: preserve the existing atomic limiter and all existing counters.
-- Return 0 when allowed, or the remaining number of seconds when denied.
begin;
create or replace function public.consume_inquiry_rate_limit_with_retry(p_identifier text)
returns integer
language plpgsql
security invoker
set search_path to ''
as $function$
declare
    v_window_end timestamptz;
begin
    if p_identifier is null or p_identifier !~ '^[0-9a-f]{64}$' then
        raise exception 'Invalid rate-limit identifier' using errcode = '22023';
    end if;
    -- Both functions use the same transaction timestamp and UTC window anchor.
    if public.consume_inquiry_rate_limit(p_identifier) then
        return 0;
    end if;
    v_window_end := date_bin(interval '15 minutes', now(), timestamptz '1970-01-01 00:00:00+00')
        + interval '15 minutes';
    -- 0 is reserved for an allowed request, even if a denied request crosses the boundary.
    return greatest(1, least(900, ceil(extract(epoch from (v_window_end - clock_timestamp())))::integer));
end;
$function$;
revoke all on function public.consume_inquiry_rate_limit_with_retry(text) from public, anon, authenticated;
grant execute on function public.consume_inquiry_rate_limit_with_retry(text) to service_role;
commit;
