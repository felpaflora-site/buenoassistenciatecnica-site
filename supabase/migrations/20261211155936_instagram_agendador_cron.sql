-- NÃO é do site Bueno: agendador de posts do Instagram. Exportado do banco em 19/12/2026.
create or replace function public.ig_chamar(acao text default 'processar')
returns bigint
language sql
security definer
set search_path = ''
as $$
  select net.http_post(
    url := 'https://qfsrexipmzuyoszusruf.supabase.co/functions/v1/instagram-publicar',
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='ig_cron_secret')
    ),
    body := jsonb_build_object('acao', acao),
    timeout_milliseconds := 120000
  );
$$;
revoke all on function public.ig_chamar(text) from public, anon, authenticated;

select cron.schedule('instagram-publicar', '*/5 * * * *', $$select public.ig_chamar('processar')$$);
