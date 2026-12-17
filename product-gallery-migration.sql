-- Trust Truck Spares: multiple product pictures and public gallery view
-- Run once in Supabase SQL Editor. Existing image_url values remain intact.

create table if not exists public.tts_product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.tts_products(id) on delete cascade,
  image_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists tts_product_images_product_sort_idx
  on public.tts_product_images(product_id, sort_order, created_at);

alter table public.tts_product_images enable row level security;

drop policy if exists "Public can view product gallery images" on public.tts_product_images;
create policy "Public can view product gallery images"
  on public.tts_product_images for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage product gallery images" on public.tts_product_images;
create policy "Admins can manage product gallery images"
  on public.tts_product_images for all
  to authenticated
  using (public.tts_is_admin())
  with check (public.tts_is_admin());

grant select on public.tts_product_images to anon, authenticated;
grant insert, update, delete on public.tts_product_images to authenticated;

create or replace view public.tts_public_products_with_goods_brand as
select
  public_products.*,
  goods_brands.name as goods_brand,
  coalesce(gallery.images, '[]'::jsonb) as product_images
from public.tts_public_products as public_products
left join public.tts_products as source_products
  on source_products.id = public_products.id
left join public.tts_goods_brands as goods_brands
  on goods_brands.id = source_products.goods_brand_id
left join lateral (
  select jsonb_agg(image.image_url order by image.sort_order, image.created_at) as images
  from public.tts_product_images as image
  where image.product_id = public_products.id
) as gallery on true;

grant select on public.tts_public_products_with_goods_brand to anon, authenticated;
