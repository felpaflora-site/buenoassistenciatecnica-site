-- Agente Backend (19/12/2026), item 8 aprovado pelo dono: o site não tem mais login (painel removido em 15/12).
-- Apaga a conta antiga do painel e bloqueia qualquer cadastro novo.
delete from auth.users;

create or replace function privado.bloquear_cadastro()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Cadastro desativado: o site da Bueno não tem contas de login.' using errcode = 'P0001';
end $$;
revoke all on function privado.bloquear_cadastro() from public, anon, authenticated;

drop trigger if exists bloquear_cadastro on auth.users;
create trigger bloquear_cadastro before insert on auth.users
  for each row execute function privado.bloquear_cadastro();
