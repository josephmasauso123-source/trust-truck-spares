-- Trust Truck Spares: optional truck and goods brands on products
-- Run once in Supabase SQL Editor after the Goods Brands table exists.

alter table public.tts_products
  alter column brand_id drop not null;

alter table public.tts_products
  add column if not exists goods_brand_id uuid;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'tts_products_goods_brand_id_fkey'
      and conrelid = 'public.tts_products'::regclass
  ) then
    alter table public.tts_products
      add constraint tts_products_goods_brand_id_fkey
      foreign key (goods_brand_id)
      references public.tts_goods_brands(id)
      on delete set null;
  end if;
end $$;

create index if not exists tts_products_goods_brand_id_idx
  on public.tts_products(goods_brand_id);

-- Preserve the existing public view and append the related goods brand name.
create or replace view public.tts_public_products_with_goods_brand as
select
  public_products.*,
  goods_brands.name as goods_brand
from public.tts_public_products as public_products
left join public.tts_products as products
  on products.id = public_products.id
left join public.tts_goods_brands as goods_brands
  on goods_brands.id = products.goods_brand_id;

grant select on public.tts_public_products_with_goods_brand to anon, authenticated;

-- Category remains required. Truck Brand and Goods Brand are both optional.
