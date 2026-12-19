-- Reorganiza a vitrine: produtos com preço do menor para o maior; sem preço no fim (mantendo a ordem relativa anterior).
-- Os "mais vendidos" continuam no topo porque o site os coloca antes de tudo.
create or replace function privado.reordenar_vitrine()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.produtos p
     set ordem = r.n * 10
    from (
      select id, row_number() over (order by (preco_venda is null), preco_venda, ordem, id) as n
      from public.produtos
    ) r
   where p.id = r.id
     and p.ordem <> r.n * 10;
  return null;
end;
$$;
revoke all on function privado.reordenar_vitrine() from public, anon, authenticated;

create trigger produtos_reordenar_por_preco
after insert or delete or update of preco_atacado, tipo on public.produtos
for each statement execute function privado.reordenar_vitrine();

-- Aplica agora
update public.produtos set preco_atacado = preco_atacado where id = (select min(id) from public.produtos);
