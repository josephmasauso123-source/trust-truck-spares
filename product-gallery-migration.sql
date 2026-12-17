-- Trust Truck Spares: product gallery metadata and public gallery view
-- Run in Supabase SQL Editor. Existing image URLs and product records remain intact.
ALTER TABLE public.tts_product_images
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS description text;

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

-- Allow active products with no truck brand while retaining active-brand filtering.
create or replace view public.tts_public_products as
select
  p.id,
  p.name,
  p.slug,
  p.part_number,
  p.description,
  case when p.show_price then p.price else null::numeric end as price,
  p.show_price,
  p.availability,
  p.image_url,
  b.name as brand,
  b.slug as brand_slug,
  c.name as category,
  c.slug as category_slug,
  p.is_featured
from public.tts_products p
left join public.tts_brands b on b.id = p.brand_id
join public.tts_categories c on c.id = p.category_id
where p.is_active = true
  and (p.brand_id is null or b.is_active = true)
  and c.is_active = true;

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
  select jsonb_agg(
    jsonb_build_object(
      'image_url', image.image_url,
      'title', image.title,
      'description', image.description
    )
    order by image.sort_order, image.created_at
  ) as images
  from public.tts_product_images as image
  where image.product_id = public_products.id
) as gallery on true;

grant select on public.tts_public_products to anon, authenticated;
grant select on public.tts_public_products_with_goods_brand to anon, authenticated;
