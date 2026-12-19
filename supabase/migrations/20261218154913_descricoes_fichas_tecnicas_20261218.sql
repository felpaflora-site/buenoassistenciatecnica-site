-- Só dados: fichas técnicas (coluna produtos.info) de celulares, tablets e smartwatches, aplicadas no banco em 18/12/2026.
-- O texto antigo foi guardado na tabela privada info_reserva. O conteúdo fica na cópia semanal
-- (.github/workflows/backup.yml), não no repositório. Estrutura da tabela de reserva:
create table if not exists public.info_reserva (id bigint primary key, info text, salvo_em timestamptz default now());
alter table public.info_reserva enable row level security;
revoke all on public.info_reserva from anon, authenticated, public;
