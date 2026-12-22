-- Aplicada no banco em 19/12/2026 (exportada para o repositório em 22/12/2026).
create or replace function privado.departamento_de(tipo text, categoria text, nome text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when tipo = 'teclado' or categoria = 'teclado' then null
    when categoria = 'acessorios' or tipo = 'acessorio' then null
    when categoria = 'notebooks' or tipo = 'notebook' then 'notebooks'
    when categoria = 'smartwatch' or tipo = 'relogio' then 'smartwatches'
    when categoria = 'audio' or tipo = 'boombox' then 'caixas-de-som'
    when categoria = 'tablets' or nome ~* '^tablet\M' then 'tablets'
    else 'celulares' end
$$;
