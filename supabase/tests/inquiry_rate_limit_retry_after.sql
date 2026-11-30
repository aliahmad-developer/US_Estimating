-- Synthetic counter only; does not create inquiries or email jobs.
begin;
do $$
declare
    v_identifier text := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
    v_result integer;
    v_expected integer;
    v_window_end timestamptz := date_bin(interval '15 minutes', now(), timestamptz '1970-01-01 00:00:00+00') + interval '15 minutes';
begin
    for i in 1..3 loop
        if public.consume_inquiry_rate_limit_with_retry(v_identifier) is distinct from 0 then
            raise exception 'Attempt % should be allowed', i;
        end if;
    end loop;
    v_result := public.consume_inquiry_rate_limit_with_retry(v_identifier);
    v_expected := greatest(1, least(900, ceil(extract(epoch from (v_window_end - clock_timestamp())))::integer));
    if v_result is null or v_result < 1 or v_result > 900 or abs(v_result - v_expected) > 1 then
        raise exception 'Fourth attempt must be blocked with remaining seconds; got %, expected approximately %', v_result, v_expected;
    end if;
    if has_function_privilege('anon', 'public.consume_inquiry_rate_limit_with_retry(text)', 'EXECUTE')
       or has_function_privilege('authenticated', 'public.consume_inquiry_rate_limit_with_retry(text)', 'EXECUTE')
       or not has_function_privilege('service_role', 'public.consume_inquiry_rate_limit_with_retry(text)', 'EXECUTE') then
        raise exception 'Unexpected retry RPC permissions';
    end if;
    raise notice 'PASS: three allowed, fourth blocked; retry after % seconds', v_result;
end;
$$;
rollback;
