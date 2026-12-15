-- O painel admin.html foi removido do site (pedido do dono em 15/12/2026).
-- Produtos, preços e fotos passam a ser mantidos só pelo Claude, direto no banco (papel de serviço).
-- Ninguém mais altera dados pelo login do site: nenhuma permissão de escrita para contas logadas.
-- Nenhum dado é apagado: produtos, interesses, fotos e a tabela admins continuam como estão.

-- Produtos: visitantes e contas logadas só leem os produtos ativos.
drop policy if exists "admin insere produtos" on public.produtos;
drop policy if exists "admin altera produtos" on public.produtos;
drop policy if exists "admin remove produtos" on public.produtos;
drop policy if exists "vitrine publica le produtos ativos" on public.produtos;
create policy "vitrine publica le produtos ativos" on public.produtos
  for select to anon, authenticated using (ativo);
revoke all on public.produtos from authenticated;
grant select (id, categoria, nome, info, preco_venda, em_estoque, ativo, mais_vendido, foto, ordem, tipo)
  on public.produtos to authenticated;

-- Interesses (cliques e contatos de clientes): o site só registra; ninguém lê pela internet.
drop policy if exists "admin le interesses" on public.interesses;
drop policy if exists "admin remove interesses" on public.interesses;
revoke all on public.interesses from authenticated;
grant insert on public.interesses to authenticated;

-- Tabela de administradores: não fica mais visível pela API.
drop policy if exists "usuario ve o proprio registro de admin" on public.admins;
revoke all on public.admins from anon, authenticated;

-- Fotos (Storage): continuam públicas para leitura; envio/alteração/remoção só pelo papel de serviço.
drop policy if exists "admin envia fotos" on storage.objects;
drop policy if exists "admin altera fotos" on storage.objects;
drop policy if exists "admin remove fotos" on storage.objects;

-- A função de administrador não é mais usada por nenhuma regra.
revoke execute on function privado.is_admin() from public, anon, authenticated;
