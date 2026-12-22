-- Trust Truck Spares: editable homepage About Us promotion
create table if not exists public.tts_homepage_content (
  id text primary key default 'homepage' check (id = 'homepage'),
  about_eyebrow text not null default 'ABOUT TRUST TRUCK SPARES',
  about_title text not null default 'More than 12 years built on trust.',
  about_description text not null default 'Based in Lusaka, we supply quality heavy-duty truck spare parts, helping businesses keep their vehicles moving with dependable components and customer-focused service.',
  years_stat text not null default '12+',
  brands_stat text not null default '8',
  products_stat text not null default '80+',
  updated_at timestamptz not null default now()
);
alter table public.tts_homepage_content enable row level security;
drop policy if exists "Public can read homepage content" on public.tts_homepage_content;
create policy "Public can read homepage content" on public.tts_homepage_content for select to anon, authenticated using (true);
drop policy if exists "TTS admins manage homepage content" on public.tts_homepage_content;
create policy "TTS admins manage homepage content" on public.tts_homepage_content for all to authenticated using (public.tts_is_admin()) with check (public.tts_is_admin());
grant select on public.tts_homepage_content to anon, authenticated;
grant insert, update, delete on public.tts_homepage_content to authenticated;
insert into public.tts_homepage_content (id) values ('homepage') on conflict (id) do nothing;
