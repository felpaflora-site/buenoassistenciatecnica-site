-- Grant only what the site uses; RLS policies stay as they are.
revoke all on public.admins     from anon, authenticated;
revoke all on public.interesses from anon, authenticated;
revoke all on public.produtos   from anon, authenticated;

grant select on public.admins to authenticated;
grant insert on public.interesses to anon, authenticated;
grant select, delete on public.interesses to authenticated;
grant select, insert, update, delete on public.produtos to authenticated;
-- Visitors cannot read preco_atacado (wholesale cost).
grant select (id, categoria, nome, info, preco_venda, em_estoque, ativo, mais_vendido, foto, ordem)
  on public.produtos to anon;

-- A contact needs a non-empty name and phone.
drop policy "visitante registra interesse" on public.interesses;
create policy "visitante registra interesse" on public.interesses
  for insert to anon, authenticated
  with check (
    (tipo = 'clique' and nome is null and telefone is null and mensagem is null)
    or (tipo = 'contato' and char_length(btrim(coalesce(nome,''))) > 0
                         and char_length(btrim(coalesce(telefone,''))) > 0)
  );
