-- Duas fotos sem fundo por aparelho (frente e verso), usadas no giro 3D.
alter table public.produtos add column if not exists foto_frente text, add column if not exists foto_verso text;
grant select (foto_frente, foto_verso) on public.produtos to anon, authenticated;
