-- Só conta como administrador quem entrou com a verificação em duas etapas (aal2).
-- Aplicar DEPOIS que o painel com a tela de verificação estiver publicado e o admin tiver cadastrado o aplicativo.
create or replace function privado.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2'
     and exists (
       select 1 from public.admins a
       where a.email = lower(coalesce((select auth.jwt()) ->> 'email', ''))
     );
$$;
