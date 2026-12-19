-- NÃO é do site Bueno: agendador de posts do Instagram. Exportado do banco em 19/12/2026.
create table if not exists public.instagram_config (
  chave text primary key,
  valor text not null,
  atualizado_em timestamptz not null default now()
);
alter table public.instagram_config enable row level security;
insert into public.instagram_config (chave, valor) values ('ig_user_id', '2007735283944164')
on conflict (chave) do update set valor = excluded.valor, atualizado_em = now();
