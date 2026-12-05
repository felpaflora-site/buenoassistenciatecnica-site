-- Administradores do painel (por e-mail do login)
create table public.admins (
  email text primary key check (email = lower(email))
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create policy "admins veem a lista de admins" on public.admins
  for select to authenticated using ((select public.is_admin()));

-- Produtos da vitrine
create table public.produtos (
  id bigint generated always as identity primary key,
  categoria text not null check (categoria in ('xiaomi','poco','realme','samsung','motorola-tablets','outras','teclado','smartwatch','audio')),
  nome text not null check (char_length(nome) between 1 and 120),
  info text not null default '' check (char_length(info) <= 200),
  tipo text not null default 'celular' check (tipo in ('celular','boombox','relogio','teclado')),
  preco_atacado numeric(10,2) check (preco_atacado is null or preco_atacado >= 0),
  preco_venda numeric(10,2) generated always as (
    case
      when preco_atacado is null or preco_atacado <= 0 then null
      else preco_atacado + case tipo when 'boombox' then 150 when 'relogio' then 100 when 'teclado' then 80 else 200 end
    end
  ) stored,
  em_estoque boolean not null default true,
  ativo boolean not null default true,
  mais_vendido smallint check (mais_vendido between 1 and 9),
  foto text check (foto is null or char_length(foto) <= 1000),
  ordem integer not null default 0,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index produtos_categoria_ordem_idx on public.produtos (categoria, ordem);
alter table public.produtos enable row level security;

create policy "vitrine publica le produtos ativos" on public.produtos
  for select to anon, authenticated using (ativo or (select public.is_admin()));
create policy "admin insere produtos" on public.produtos
  for insert to authenticated with check ((select public.is_admin()));
create policy "admin altera produtos" on public.produtos
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin remove produtos" on public.produtos
  for delete to authenticated using ((select public.is_admin()));

create or replace function public.tocar_atualizado_em()
returns trigger language plpgsql set search_path = '' as $$
begin new.atualizado_em = now(); return new; end; $$;
create trigger produtos_atualizado_em before update on public.produtos
  for each row execute function public.tocar_atualizado_em();

-- Interesses: cliques no WhatsApp e contatos deixados no site
create table public.interesses (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  tipo text not null check (tipo in ('clique','contato')),
  produto_id bigint references public.produtos(id) on delete set null,
  produto_nome text check (char_length(produto_nome) <= 120),
  nome text check (char_length(nome) <= 80),
  telefone text check (char_length(telefone) <= 30),
  mensagem text check (char_length(mensagem) <= 500),
  constraint contato_tem_dados check (tipo = 'clique' or (nome is not null and telefone is not null))
);
create index interesses_criado_em_idx on public.interesses (criado_em desc);
create index interesses_produto_id_idx on public.interesses (produto_id);
alter table public.interesses enable row level security;

create policy "visitante registra interesse" on public.interesses
  for insert to anon, authenticated with check (
    (tipo = 'clique' and nome is null and telefone is null and mensagem is null)
    or (tipo = 'contato')
  );
create policy "admin le interesses" on public.interesses
  for select to authenticated using ((select public.is_admin()));
create policy "admin remove interesses" on public.interesses
  for delete to authenticated using ((select public.is_admin()));

grant select on public.produtos to anon, authenticated;
grant insert, update, delete on public.produtos to authenticated;
grant insert on public.interesses to anon, authenticated;
grant select, delete on public.interesses to authenticated;
grant select on public.admins to authenticated;

-- Fotos dos produtos (leitura pública, envio só por admin)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "admin envia fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'fotos' and (select public.is_admin()));
create policy "admin altera fotos" on storage.objects
  for update to authenticated using (bucket_id = 'fotos' and (select public.is_admin()));
create policy "admin remove fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'fotos' and (select public.is_admin()));

-- O e-mail real do admin foi omitido deste arquivo porque o repositório é público.
-- Ele já está cadastrado no banco. Para recriar o banco do zero, troque o marcador
-- pelo e-mail (em minúsculas) antes de rodar.
insert into public.admins (email) values ('<email-do-admin>');
