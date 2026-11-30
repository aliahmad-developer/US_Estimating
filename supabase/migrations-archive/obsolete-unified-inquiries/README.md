# Obsolete unified-inquiries migrations

These migrations are retained only as historical evidence. They must not be
placed back under `supabase/migrations/` or applied to any environment.

They describe the abandoned `public.inquiries` design. Production instead uses
`public.contact_inquiries`, `public.quote_requests`, and
`public.inquiry_rate_limits`. The authoritative replacement is
`supabase/migrations/202611300001_live_schema_baseline.sql`.

The files are intentionally unchanged from their historical contents.
