-- ISOLATED DATABASE ONLY. Apply the baseline, rate change and outbox proposal
-- in a fresh disposable Supabase instance first. Run as the database owner.
-- This transaction uses synthetic rows and never invokes an external service.
begin;

do $test$
declare
  c uuid := gen_random_uuid();
  q uuid := gen_random_uuid();
  w1 uuid := gen_random_uuid();
  w2 uuid := gen_random_uuid();
  j1 uuid;
  j2 uuid;
  j3 uuid;
  j4 uuid;
  d text := repeat('a', 64);
  provider text := gen_random_uuid()::text;
  recovered_provider text := gen_random_uuid()::text;
  n integer;
begin
  if exists (select 1 from public.contact_inquiries)
    or exists (select 1 from public.quote_requests)
    or exists (select 1 from public.inquiry_email_jobs)
    or exists (select 1 from public.resend_webhook_events) then
    raise exception 'Tests require an empty disposable database';
  end if;
  if has_table_privilege('anon','public.inquiry_email_jobs','SELECT')
     or has_table_privilege('authenticated','public.resend_webhook_events','INSERT')
     or has_table_privilege('service_role','public.inquiry_email_jobs','UPDATE')
     or has_function_privilege('anon','public.claim_inquiry_email_jobs(uuid,integer,integer)','EXECUTE')
     or has_function_privilege('authenticated','public.record_resend_webhook_event(text,text,text,timestamptz,text)','EXECUTE')
     or has_function_privilege('service_role','public.resolve_ambiguous_inquiry_email(uuid,text,text)','EXECUTE')
     or has_function_privilege('anon','public.resolve_ambiguous_inquiry_email(uuid,text,text)','EXECUTE')
     or has_function_privilege('authenticated','public.resolve_ambiguous_inquiry_email(uuid,text,text)','EXECUTE')
     or not has_function_privilege('service_role','public.complete_inquiry_email_send(uuid,uuid,text,text,text,integer)','EXECUTE') then
    raise exception 'Outbox privilege assertion failed';
  end if;
  insert into public.contact_inquiries(id,reference,submission_key,full_name,email,message)
    values(c,'US-C-' || upper(c::text),gen_random_uuid(),'Test Person','test@example.invalid','Synthetic contact message');
  insert into public.quote_requests(id,reference,submission_key,full_name,email,project_name,document_link)
    values(q,'US-Q-' || upper(q::text),gen_random_uuid(),'Test Person','test@example.invalid','Synthetic project','https://example.invalid/test');
  if (select count(*) from public.inquiry_email_jobs where contact_inquiry_id=c) <> 2
    or (select count(*) from public.inquiry_email_jobs where quote_request_id=q) <> 2 then
    raise exception 'Each inquiry must create exactly two jobs';
  end if;
  -- A rolled-back insert must not retain either job.
  begin
    insert into public.contact_inquiries(reference,submission_key,full_name,email,message)
      values('US-C-ROLLBACK',gen_random_uuid(),'Test Person','test@example.invalid','Synthetic rollback message');
    raise exception using errcode='P7777', message='Intentional rollback';
  exception when sqlstate 'P7777' then null;
  end;
  if (select count(*) from public.inquiry_email_jobs) <> 4 then raise exception 'Atomic rollback failed'; end if;
  select count(*) into n from public.claim_inquiry_email_jobs(w1,4,120);
  if n <> 4 then raise exception 'Expected four claimed jobs'; end if;
  select count(*) into n from public.claim_inquiry_email_jobs(w2,4,120);
  if n <> 0 then raise exception 'Active claims were duplicated'; end if;
  select id into strict j1 from public.inquiry_email_jobs where contact_inquiry_id=c and message_kind='internal_notification';
  select id into strict j2 from public.inquiry_email_jobs where contact_inquiry_id=c and message_kind='customer_acknowledgement';
  select id into strict j3 from public.inquiry_email_jobs where quote_request_id=q and message_kind='internal_notification';
  select id into strict j4 from public.inquiry_email_jobs where quote_request_id=q and message_kind='customer_acknowledgement';
  if public.begin_inquiry_email_send(j1,w2,d) then raise exception 'Wrong worker began send'; end if;
  if not public.begin_inquiry_email_send(j1,w1,d) then raise exception 'Begin send failed'; end if;
  -- Delivery arrives before the provider acceptance is persisted.
  if public.record_resend_webhook_event('test-early',provider,'email.delivered',now(),d) then
    raise exception 'Unmatched webhook should be buffered';
  end if;
  if not public.complete_inquiry_email_send(j1,w1,'accepted',provider) then raise exception 'Acceptance failed'; end if;
  if (select state from public.inquiry_email_jobs where id=j1) <> 'delivered'
    or (select processed_at from public.resend_webhook_events where svix_id='test-early') is null then
    raise exception 'Early webhook was not reconciled';
  end if;
  perform public.record_resend_webhook_event('test-early',provider,'email.delivered',now(),d);
  perform public.record_resend_webhook_event('test-late',provider,'email.sent',now(),d);
  if (select state from public.inquiry_email_jobs where id=j1) <> 'delivered'
     or (select count(*) from public.resend_webhook_events where svix_id='test-early') <> 1 then
    raise exception 'Duplicate or out-of-order webhook regression';
  end if;
  perform public.record_resend_webhook_event('test-complaint',provider,'email.complained',now(),d);
  if (select state from public.inquiry_email_jobs where id=j1) <> 'complained'
    or (select delivered_at from public.inquiry_email_jobs where id=j1) is null then
    raise exception 'Complaint must preserve prior delivery fact';
  end if;
  if not public.begin_inquiry_email_send(j2,w1,d) then raise exception 'Second send failed'; end if;
  if not public.complete_inquiry_email_send(j2,w1,'failed_permanent',null,'test_rejected') then raise exception 'Failure recording failed'; end if;
  if (select acknowledgement_status from public.contact_inquiries where id=c) <> 'failed'
     or (select notification_status from public.contact_inquiries where id=c) <> 'failed' then
    raise exception 'Parent summaries incorrect';
  end if;
  if not public.begin_inquiry_email_send(j3,w1,d) then raise exception 'Third send failed'; end if;
  if not public.complete_inquiry_email_send(j3,w1,'retry',null,'rate_limited',30) then raise exception 'Retry recording failed'; end if;
  update public.inquiry_email_jobs set next_attempt_at=now() where id=j3;
  perform public.claim_inquiry_email_jobs(w2,1,120);
  if public.begin_inquiry_email_send(j3,w2,repeat('b',64)) then raise exception 'Changed payload allowed'; end if;
  if (select state from public.inquiry_email_jobs where id=j3) <> 'ambiguous' then raise exception 'Changed payload not flagged'; end if;
  if not public.begin_inquiry_email_send(j4,w1,d) then raise exception 'Fourth send failed'; end if;
  update public.inquiry_email_jobs set locked_until=now()-interval '1 second' where id=j4;
  perform public.claim_inquiry_email_jobs(w2,10,120);
  if (select state from public.inquiry_email_jobs where id=j4) <> 'ambiguous'
    or public.complete_inquiry_email_send(j4,w1,'accepted','test-stale') then
    raise exception 'Expired sending lease was not fenced';
  end if;
  -- Operator correlation recovers acceptance, not a new send, and reconciles buffered events.
  perform public.record_resend_webhook_event('test-recovered',recovered_provider,'email.delivered',now(),d);
  if not public.resolve_ambiguous_inquiry_email(j4,'confirmed_accepted',recovered_provider) then raise exception 'Manual acceptance failed'; end if;
  if (select state from public.inquiry_email_jobs where id=j4) <> 'delivered'
     or (select review_resolution from public.inquiry_email_jobs where id=j4) <> 'confirmed_accepted'
     or (select attempt_count from public.inquiry_email_jobs where id=j4) <> 1
     or public.resolve_ambiguous_inquiry_email(j4,'confirmed_accepted',recovered_provider) then
    raise exception 'Manual acceptance reconciliation failed';
  end if;
  if not public.resolve_ambiguous_inquiry_email(j3,'closed_without_resend') then raise exception 'Manual close failed'; end if;
  if (select state from public.inquiry_email_jobs where id=j3) <> 'cancelled'
     or (select notification_status from public.quote_requests where id=q) <> 'failed'
     or public.resolve_ambiguous_inquiry_email(j3,'closed_without_resend') then
    raise exception 'Manual close failed';
  end if;
  select count(*) into n from public.claim_inquiry_email_jobs(w2,10,120);
  if n <> 0 then raise exception 'Resolved jobs must not be requeued'; end if;
  raise notice 'Outbox single-session assertions passed; true concurrent claims still require a separate two-session test.';
end;
$test$;
rollback;
