-- Fotos dos produtos passaram para o próprio site (imagens/produtos/*.webp). Exportado do banco em 19/12/2026.
-- Parte de estrutura: tabela privada com os endereços antigos.
create table if not exists public.fotos_reserva (id bigint primary key, foto text, salvo_em timestamptz not null default now());
alter table public.fotos_reserva enable row level security;
revoke all on public.fotos_reserva from anon, authenticated, public;
insert into public.fotos_reserva (id, foto) select id, foto from public.produtos where foto like 'http%' on conflict (id) do nothing;

update public.produtos
set foto = '/imagens/produtos/' || left(encode(extensions.digest(foto, 'sha1'), 'hex'), 12) || '.webp'
where foto like 'http%' and id not in (65,212,213,214,215,216,217,219,276,277,278,279)
  and id in (select id from public.fotos_reserva);

-- Parte de dados (lista das galerias de cada produto, coluna produtos.fotos): aplicada só no banco.
-- O conteúdo atual fica na cópia semanal (.github/workflows/backup.yml), não no repositório.
