# Production database baseline

## Purpose

`supabase/migrations/202611300001_live_schema_baseline.sql` is a reproducible
snapshot of the verified production schema in project
`zaaixcdajbodepxhotqm` on 2026-11-30. It creates only the split inquiry model:

- `public.contact_inquiries`
- `public.quote_requests`
- `public.inquiry_rate_limits`

It must never create or restore `public.inquiries`.

The snapshot includes constraints, defaults, indexes, RLS, grants, the live
five-attempt rate-limit function, the private Storage bucket/policy, the
seven-day document-retention constraints, and the 24-hour rate-limit cleanup.
The live HTTP purge scheduler is documented but intentionally not recreated by
the baseline: replaying a database must never call the production Edge Function.
The next migration, `202611300002_enforce_three_inquiries_per_15_minutes.sql`,
is deliberately separate because three attempts per window is a new policy,
not part of the audited production snapshot.

## Existing production adoption

If the baseline timestamp has already been applied in any shared environment,
do not rewrite that migration history; reconcile the replay-safety difference
explicitly first. The previous audit reported zero recorded migrations, not a
current confirmation.

Do not run the baseline SQL on production. Its `create table` statements are
for empty local, branch, or test databases.

Use this controlled procedure only after a fresh read-only catalog comparison:

1. Take the normal managed database backup and record the application release.
2. Confirm the three tables, constraints, indexes, grants, RLS flags, function,
   Storage policy, bucket settings, and both cron jobs still match the audited
   production configuration. The HTTP purge job is intentionally omitted from
   fresh baseline replay; verify the existing production job independently.
3. Run `supabase migration list` from a CLI linked to the intended project and
   confirm that production still has no recorded application migrations.
4. Mark only the baseline timestamp as applied without executing its SQL:

   ```bash
   supabase migration repair 202611300001 --status applied
   ```

   `migration repair` changes migration history only. It does not execute or
   revert schema SQL.
5. Run `supabase migration list` again. The baseline should be aligned and
   `202611300002` should remain pending.
6. Review and deploy the 3-per-15-minute migration through the normal migration
   pipeline as a separate production change. Do not combine repair and push in
   one unattended command.
7. Re-run the read-only rate-limit function/privilege audit and application
   smoke tests. Roll back the policy change, if necessary, by a new forward
   migration restoring the limit to five; never rewrite applied history.

This procedure is documented preparation only. No repair or push has been run.

## Fresh database verification

The preferred validation is:

```bash
supabase start
supabase db reset
npm run typecheck
npm run lint
npm run build
python scripts/architecture_audit.py
```

Then compare a schema-only dump or `supabase db diff` against the migration
directory. A valid result has no `public.inquiries`, has exactly one
`consume_inquiry_rate_limit(text)` function, and contains the hourly rate-limit
cleanup job. No HTTP document purge job should exist in a freshly replayed
baseline until separately provisioned for that environment.

The current workstation has no Supabase CLI, Docker, Podman, PostgreSQL server,
or `psql`, so the baseline could not be applied to an isolated database here.

## Application compatibility

The current API targets only `contact_inquiries`, `quote_requests`, and the
one-argument `consume_inquiry_rate_limit(text)` function. It does not reference
the obsolete unified table.

Application validation is compatible and generally stricter than the live
constraints: contact messages are capped at 3,000 characters versus 5,000 in
the database; project names at 160 versus 200; trades at 400 versus 2,000; and
quote notes at 3,000 versus 5,000. The application also requires HTTPS document
links while the database only enforces the 4,096-character maximum. The
`pending`, `sent`, and `failed` values used by the email helpers match both live
status constraints.

The production environment configuration must supply
`INQUIRY_TRUSTED_IP_HEADER` through the hosting secret/configuration layer. It
is absent from the checked local production environment file, and the API
returns 503 in production when no trusted ingress header is configured.

## Storage validation reconciliation

The browser picker and server allow the same extensions:

`pdf`, `dwg`, `dxf`, `xls`, `xlsx`, `zip`, `doc`, `docx`, `jpg`, `jpeg`,
`png`, `webp`, `tif`, and `tiff`.

The server ignores the browser-supplied MIME value, checks a file signature,
and uploads using one of these normalized MIME types:

```text
application/pdf
application/acad
application/dxf
application/vnd.ms-excel
application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
application/msword
application/vnd.openxmlformats-officedocument.wordprocessingml.document
application/zip
image/jpeg
image/png
image/webp
image/tiff
```

Production currently has no bucket-level MIME allowlist. A future reviewed
migration should set `allowed_mime_types` to exactly the normalized list above.
This preserves valid DWG/DXF uploads because the server always writes CAD files
as `application/acad` or `application/dxf`. Do not add
`application/octet-stream`; it would make the bucket allowlist ineffective.
If another trusted uploader is introduced, it must normalize CAD MIME types the
same way or the allowlist must be deliberately expanded first.

The 4 MiB bucket limit and application combined-upload limit agree and must
remain unchanged. The following validation limitations remain:

- OOXML and ordinary ZIP files share a ZIP signature; the current check does
  not inspect the ZIP entries to prove an `.xlsx` or `.docx` container type.
- Legacy `.xls` and `.doc` files share the OLE compound-file signature.
- Some valid text DXF files with unusual leading metadata or a byte-order mark
  may fail the current narrow DXF signature check.
- ZIP contents are not malware-scanned or recursively inspected.

These are server-validation hardening opportunities, not reasons to broaden
the bucket to arbitrary binary uploads.

## Retention and purge function source control

The live database enforces `documents_expire_at = created_at + 7 days` and runs
`purge-expired-quote-documents` every five minutes. The scheduler obtains
`quote_cleanup_secret` from Vault at runtime; the credential is not present in
the migration.

The deployed Edge Function source was not available through the project-scoped
database/docs MCP connection and is not present in this repository. Before the
baseline can be called fully reproducible, export or recover the exact deployed
function and review it into
`supabase/functions/purge-quote-documents/index.ts`. Its required contract is
documented beside that path. Do not reconstruct production behavior from
memory or embed the Vault secret.

Recent production scheduler executions and HTTP deliveries returned success,
but that does not prove deletion across email, backups, or external shared-link
providers. The public seven-day statement should remain qualified until those
systems are independently verified.

### Environment-specific purge scheduling

The production job is already provisioned; do not replace it as part of
baseline adoption. For an isolated environment, recover and deploy the exact
purge function first, provision its own Vault secret and schedule the job
against that environment’s own endpoint. Verify the target and secret name
before enabling the job. Never reuse the production endpoint or production
Vault secret in local or branch databases.
