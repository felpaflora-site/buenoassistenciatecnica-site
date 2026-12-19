alter table public.produtos add column if not exists fotos text[] not null default '{}';
grant select (fotos) on public.produtos to anon, authenticated;

create or replace function public.atualizar_mais_procurados() returns void
language plpgsql security definer set search_path = public as $$
begin
  with dep as (
    select p.id,
      case when p.tipo='teclado' or p.categoria='teclado' then null
           when p.categoria='acessorios' or p.tipo='acessorio' then 'acessorios'
           when p.categoria='notebooks' or p.tipo='notebook' then 'notebooks'
           when p.categoria='smartwatch' or p.tipo='relogio' then 'smartwatches'
           when p.categoria='audio' or p.tipo='boombox' then 'caixas-de-som'
           when p.nome ~* '^tablet' then 'tablets' else 'celulares' end as d
    from produtos p where p.ativo and coalesce(p.em_estoque, true)
  ), cliques as (
    select i.produto_id id, count(*) n from interesses i
    where i.tipo='clique' and i.produto_id is not null and i.criado_em > now() - interval '30 days'
    group by 1 having count(*) >= 2
  ), rank as (
    select dep.id, row_number() over (partition by dep.d order by c.n desc, dep.id) r
    from dep join cliques c using (id) where dep.d is not null
  )
  update produtos p set mais_vendido = case when r.r <= 3 then r.r else null end
  from (select p2.id, rank.r from produtos p2 left join rank using (id)) r
  where p.id = r.id and p.mais_vendido is distinct from (case when r.r <= 3 then r.r else null end);
end $$;
revoke all on function public.atualizar_mais_procurados() from public, anon, authenticated;
