-- Pedido do dono (18/12/2026): ocultar todos os preços até a lista nova; valores guardados em precos_reserva (privada).
create table if not exists public.precos_reserva (
  id bigint primary key,
  preco_atacado numeric,
  preco_anterior numeric,
  promocao_ate timestamptz,
  salvo_em timestamptz not null default now()
);
alter table public.precos_reserva enable row level security;
revoke all on public.precos_reserva from anon, authenticated, public;
insert into public.precos_reserva (id, preco_atacado, preco_anterior, promocao_ate)
  select id, preco_atacado, preco_anterior, promocao_ate from public.produtos
  on conflict (id) do update set preco_atacado = excluded.preco_atacado, preco_anterior = excluded.preco_anterior, promocao_ate = excluded.promocao_ate, salvo_em = now();
update public.produtos set preco_atacado = null, preco_anterior = null, promocao_ate = null where preco_atacado is not null or preco_anterior is not null;
