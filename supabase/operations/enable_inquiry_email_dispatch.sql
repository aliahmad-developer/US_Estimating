-- PRODUCTION ACTIVATION ONLY after approval, public HTTPS deployment, signed
-- worker code deployed, actual webhook secret (or later approved policy change),
-- controlled end-to-end verification, and review of all pending jobs/recipients.
-- Existing pending/retry jobs may send as soon as recovery runs. No direct send here.
-- Create two Vault entries in the dashboard before running (see docs):
-- inquiry_email_worker_url and inquiry_email_worker_secret.
begin;
do $activate$
declare v_url text; v_secret text; v_job bigint;
begin
  if exists(select 1 from cron.job where jobname='dispatch-inquiry-emails' and active) then
    raise exception 'Pause legacy dispatch scheduler first';
  end if;
  if has_any_column_privilege('anon','vault.decrypted_secrets','SELECT')
     or has_any_column_privilege('authenticated','vault.decrypted_secrets','SELECT') then
    raise exception 'Untrusted role can read Vault; review before activation';
  end if;
  select decrypted_secret into strict v_url from vault.decrypted_secrets where name='inquiry_email_worker_url';
  select decrypted_secret into strict v_secret from vault.decrypted_secrets where name='inquiry_email_worker_secret';
  if v_url is null or v_url !~ '^https://[a-zA-Z0-9.-]+(:[0-9]{1,5})?/api/internal/inquiry-email-dispatch$'
     or v_secret is null or v_secret !~ '^[0-9a-fA-F]{64}$' then
    raise exception 'Invalid dispatch configuration';
  end if;
  select jobid into strict v_job from cron.job where jobname='recover-inquiry-emails';
  update inquiry_dispatch.settings set enabled=true where singleton;
  if not found then raise exception 'Dispatch settings missing'; end if;
  perform cron.alter_job(v_job, active := true);
end;
$activate$;
commit;
select s.enabled,j.jobname,j.schedule,j.active from inquiry_dispatch.settings s cross join cron.job j
where s.singleton and j.jobname='recover-inquiry-emails';
