-- TokenTrim Postgres schema (Supabase)
-- Run in Supabase SQL Editor before deploying to production.

create table if not exists public.reports (
  id text primary key,
  created_at timestamptz not null default now(),
  email text not null,
  company_name text,
  role text,
  spend_band text,
  workloads_json jsonb not null,
  report_json jsonb not null,
  current_monthly_usd numeric(12, 2) not null,
  monthly_saving_usd numeric(12, 2) not null,
  annual_saving_usd numeric(12, 2) not null
);

-- Index for founder / sales review of high-savings leads
create index if not exists reports_monthly_saving_idx
  on public.reports (monthly_saving_usd desc, created_at desc);

-- Lock down direct anon reads so private email / company_name never leak.
-- TokenTrim server routes use SUPABASE_SERVICE_ROLE_KEY strictly on the server
-- and explicitly strip PII before rendering /r/[id] or /api/og.
alter table public.reports enable row level security;

-- Required on Supabase projects created with "Grant API access to new tables
-- automatically" unchecked (otherwise PostgREST returns HTTP 403).
grant select, insert, update, delete on public.reports to service_role;
