-- NÃO é do site Bueno: catálogo da Felpa Flora (outro projeto do mesmo dono). Exportado do banco em 19/12/2026.
-- Os itens e as regras da Felpa Flora ficam só no banco (não são do site Bueno); aqui vai só a estrutura.
create table if not exists public.felpaflora_catalogo (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  flores text,
  preco numeric not null,
  pagina int
);
alter table public.felpaflora_catalogo enable row level security;
