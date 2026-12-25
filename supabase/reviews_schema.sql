-- ZAWAYA Customer Reviews & Ratings schema for Supabase (PostgreSQL)
-- Run this script once in Supabase SQL Editor if public.reviews is missing or schema cache is outdated.

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(trim(client_name)) between 2 and 80),
  project_type text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null check (char_length(trim(comment)) between 5 and 1000),
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists reviews_approved_created_at_idx
  on public.reviews (is_approved, created_at desc);

alter table public.reviews enable row level security;

drop policy if exists "Allow public read of approved reviews" on public.reviews;
create policy "Allow public read of approved reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (is_approved = true);

drop policy if exists "Allow public insert of new reviews" on public.reviews;
create policy "Allow public insert of new reviews"
  on public.reviews
  for insert
  to anon, authenticated
  with check (
    is_approved = true
    and rating between 1 and 5
    and char_length(trim(client_name)) between 2 and 80
    and char_length(trim(comment)) between 5 and 1000
  );

grant usage on schema public to anon, authenticated;
grant select, insert on public.reviews to anon, authenticated;

-- Reload PostgREST schema cache so the REST API exposes public.reviews immediately
notify pgrst, 'reload schema';
