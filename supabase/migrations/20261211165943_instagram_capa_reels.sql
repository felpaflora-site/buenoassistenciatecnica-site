-- NÃO é do site Bueno: agendador de posts do Instagram. Exportado do banco em 19/12/2026.
alter table public.posts_instagram add column if not exists capa_url text;
