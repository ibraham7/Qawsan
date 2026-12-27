-- Website audit: readiness for AI assistants, written by /api/prospects/audit.
--   site_ai   { score 0-100, checks: { readable, allowed, ... : "ok" | "missing" | "unknown" },
--               blocked: [assistant names], pages: pages read }   (see src/lib/discovery/aiready.ts)
--             null = not checked, or the site could not be opened
alter table public.qawsan_companies
    add column if not exists site_ai jsonb;
