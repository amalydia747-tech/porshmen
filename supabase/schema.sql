-- =====================================================================
-- PORSHMENS PERFUME — Supabase Database & Storage Schema
-- Run this once in your Supabase SQL Editor to power the live /admin portal
-- =====================================================================

-- 1. Products Table (Perfumes, Giftsets, Body Sprays, Jewelry)
create table if not exists public.porshmens_products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category text not null check (category in ('perfume', 'spray', 'giftset', 'accessory')),
  name text not null,
  house text default 'Porshmens',
  concentration text default 'Eau de Parfum · 100ml',
  price_ghs numeric not null default 0,
  compare_at_ghs numeric,
  gender_label text default 'Unisex',
  gender_filter text default 'unisex' check (gender_filter in ('him', 'her', 'unisex')),
  mood text default 'big-boss',
  mood_label text default 'Big Boss & Oud',
  in_stock boolean not null default true,
  badge text default '',
  tagline text default '',
  aura_color text default '#D4AF37',
  longevity integer default 90,
  projection integer default 86,
  notes jsonb default '{"top":["Bergamot"],"heart":["Amber"],"base":["Musk"]}'::jsonb,
  flacon_url text not null,
  boxed_url text,
  display_order integer default 10,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. In-Motion TikTok Reels Table
create table if not exists public.porshmens_reels (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  tag text default 'TIKTOK UNBOXING',
  product_name text default '',
  price_ghs numeric default 0,
  video_url text not null,
  poster_url text default '',
  display_order integer default 1,
  created_at timestamptz default now()
);

-- 3. Global Store Settings & Live Announcement Banner
create table if not exists public.porshmens_settings (
  id integer primary key default 1 check (id = 1),
  announcement_text text default 'Nationwide Delivery Across Ghana · Free Birthday Gift Card on All Surprise Boxes',
  whatsapp_number text default '233553241877',
  usd_rate numeric default 15.2,
  gbp_rate numeric default 19.4,
  updated_at timestamptz default now()
);

insert into public.porshmens_settings (id) values (1) on conflict (id) do nothing;

-- 4. Enable Row Level Security (Public Read, Authenticated Admin Write)
alter table public.porshmens_products enable row level security;
alter table public.porshmens_reels enable row level security;
alter table public.porshmens_settings enable row level security;

create policy "Public read products" on public.porshmens_products for select using (true);
create policy "Admin write products" on public.porshmens_products for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "Public read reels" on public.porshmens_reels for select using (true);
create policy "Admin write reels" on public.porshmens_reels for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "Public read settings" on public.porshmens_settings for select using (true);
create policy "Admin write settings" on public.porshmens_settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- 5. Public Storage Bucket for Product Photos & TikTok Videos
insert into storage.buckets (id, name, public)
values ('porshmens-media', 'porshmens-media', true)
on conflict (id) do nothing;

create policy "Public view media" on storage.objects for select using (bucket_id = 'porshmens-media');
create policy "Admin upload media" on storage.objects for insert with check (bucket_id = 'porshmens-media' and auth.role() = 'authenticated');
create policy "Admin delete media" on storage.objects for delete using (bucket_id = 'porshmens-media' and auth.role() = 'authenticated');
