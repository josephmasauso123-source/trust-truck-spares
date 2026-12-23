-- Allow verified Trust Truck Spares administrators to upload site appearance images.
-- Uploads are isolated to the appearance/ folder in the existing tts-products bucket.
drop policy if exists "TTS admins upload appearance images" on storage.objects;

create policy "TTS admins upload appearance images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'tts-products'
  and (storage.foldername(name))[1] = 'appearance'
  and public.tts_is_admin()
);
