-- NewsToday publish schema (Supabase / PostgreSQL)
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$ begin insert into public.profiles (id) values (new.id) on conflict (id) do nothing; return new; end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'); $$;

alter table public.profiles enable row level security;
drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile" on public.profiles for select to authenticated using (id = auth.uid());

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  content text not null default '',
  excerpt text,
  featured_image text,
  category_id uuid,
  tags jsonb not null default '[]'::jsonb,
  status text not null default 'draft',
  seo_title text,
  seo_description text,
  views integer not null default 0,
  author_id text,
  type text not null default 'blog',
  is_breaking boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- For databases created from an earlier version of this schema:
alter table public.posts add column if not exists is_breaking boolean not null default false;
alter table public.posts add column if not exists is_featured boolean not null default false;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  color text not null default '#dc2626',
  created_at timestamptz not null default now()
);

create table if not exists public.ads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null,
  position text not null check (position in ('header', 'sidebar', 'footer', 'in-content')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid,
  author_name text not null,
  author_email text,
  content text not null,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.posts enable row level security;
alter table public.categories enable row level security;
alter table public.ads enable row level security;
alter table public.comments enable row level security;

-- Set a user's role deliberately from the SQL editor after creating the user:
-- update public.profiles set role = 'admin' where id = '<auth-user-uuid>';

drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts" on public.posts for select using (status = 'published');
drop policy if exists "Authenticated users manage posts" on public.posts;
drop policy if exists "Admins manage posts" on public.posts;
create policy "Admins manage posts" on public.posts for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories for select using (true);
drop policy if exists "Authenticated users manage categories" on public.categories;
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read active ads" on public.ads;
create policy "Public can read active ads" on public.ads for select using (is_active = true);
drop policy if exists "Authenticated users manage ads" on public.ads;
drop policy if exists "Admins manage ads" on public.ads;
create policy "Admins manage ads" on public.ads for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read approved comments" on public.comments;
create policy "Public can read approved comments" on public.comments for select using (is_approved = true);
drop policy if exists "Public can create comments" on public.comments;
create policy "Public can create comments" on public.comments for insert with check (
  char_length(trim(author_name)) between 1 and 80
  and char_length(content) between 1 and 1000
  and is_approved = false
);
drop policy if exists "Authenticated users manage comments" on public.comments;
drop policy if exists "Admins manage comments" on public.comments;
create policy "Admins manage comments" on public.comments for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do nothing;
drop policy if exists "Public can view media" on storage.objects;
create policy "Public can view media" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "Admins manage media" on storage.objects;
create policy "Admins manage media" on storage.objects for all to authenticated using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Settings table (used by supabaseService.getSettings / saveSettings)
-- ---------------------------------------------------------------------------
create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.settings enable row level security;

drop policy if exists "Public can read settings" on public.settings;
create policy "Public can read settings" on public.settings for select using (true);
drop policy if exists "Admins manage settings" on public.settings;
create policy "Admins manage settings" on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Lookup indexes
create index if not exists idx_posts_slug on public.posts (slug);
create index if not exists idx_posts_status on public.posts (status);
create index if not exists idx_posts_is_breaking on public.posts (is_breaking);
create index if not exists idx_posts_is_featured on public.posts (is_featured);
create index if not exists idx_settings_key on public.settings (key);

-- ---------------------------------------------------------------------------
-- Suggested NewsToday categories (seed) — uncomment to insert:
-- ---------------------------------------------------------------------------
-- insert into public.categories (name, slug, description, color) values
--   ('বাংলাদেশ',    'bangladesh',    'Top stories and national news from across Bangladesh',                        '#dc2626'),
--   ('রাজনীতি',      'politics',      'Politics, parliament, elections and government affairs',                      '#7c3aed'),
--   ('International', 'international', 'World news, diplomacy and global events',                                     '#2563eb'),
--   ('সারাদেশ',       'country',       'District and regional news from across Bangladesh',                           '#0891b2'),
--   ('খেলা',        'sports',        'Cricket, football and all sports coverage',                                   '#ea580c'),
--   ('বিনোদন', 'entertainment', 'Film, television, music and celebrity news',                                   '#db2777'),
--   ('অর্থনীতি',      'business',      'Economy, trade, garments industry and markets',                               '#059669'),
--   ('প্রযুক্তি',    'technology',    'Technology, startups, gadgets and the internet',                              '#0e7490'),
--   ('শিক্ষা',     'education',     'Board results, admissions, universities and education policy',                '#ca8a04'),
--   ('স্বাস্থ্য',        'health',        'Health news, hospitals, disease prevention and wellbeing',                    '#16a34a'),
--   ('লাইফস্টাইল',     'lifestyle',     'Food, travel, fashion and everyday living',                                   '#9333ea'),
--   ('প্রবাস',    'expatriate',    'News for Bangladeshis living and working abroad, remittance and migration',   '#4f46e5'),
--   ('মতামত',       'opinion',       'Editorials, columns and analysis from guest writers',                         '#57534e')
-- on conflict (slug) do nothing;

-- Job circulars (added 2026-11-30)
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null,
  slug text unique not null,
  description text not null default '',
  total_posts int,
  deadline date not null,
  apply_url text not null default '',
  details_url text not null default '',
  status text not null default 'published',
  created_at timestamptz not null default now()
);
alter table public.jobs enable row level security;
drop policy if exists "Public can read published jobs" on public.jobs;
create policy "Public can read published jobs" on public.jobs for select using (status = 'published');
drop policy if exists "Admins can manage jobs" on public.jobs;
create policy "Admins can manage jobs" on public.jobs for all using (public.is_admin()) with check (public.is_admin());
