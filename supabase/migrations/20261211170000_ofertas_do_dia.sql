-- Ofertas do dia: aparelhos postados no Instagram, mostrados no topo do site só no dia deles.
-- As fotos são as originais da pasta DD_MM do bucket instagram-midia (as artes ficam só no Instagram).
create table if not exists public.ofertas_dia (
  id uuid primary key default gen_random_uuid(),
  data date not null,
  ordem smallint not null check (ordem between 1 and 20),
  titulo text not null check (char_length(titulo) between 2 and 120),
  detalhes text[] not null default '{}',
  preco numeric(10,2) check (preco is null or preco > 0),
  selo text check (selo is null or char_length(selo) <= 30),
  foto_url text not null check (foto_url like 'https://qfsrexipmzuyoszusruf.supabase.co/storage/v1/object/public/instagram-midia/%'),
  criado_em timestamptz not null default now(),
  unique (data, ordem)
);

alter table public.ofertas_dia enable row level security;

-- O público só enxerga as ofertas de hoje (horário de Goiânia/Brasília); no dia seguinte elas somem sozinhas.
create policy "ofertas de hoje são públicas" on public.ofertas_dia
  for select to anon, authenticated
  using (data = (now() at time zone 'America/Sao_Paulo')::date);

revoke all on public.ofertas_dia from anon, authenticated;
grant select (id, data, ordem, titulo, detalhes, preco, selo, foto_url) on public.ofertas_dia to anon, authenticated;
