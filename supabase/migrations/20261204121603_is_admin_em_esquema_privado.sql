create schema if not exists privado;
revoke all on schema privado from public;
grant usage on schema privado to anon, authenticated;

create or replace function privado.is_admin()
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
revoke all on function privado.is_admin() from public;
grant execute on function privado.is_admin() to anon, authenticated;

-- Recria as políticas apontando para a função privada
drop policy "admins veem a lista de admins" on public.admins;
create policy "usuario ve o proprio registro de admin" on public.admins
  for select to authenticated using (email = lower(coalesce((select auth.jwt()) ->> 'email', '')));

drop policy "vitrine publica le produtos ativos" on public.produtos;
drop policy "admin insere produtos" on public.produtos;
drop policy "admin altera produtos" on public.produtos;
drop policy "admin remove produtos" on public.produtos;
create policy "vitrine publica le produtos ativos" on public.produtos
  for select to anon, authenticated using (ativo or (select privado.is_admin()));
create policy "admin insere produtos" on public.produtos
  for insert to authenticated with check ((select privado.is_admin()));
create policy "admin altera produtos" on public.produtos
  for update to authenticated using ((select privado.is_admin())) with check ((select privado.is_admin()));
create policy "admin remove produtos" on public.produtos
  for delete to authenticated using ((select privado.is_admin()));

drop policy "admin le interesses" on public.interesses;
drop policy "admin remove interesses" on public.interesses;
create policy "admin le interesses" on public.interesses
  for select to authenticated using ((select privado.is_admin()));
create policy "admin remove interesses" on public.interesses
  for delete to authenticated using ((select privado.is_admin()));

drop policy "admin envia fotos" on storage.objects;
drop policy "admin altera fotos" on storage.objects;
drop policy "admin remove fotos" on storage.objects;
create policy "admin envia fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'fotos' and (select privado.is_admin()));
create policy "admin altera fotos" on storage.objects
  for update to authenticated using (bucket_id = 'fotos' and (select privado.is_admin()));
create policy "admin remove fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'fotos' and (select privado.is_admin()));

drop function public.is_admin();
