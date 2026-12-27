-- ZAWAYA Admin CMS Optional Supabase Sync Table
-- Existing `public.reviews` remains intact and untouched.
-- Run this SQL in Supabase SQL Editor if you want CMS changes mirrored into Supabase PostgreSQL.

create table if not exists public.cms_store (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.cms_store enable row level security;

drop policy if exists "Allow public read of cms_store" on public.cms_store;
create policy "Allow public read of cms_store"
  on public.cms_store
  for select
  to anon, authenticated
  using (id = 'main');

-- Writes to public.cms_store are restricted to server-side service role only (never anon browser clients).
grant usage on schema public to anon, authenticated;
grant select on public.cms_store to anon, authenticated;

notify pgrst, 'reload schema';
