-- NÃO é do site Bueno: agendador de posts do Instagram (mesmo banco). Exportado do banco em 19/12/2026.
create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists public.posts_instagram (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('FEED','REELS','STORIES')),
  midia_tipo text not null check (midia_tipo in ('IMAGEM','VIDEO')),
  midia_url text not null,
  legenda text,
  publicar_em timestamptz not null,
  status text not null default 'agendado'
    check (status in ('agendado','processando','publicado','erro','cancelado')),
  container_id text,
  media_id text,
  permalink text,
  erro text,
  tentativas int not null default 0,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  publicado_em timestamptz,
  constraint reels_e_video check (tipo <> 'REELS' or midia_tipo = 'VIDEO')
);
create index if not exists posts_instagram_fila on public.posts_instagram (status, publicar_em);
alter table public.posts_instagram enable row level security;
-- sem policies: só o service_role (função) e o painel acessam

insert into storage.buckets (id, name, public)
values ('instagram-midia', 'instagram-midia', true)
on conflict (id) do nothing;

-- segredo interno para o cron chamar a função (gerado aqui, nunca sai do banco)
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'ig_cron_secret') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'), 'ig_cron_secret', 'Segredo do cron do agendador do Instagram');
  end if;
end $$;

create or replace function public.ig_verificar_segredo(segredo text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'ig_cron_secret' and decrypted_secret = segredo);
$$;
revoke all on function public.ig_verificar_segredo(text) from public, anon, authenticated;
grant execute on function public.ig_verificar_segredo(text) to service_role;
