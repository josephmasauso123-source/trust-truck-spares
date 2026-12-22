-- Trust Truck Spares: parent products and product options
-- Run this migration in Supabase SQL Editor before using the new admin controls.
-- Existing products remain main products because parent_product_id defaults to NULL.

ALTER TABLE public.tts_products
  ADD COLUMN IF NOT EXISTS parent_product_id UUID
  REFERENCES public.tts_products(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS tts_products_parent_product_idx
  ON public.tts_products(parent_product_id);

ALTER TABLE public.tts_products
  DROP CONSTRAINT IF EXISTS tts_products_not_own_parent;

ALTER TABLE public.tts_products
  ADD CONSTRAINT tts_products_not_own_parent
  CHECK (parent_product_id IS NULL OR parent_product_id <> id);

-- Public catalogue view: only top-level products appear in the main catalogue.
CREATE OR REPLACE VIEW public.tts_public_main_products AS
SELECT v.*
FROM public.tts_public_products_with_goods_brand AS v
JOIN public.tts_products AS p ON p.id = v.id
WHERE p.parent_product_id IS NULL;

-- Public child options are displayed on their selected parent product page.
CREATE OR REPLACE VIEW public.tts_public_product_variants AS
SELECT v.*, p.parent_product_id
FROM public.tts_public_products_with_goods_brand AS v
JOIN public.tts_products AS p ON p.id = v.id
WHERE p.parent_product_id IS NOT NULL
  AND p.is_active = TRUE;

GRANT SELECT ON public.tts_public_main_products TO anon, authenticated;
GRANT SELECT ON public.tts_public_product_variants TO anon, authenticated;

COMMENT ON COLUMN public.tts_products.parent_product_id IS
'Optional parent product ID. NULL means this is a main catalogue product; otherwise it is a selectable option/variant.';
