create table if not exists public.tts_site_contact_settings (
  id text primary key default 'main' check (id = 'main'),
  whatsapp_number text not null default '260978616468',
  phone_number text not null default '+260978616468',
  enquiry_email text not null default 'trustspares@live.com',
  company_address text not null default 'Plot 8486 Lumumba Road, Lusaka, Zambia',
  updated_at timestamptz not null default now()
);

alter table public.tts_site_contact_settings enable row level security;

drop policy if exists "Public can read site contact settings"
on public.tts_site_contact_settings;
create policy "Public can read site contact settings"
on public.tts_site_contact_settings
for select to anon, authenticated using (true);

drop policy if exists "TTS admins manage site contact settings"
on public.tts_site_contact_settings;
create policy "TTS admins manage site contact settings"
on public.tts_site_contact_settings
for all to authenticated
using (public.tts_is_admin())
with check (public.tts_is_admin());

grant select on public.tts_site_contact_settings to anon, authenticated;
grant insert, update, delete on public.tts_site_contact_settings to authenticated;

insert into public.tts_site_contact_settings (id)
values ('main')
on conflict (id) do nothing;
