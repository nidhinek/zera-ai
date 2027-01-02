-- =====================================================================
-- Zera Collections — Supabase PostgreSQL Schema & Row Level Security
-- Run this entire script once in your Supabase Dashboard -> SQL Editor.
-- =====================================================================

-- 1. Admin Allowlist Table (controls who can access /admin & mutate data)
create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

-- IMPORTANT: Replace with your real Supabase Auth login email(s) before going live:
insert into public.admin_users (email)
values ('nidhinek001@gmail.com')
on conflict (email) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 2. Products Table
create table if not exists public.products (
  id text primary key,
  sku text unique not null,
  title text not null,
  category text not null check (category in ('Tops', 'Sarees', 'Maxis')),
  price integer not null check (price >= 0),
  discount_price integer check (discount_price is null or discount_price >= 0),
  sizes jsonb not null default '[]'::jsonb,
  stock integer not null default 0 check (stock >= 0),
  in_stock boolean not null default true,
  is_new_arrival boolean not null default false,
  is_featured boolean not null default false,
  images jsonb not null default '[]'::jsonb,
  colors jsonb not null default '[]'::jsonb,
  fabric text,
  work text,
  care text,
  description text,
  festive_tag text check (festive_tag is null or festive_tag in ('Onam', 'Eid', 'Christmas', 'Seasonal')),
  created_at timestamptz not null default now()
);

-- 3. Customer Orders Table
create table if not exists public.orders (
  id text primary key,
  customer_name text not null,
  phone text not null,
  city text not null default 'Meppayur',
  address text,
  source text not null default 'WhatsApp' check (source in ('WhatsApp', 'Razorpay')),
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Shipped', 'Delivered')),
  items jsonb not null default '[]'::jsonb,
  total integer not null check (total >= 0),
  note text,
  created_at_label text not null default 'Today, Just Now',
  created_at timestamptz not null default now()
);

-- 4. Hero Banners Table
create table if not exists public.banners (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  promo_code text not null default '',
  cta_label text not null default 'Explore Edit',
  image_url text not null,
  active boolean not null default true,
  theme text check (theme is null or theme in ('Onam', 'Eid', 'Christmas', 'Seasonal')),
  target_category text check (target_category is null or target_category in ('All', 'Tops', 'Sarees', 'Maxis', 'New Arrivals')),
  text_align text check (text_align is null or text_align in ('left', 'center')) default 'left',
  sort_order integer not null default 0,
  updated_at_label text not null default 'Updated Today',
  updated_at timestamptz not null default now()
);

-- 5. In-Store Advertisements Table
create table if not exists public.store_ads (
  id text primary key,
  kicker text not null default 'Boutique Feature',
  title text not null,
  description text not null default '',
  promo_code text not null default '',
  cta_label text not null default 'Shop Now',
  target_category text not null default 'New Arrivals' check (target_category in ('All', 'Tops', 'Sarees', 'Maxis', 'New Arrivals')),
  image_url text not null,
  placement text not null default 'mid-catalog' check (placement in ('mid-catalog', 'above-footer')),
  active boolean not null default true,
  updated_at_label text not null default 'Updated Today',
  updated_at timestamptz not null default now()
);

-- 6. Scheduled WhatsApp Broadcasts Table
create table if not exists public.broadcasts (
  id text primary key,
  product_ids jsonb not null default '[]'::jsonb,
  template text not null,
  target text not null check (target in ('WhatsApp Channel', 'VIP Customer Group')),
  schedule text not null check (schedule in ('Daily at 10:00 AM', 'On New Arrival')),
  active boolean not null default true,
  next_run_label text not null default 'Tomorrow · 10:00 AM',
  created_at_label text not null default 'Today',
  created_at timestamptz not null default now()
);

-- 7. Site Settings (Theme + Marketing/SEO IDs)
create table if not exists public.site_settings (
  id text primary key default 'default',
  brand_theme text not null default 'rose' check (brand_theme in ('rose', 'plum', 'terracotta', 'emerald')),
  meta_pixel_id text not null default '',
  ga4_id text not null default '',
  seo_title text not null default 'Zera Collections — Women''s Boutique in Meppayur, Kerala',
  seo_description text not null default 'Shop curated ladies tops, handloom Kerala kasavu sarees, and festive maxis from Zera Collections, Meppayur.',
  updated_at_label text not null default 'Saved Today',
  updated_at timestamptz not null default now()
);

-- =====================================================================
-- Row Level Security (RLS)
-- =====================================================================
alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.banners enable row level security;
alter table public.store_ads enable row level security;
alter table public.broadcasts enable row level security;
alter table public.site_settings enable row level security;

-- admin_users: admins can inspect own membership
drop policy if exists "admins read allowlist" on public.admin_users;
create policy "admins read allowlist" on public.admin_users
  for select using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- products: anyone can read storefront catalog; only admins can write
drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products
  for select using (true);

drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- orders: anyone can submit a new Pending WhatsApp order; only admins can read/update/delete
drop policy if exists "public create pending orders" on public.orders;
create policy "public create pending orders" on public.orders
  for insert with check (status = 'Pending' and source = 'WhatsApp');

drop policy if exists "admins manage orders" on public.orders;
create policy "admins manage orders" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

-- banners: anyone can read; only admins can write
drop policy if exists "public read banners" on public.banners;
create policy "public read banners" on public.banners
  for select using (true);

drop policy if exists "admins manage banners" on public.banners;
create policy "admins manage banners" on public.banners
  for all using (public.is_admin()) with check (public.is_admin());

-- store_ads: anyone can read; only admins can write
drop policy if exists "public read ads" on public.store_ads;
create policy "public read ads" on public.store_ads
  for select using (true);

drop policy if exists "admins manage ads" on public.store_ads;
create policy "admins manage ads" on public.store_ads
  for all using (public.is_admin()) with check (public.is_admin());

-- broadcasts: admin-only
drop policy if exists "admins manage broadcasts" on public.broadcasts;
create policy "admins manage broadcasts" on public.broadcasts
  for all using (public.is_admin()) with check (public.is_admin());

-- site_settings: public read for theme & SEO; only admins can update
drop policy if exists "public read site_settings" on public.site_settings;
create policy "public read site_settings" on public.site_settings
  for select using (true);

drop policy if exists "admins manage site_settings" on public.site_settings;
create policy "admins manage site_settings" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- =====================================================================
-- Initial Seed Data (safe to re-run)
-- =====================================================================
insert into public.site_settings (id, brand_theme, meta_pixel_id, ga4_id, seo_title, seo_description, updated_at_label)
values (
  'default',
  'rose',
  '',
  '',
  'Zera Collections — Women''s Boutique in Meppayur, Kerala',
  'Shop curated ladies tops, handloom Kerala kasavu sarees, and festive maxis from Zera Collections, Meppayur. Order directly on WhatsApp.',
  'Saved Today'
)
on conflict (id) do nothing;

insert into public.banners (id, title, subtitle, promo_code, cta_label, image_url, active, theme, target_category, text_align, sort_order, updated_at_label)
values
  ('ban-onam', 'Onam Kasavu & Gold Edit', 'Handloom ivory tissue sarees and subtle zari silhouettes curated in Meppayur.', 'ONAM15', 'Shop Sarees', '/src/assets/images/hero_onam_kasavu_1798646203929.jpg', true, 'Onam', 'Sarees', 'left', 0, 'Updated Today'),
  ('ban-eid', 'Eid Crescent Elegance', 'Flowing emerald georgette maxis and chanderi tunics designed for warm festive evenings.', 'EIDZERA', 'Explore Maxis', '/src/assets/images/hero_eid_emerald_1798646203384.jpg', true, 'Eid', 'Maxis', 'left', 1, 'Updated Today'),
  ('ban-christmas', 'Christmas Evening Collection', 'Rich wine mulberry silks, pine velvet drapes, and heirloom gold trims ready to ship.', 'XMAS10', 'Shop Festive Tops', '/src/assets/images/hero_christmas_festive_1798646203769.jpg', true, 'Christmas', 'Tops', 'left', 2, 'Updated Today')
on conflict (id) do nothing;

insert into public.store_ads (id, kicker, title, description, promo_code, cta_label, target_category, image_url, placement, active, updated_at_label)
values
  ('ad-gift-wrap', 'Complimentary Boutique Offer', 'Free Gift Wrapping & Matching Tassel Finishing', 'Every festive saree and maxi order above ₹2,999 arrives in our signature ivory gift box tied with a rose silk ribbon.', 'ZERAGIFT', 'Shop Festive Pieces', 'New Arrivals', '/src/assets/images/promo_festive_packaging_1798700958048.jpg', 'mid-catalog', true, 'Updated Today'),
  ('ad-meppayur-studio', 'Visit Our Meppayur Boutique', 'Private Bridal & Family Styling Appointments', 'Drop by Main Road, Meppayur to feel our pure silk drapes in person or reserve your family festive edit directly over WhatsApp.', 'STUDIO10', 'Browse Sarees', 'Sarees', '/src/assets/images/promo_blush_boutique_1798700959743.jpg', 'above-footer', true, 'Updated Today')
on conflict (id) do nothing;

insert into public.products (id, sku, title, category, price, discount_price, sizes, stock, in_stock, is_new_arrival, is_featured, images, colors, fabric, work, care, description, festive_tag)
values
  ('prod-101', 'ZC-SAR-101', 'Emerald Banarasi Zari Silk Saree', 'Sarees', 12990, 10890, '["Free Size"]'::jsonb, 6, true, true, true, '["/src/assets/images/saree_emerald_banarasi_1798181901371.jpg","/src/assets/images/banner_festive_silk_1798181906257.jpg"]'::jsonb, '[{"name":"Emerald Green","hex":"#064E3B"},{"name":"Antique Gold","hex":"#B8962E"}]'::jsonb, 'Pure Katan Banarasi Silk', 'Handwoven antique gold zari paisley border & pallu', 'Dry clean only. Store folded in soft muslin cloth.', 'A heirloom-grade emerald silk drape woven with classic floral buttas and an intricate antique zari pallu.', 'Eid'),
  ('prod-107', 'ZC-SAR-107', 'Malabar Kasavu Tissue Handloom Saree', 'Sarees', 6490, 5490, '["Free Size"]'::jsonb, 8, true, true, true, '["/src/assets/images/saree_kasavu_gold_1798646205327.jpg","/src/assets/images/hero_onam_kasavu_1798646203929.jpg"]'::jsonb, '[{"name":"Warm Ivory","hex":"#F3EBDD"},{"name":"Temple Gold","hex":"#D4AF37"}]'::jsonb, 'Cotton-Silk Tissue Handloom', 'Broad 4-inch antique kasavu zari temple border', 'Gentle dry clean. Iron on low reverse heat.', 'Woven especially for Kerala celebrations with a luminous tissue sheen and matching blouse piece.', 'Onam'),
  ('prod-102', 'ZC-SAR-104', 'Ivory Hand-Embroidered Organza Saree', 'Sarees', 8950, 7490, '["Free Size"]'::jsonb, 3, true, true, false, '["/src/assets/images/saree_ivory_organza_1798181901539.jpg"]'::jsonb, '[{"name":"Alabaster Ivory","hex":"#F6F2E9"},{"name":"Champagne Gold","hex":"#C7A961"}]'::jsonb, 'Pure Mulberry Silk Organza', 'Delicate floral zari & resham scalloped pallu embroidery', 'Dry clean only. Steam press gently.', 'Airy, translucent organza finished with fine botanical gold threadwork across the pleats and pallu.', 'Onam'),
  ('prod-103', 'ZC-MAX-202', 'Forest Georgette Zardozi Maxi Dress', 'Maxis', 6800, 5790, '["S","M","L","XL"]'::jsonb, 9, true, false, true, '["/src/assets/images/maxi_forest_anarkali_1798181902483.jpg"]'::jsonb, '[{"name":"Forest Emerald","hex":"#0B4635"},{"name":"Deep Pine","hex":"#14332A"}]'::jsonb, 'Soft Fox Georgette with Crepe Lining', 'Hand-stitched antique gold zardozi yoke & cuffs', 'Dry clean recommended. Do not wring.', 'Floor-length flared silhouette crafted for effortless festive movement with full inner lining.', 'Christmas'),
  ('prod-108', 'ZC-MAX-211', 'Ivory Chanderi Floral Festive Maxi', 'Maxis', 6250, 5290, '["S","M","L","XL","XXL"]'::jsonb, 7, true, true, true, '["/src/assets/images/maxi_ivory_chikankari_1798646205090.jpg"]'::jsonb, '[{"name":"Moonlight Ivory","hex":"#F4EFE4"},{"name":"Soft Sand","hex":"#DDD1B8"}]'::jsonb, 'Handloom Chanderi Silk-Cotton', 'Tonal botanical threadwork & subtle gold piping panels', 'Dry clean or gentle cold hand wash inside out.', 'Luminous kalidar panel maxi designed for graceful drapes at intimate gatherings across Kerala.', 'Eid'),
  ('prod-104', 'ZC-TOP-305', 'Antique Gold Silk Brocade Tunic', 'Tops', 3890, 3290, '["S","M","L","XL"]'::jsonb, 2, true, false, true, '["/src/assets/images/top_gold_brocade_1798181902391.jpg"]'::jsonb, '[{"name":"Ivory Gold","hex":"#DFC78B"},{"name":"Champagne","hex":"#EFE6D1"}]'::jsonb, 'Banarasi Silk Blend Brocade', 'Woven paisley brocade with antique brass buttons', 'Dry clean only. Cool iron on reverse.', 'Structured mandarin-collar festive tunic pairing smoothly with tailored trousers or silk palazzos.', 'Onam'),
  ('prod-105', 'ZC-TOP-308', 'Emerald Chanderi Zari Peplum Top', 'Tops', 3450, null, '["S","M","L","XL","XXL"]'::jsonb, 11, true, true, false, '["/src/assets/images/top_emerald_peplum_1798181904621.jpg"]'::jsonb, '[{"name":"Emerald","hex":"#064E3B"},{"name":"Jade Green","hex":"#1E6F57"}]'::jsonb, 'Pure Chanderi Silk with Cotton Lining', 'Delicate zari trim along V-neckline & sleeve cuffs', 'Dry clean recommended.', 'Tailored button-front peplum cut suited for humid coastal evenings.', 'Eid'),
  ('prod-109', 'ZC-TOP-314', 'Wine Mulberry Silk Zari Kurti Top', 'Tops', 4290, 3690, '["S","M","L","XL"]'::jsonb, 5, true, true, true, '["/src/assets/images/top_maroon_silk_kurti_1798646202901.jpg"]'::jsonb, '[{"name":"Deep Wine","hex":"#5D1625"},{"name":"Antique Gold","hex":"#C6A14A"}]'::jsonb, 'Mulberry Raw Silk', 'Intricate golden resham & zari placket embroidery', 'Dry clean only.', 'Rich burgundy silk kurti created for Christmas dinners and winter evenings.', 'Christmas')
on conflict (id) do nothing;
