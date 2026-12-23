-- Trust Truck Spares: administrator-managed page backgrounds and brand logos
create table if not exists public.tts_site_appearance (
 page_key text primary key,
 background_url text,
 logo_url text,
 updated_at timestamptz not null default now(),
 constraint tts_site_appearance_page_key_length check (char_length(page_key) between 1 and 160)
);
alter table public.tts_site_appearance enable row level security;
drop policy if exists "Public can read site appearance" on public.tts_site_appearance;
create policy "Public can read site appearance" on public.tts_site_appearance for select to anon,authenticated using (true);
drop policy if exists "TTS admins manage site appearance" on public.tts_site_appearance;
create policy "TTS admins manage site appearance" on public.tts_site_appearance for all to authenticated using (public.tts_is_admin()) with check (public.tts_is_admin());
grant select on public.tts_site_appearance to anon,authenticated;
grant insert,update,delete on public.tts_site_appearance to authenticated;
insert into public.tts_site_appearance(page_key) values
('home'),('contact'),('products'),('goods-brands'),('truck-models'),('product-detail'),('about')
on conflict(page_key) do nothing;
