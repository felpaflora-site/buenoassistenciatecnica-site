-- NÃO é do site Bueno: agendador de posts do Instagram. Exportado do banco em 19/12/2026.
alter table public.posts_instagram add column if not exists conta text not null default 'bueno';
alter table public.posts_instagram add constraint posts_instagram_conta_chk check (conta in ('bueno','felpaflora'));
create index if not exists posts_instagram_conta_idx on public.posts_instagram (conta, status, publicar_em);
insert into public.instagram_config (chave, valor) values ('felpaflora_ig_user_id', '17841449234625454');

create or replace function public.ig_chamar_conta(acao text, conta text)
 returns bigint
 language sql
 security definer
 set search_path to ''
as $function$
  select net.http_post(
    url := 'https://qfsrexipmzuyoszusruf.supabase.co/functions/v1/instagram-publicar',
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='ig_cron_secret')
    ),
    body := jsonb_build_object('acao', acao, 'conta', conta),
    timeout_milliseconds := 120000
  );
$function$;
revoke all on function public.ig_chamar_conta(text,text) from public, anon, authenticated;
