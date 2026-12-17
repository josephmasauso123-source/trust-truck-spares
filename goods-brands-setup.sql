-- Trust Truck Spares: separate Goods Brands
-- Run once in Supabase SQL Editor.

create table if not exists public.tts_goods_brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists tts_goods_brands_name_lower_uidx
  on public.tts_goods_brands (lower(name));

alter table public.tts_goods_brands enable row level security;

drop policy if exists "Public can view goods brands" on public.tts_goods_brands;
create policy "Public can view goods brands"
  on public.tts_goods_brands
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage goods brands" on public.tts_goods_brands;
create policy "Admins can manage goods brands"
  on public.tts_goods_brands
  for all
  to authenticated
  using (public.tts_is_admin())
  with check (public.tts_is_admin());

grant select on public.tts_goods_brands to anon, authenticated;
grant insert, update, delete on public.tts_goods_brands to authenticated;
