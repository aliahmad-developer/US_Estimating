-- Isolated test database only. Run as owner with event dispatch AND cron disabled.
-- Existing accepted/terminal test jobs are fine; no existing due work is allowed.
-- Synthetic rows are rolled back; no network requests or provider calls are made.
begin;
do $test$
declare
  c uuid := gen_random_uuid();
  j uuid;
  w uuid := gen_random_uuid();
begin
  if not exists (select 1 from inquiry_dispatch.settings where singleton and not enabled)
    or not exists (select 1 from cron.job where jobname='recover-inquiry-emails' and not active)
    or exists (select 1 from cron.job where jobname='dispatch-inquiry-emails' and active) then
    raise exception 'Tests require both dispatch mechanisms disabled';
  end if;
  if inquiry_dispatch.has_due_jobs() then raise exception 'Tests require no existing due jobs; do not delete existing data'; end if;
  if has_schema_privilege('anon','inquiry_dispatch','USAGE')
     or has_schema_privilege('authenticated','inquiry_dispatch','USAGE')
     or has_function_privilege('service_role','inquiry_dispatch.request_dispatch()','EXECUTE')
     or has_function_privilege('anon','inquiry_dispatch.sign_request(text,bigint)','EXECUTE') then
    raise exception 'Dispatch privileges too broad';
  end if;
  if inquiry_dispatch.sign_request(repeat('a',64),1796040000) <> 'Dispatch v1.1796040000.92161ae8c64901b32c39428b70c67c1195b27db264b8690b74f32847a263c0f7' then
    raise exception 'Cross-language signing vector mismatch';
  end if;
  if not exists (select 1 from pg_trigger where tgrelid='public.inquiry_email_jobs'::regclass
     and tgname='inquiry_email_jobs_wake_dispatch' and tgtype=4 and tgenabled='O' and tgnewtable='new_email_jobs') then
    raise exception 'Statement-level INSERT trigger missing';
  end if;
  if inquiry_dispatch.request_dispatch() is not null or inquiry_dispatch.recover_due_jobs() is not null then
    raise exception 'Disabled dispatch unexpectedly returned a request ID';
  end if;
  insert into public.contact_inquiries(id,reference,submission_key,full_name,email,message)
  values(c,'US-C-' || upper(c::text),gen_random_uuid(),'Synthetic Dispatch Test','test@example.invalid','Synthetic dispatch verification only');
  if (select count(*) from public.inquiry_email_jobs where contact_inquiry_id=c) <> 2
    or not inquiry_dispatch.has_due_jobs() then raise exception 'New jobs not detected'; end if;
  if inquiry_dispatch.recover_due_jobs() is not null then raise exception 'Disabled recovery attempted HTTP'; end if;
  -- Test only our synthetic rows, without claiming or updating any existing jobs.
  update public.inquiry_email_jobs set next_attempt_at=now()+interval '10 minutes' where contact_inquiry_id=c;
  if inquiry_dispatch.has_due_jobs() then raise exception 'Future jobs should not wake worker'; end if;
  select id into strict j from public.inquiry_email_jobs where contact_inquiry_id=c and message_kind='internal_notification';
  update public.inquiry_email_jobs set state='claimed',locked_by=w,locked_at=now(),locked_until=now()+interval '2 minutes' where id=j;
  if inquiry_dispatch.has_due_jobs() then raise exception 'Active lease should not wake worker'; end if;
  update public.inquiry_email_jobs set locked_until=now()-interval '1 second' where id=j;
  if not inquiry_dispatch.has_due_jobs() then raise exception 'Expired claim not detected'; end if;
  update public.inquiry_email_jobs set state='sending',attempt_count=1,first_attempt_at=now(),payload_sha256=repeat('a',64) where id=j;
  if not inquiry_dispatch.has_due_jobs() then raise exception 'Expired sending lease not detected for review'; end if;
  update public.inquiry_email_jobs set state='retry',locked_by=null,locked_at=null,locked_until=null,next_attempt_at=now()+interval '4 minutes' where id=j;
  if inquiry_dispatch.has_due_jobs() then raise exception 'Future retry should not wake worker'; end if;
  update public.inquiry_email_jobs set next_attempt_at=now() where id=j;
  if not inquiry_dispatch.has_due_jobs() then raise exception 'Due retry not detected'; end if;
  update public.inquiry_email_jobs set state='failed_permanent',terminal_at=now() where id=j;
  if inquiry_dispatch.has_due_jobs() then raise exception 'Terminal failure should not wake worker'; end if;
  raise notice 'Dispatch configuration, HMAC, privileges, trigger and due-job assertions passed (no HTTP).';
end;
$test$;
rollback;
