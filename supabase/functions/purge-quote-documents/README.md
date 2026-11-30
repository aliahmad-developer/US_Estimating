# Purge quote documents Edge Function

The production scheduler calls this function every five minutes. The deployed
source has not yet been recovered into this repository, so no replacement
`index.ts` is provided or implied.

Before adding source code, export the exact deployed function and verify that it:

- rejects requests unless `x-cleanup-secret` matches a server-side secret;
- reads the secret from function environment configuration, never source code;
- selects only quote requests whose seven-day expiry has passed and whose
  deletion marker is still null;
- removes only object paths recorded for that quote request from the private
  `quote-documents` bucket;
- handles partial deletion and retries idempotently;
- clears attachment metadata and records `documents_deleted_at` only after the
  intended storage outcome is confirmed;
- never logs customer names, email addresses, file names, object paths,
  document links, request bodies, or secret values;
- returns a bounded operational result that contains no customer information.

Deployment secrets belong in Supabase Edge Function secrets and the scheduler
credential belongs in Vault under `quote_cleanup_secret`. Local/test values
must be distinct from production.
