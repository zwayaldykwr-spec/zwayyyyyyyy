-- =============================================================================
-- ZAWAYA Admin Dashboard — Netlify + Supabase Full Setup (Auth, CMS, Reviews, Storage)
-- Run this entire script ONCE inside Supabase Dashboard -> SQL Editor.
-- Safe & idempotent: preserves all existing rows in `public.reviews` and `public.cms_store`.
-- =============================================================================

-- 1. Admin Allowlist Table (ONLY listed users can manage CMS, reviews, or media)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper function used across all RLS policies (avoids recursive policy checks)
create or replace function public.is_zawaya_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

drop policy if exists "Admin can read own allowlist row" on public.admin_users;
create policy "Admin can read own allowlist row"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

grant select on public.admin_users to authenticated;
grant execute on function public.is_zawaya_admin() to anon, authenticated;

-- 2. CMS Store Table (Public read, Admin-only write)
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

drop policy if exists "Admin can insert cms_store" on public.cms_store;
create policy "Admin can insert cms_store"
  on public.cms_store
  for insert
  to authenticated
  with check (public.is_zawaya_admin() and id = 'main');

drop policy if exists "Admin can update cms_store" on public.cms_store;
create policy "Admin can update cms_store"
  on public.cms_store
  for update
  to authenticated
  using (public.is_zawaya_admin() and id = 'main')
  with check (public.is_zawaya_admin() and id = 'main');

grant usage on schema public to anon, authenticated;
grant select on public.cms_store to anon, authenticated;
grant insert, update on public.cms_store to authenticated;

-- 3. Reviews Moderation Policies on existing `public.reviews` (Preserves public read/submit!)
drop policy if exists "Admin can read all reviews" on public.reviews;
create policy "Admin can read all reviews"
  on public.reviews
  for select
  to authenticated
  using (public.is_zawaya_admin());

drop policy if exists "Admin can update reviews" on public.reviews;
create policy "Admin can update reviews"
  on public.reviews
  for update
  to authenticated
  using (public.is_zawaya_admin())
  with check (public.is_zawaya_admin());

drop policy if exists "Admin can delete reviews" on public.reviews;
create policy "Admin can delete reviews"
  on public.reviews
  for delete
  to authenticated
  using (public.is_zawaya_admin());

grant select, insert, update, delete on public.reviews to authenticated;

-- 4. Admin Audit Log & Snapshot Restore Table (Admin-only)
create table if not exists public.cms_audit_log (
  id text primary key,
  timestamp timestamptz not null default now(),
  actor_email text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  summary text not null,
  can_restore boolean not null default false,
  snapshot_before jsonb
);

alter table public.cms_audit_log enable row level security;

drop policy if exists "Admin can read audit log" on public.cms_audit_log;
create policy "Admin can read audit log"
  on public.cms_audit_log
  for select
  to authenticated
  using (public.is_zawaya_admin());

drop policy if exists "Admin can insert audit log" on public.cms_audit_log;
create policy "Admin can insert audit log"
  on public.cms_audit_log
  for insert
  to authenticated
  with check (public.is_zawaya_admin());

grant select, insert on public.cms_audit_log to authenticated;

-- 5. Public Read / Admin Write Storage Bucket for Media Uploads
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'zawaya-media',
  'zawaya-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set public = true,
    file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];

drop policy if exists "Public can view zawaya media" on storage.objects;
create policy "Public can view zawaya media"
  on storage.objects
  for select
  to public
  using (bucket_id = 'zawaya-media');

drop policy if exists "Admin can upload zawaya media" on storage.objects;
create policy "Admin can upload zawaya media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'zawaya-media' and public.is_zawaya_admin());

drop policy if exists "Admin can update zawaya media" on storage.objects;
create policy "Admin can update zawaya media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'zawaya-media' and public.is_zawaya_admin())
  with check (bucket_id = 'zawaya-media' and public.is_zawaya_admin());

drop policy if exists "Admin can delete zawaya media" on storage.objects;
create policy "Admin can delete zawaya media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'zawaya-media' and public.is_zawaya_admin());

-- 6. Automatically authorize zawaya40@gmail.com if already created in Auth -> Users
insert into public.admin_users (user_id, email)
select id, lower(email)
from auth.users
where lower(email) = 'zawaya40@gmail.com'
on conflict (user_id) do update
set email = excluded.email;

notify pgrst, 'reload schema';
