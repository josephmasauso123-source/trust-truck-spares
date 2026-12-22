-- Trust Truck Spares: send an email notification after each new enquiry.
-- Configure the Vault secrets and deploy the notify-enquiry Edge Function before enabling this trigger.
-- Required Vault secret names: project_url, secret_key, enquiry_webhook_secret.

create extension if not exists pg_net with schema extensions;

create or replace function public.tts_notify_new_enquiry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project_url text;
  v_secret_key text;
  v_webhook_secret text;
  v_recipient text;
  v_product_name text;
begin
  select decrypted_secret into v_project_url
  from vault.decrypted_secrets where name = 'project_url' limit 1;

  select decrypted_secret into v_secret_key
  from vault.decrypted_secrets where name = 'secret_key' limit 1;

  select decrypted_secret into v_webhook_secret
  from vault.decrypted_secrets where name = 'enquiry_webhook_secret' limit 1;

  select enquiry_email into v_recipient
  from public.tts_site_contact_settings where id = 'main' limit 1;

  select name into v_product_name
  from public.tts_products where id = new.product_id limit 1;

  if coalesce(v_project_url, '') = '' or
     coalesce(v_secret_key, '') = '' or
     coalesce(v_webhook_secret, '') = '' or
     coalesce(v_recipient, '') = '' then
    raise warning 'TTS enquiry email notification skipped: required Vault or contact settings are missing.';
    return new;
  end if;

  perform net.http_post(
    url := rtrim(v_project_url, '/') || '/functions/v1/notify-enquiry',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', v_secret_key,
      'x-enquiry-webhook-secret', v_webhook_secret
    ),
    body := jsonb_build_object(
      'type', 'INSERT',
      'table', 'tts_enquiries',
      'record', to_jsonb(new),
      'recipient_email', v_recipient,
      'product_name', coalesce(v_product_name, 'Not specified')
    ),
    timeout_milliseconds := 5000
  );

  return new;
end;
$$;

drop trigger if exists tts_new_enquiry_email_notification
on public.tts_enquiries;

create trigger tts_new_enquiry_email_notification
after insert on public.tts_enquiries
for each row execute function public.tts_notify_new_enquiry();
