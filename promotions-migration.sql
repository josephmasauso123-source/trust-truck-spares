CREATE TABLE IF NOT EXISTS public.tts_promotion_settings (
 id text PRIMARY KEY DEFAULT 'main' CHECK (id='main'),
 enabled boolean NOT NULL DEFAULT false,
 updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.tts_promotion_settings(id,enabled) VALUES('main',false) ON CONFLICT(id) DO NOTHING;
CREATE TABLE IF NOT EXISTS public.tts_product_promotions (
 product_id uuid PRIMARY KEY REFERENCES public.tts_products(id) ON DELETE CASCADE,
 discount_percent numeric(5,2) NOT NULL CHECK(discount_percent>0 AND discount_percent<=99.99),
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.tts_promotion_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tts_product_promotions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "TTS admins manage promotion settings" ON public.tts_promotion_settings;
CREATE POLICY "TTS admins manage promotion settings" ON public.tts_promotion_settings FOR ALL TO authenticated USING(public.tts_is_admin()) WITH CHECK(public.tts_is_admin());
DROP POLICY IF EXISTS "TTS admins manage product promotions" ON public.tts_product_promotions;
CREATE POLICY "TTS admins manage product promotions" ON public.tts_product_promotions FOR ALL TO authenticated USING(public.tts_is_admin()) WITH CHECK(public.tts_is_admin());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.tts_promotion_settings TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.tts_product_promotions TO authenticated;
CREATE OR REPLACE VIEW public.tts_public_active_promotions AS
SELECT p.id,p.name,p.part_number,p.brand,p.goods_brand,p.category,p.description,p.image_url,p.price AS original_price,p.show_price,p.availability,
 promo.discount_percent,round((p.price*(1-promo.discount_percent/100.0))::numeric,2) AS promotional_price
FROM public.tts_public_products_with_goods_brand p
JOIN public.tts_product_promotions promo ON promo.product_id=p.id
JOIN public.tts_promotion_settings settings ON settings.id='main' AND settings.enabled=true
WHERE p.is_active=true;
GRANT SELECT ON public.tts_public_active_promotions TO anon,authenticated;
