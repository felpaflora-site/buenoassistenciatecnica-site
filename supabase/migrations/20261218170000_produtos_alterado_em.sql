-- Data da última mudança que o cliente vê (para o lastmod do sitemap).
-- Não muda quando só a ordem da vitrine é recalculada. preco_venda é coluna gerada: compara as colunas de origem.
alter table public.produtos add column if not exists alterado_em timestamptz not null default now();
update public.produtos set alterado_em = coalesce(atualizado_em, criado_em, now());

create or replace function privado.tocar_alterado_em() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (new.nome, new.info, new.preco_atacado, new.preco_fixo, new.acrescimo, new.preco_anterior, new.em_estoque, new.ativo, new.foto, new.fotos, new.categoria, new.tipo)
     is distinct from
     (old.nome, old.info, old.preco_atacado, old.preco_fixo, old.acrescimo, old.preco_anterior, old.em_estoque, old.ativo, old.foto, old.fotos, old.categoria, old.tipo) then
    new.alterado_em := now();
  end if;
  return new;
end $$;

drop trigger if exists produtos_alterado_em on public.produtos;
create trigger produtos_alterado_em before update on public.produtos
  for each row execute function privado.tocar_alterado_em();

grant select (alterado_em) on public.produtos to anon, authenticated;
