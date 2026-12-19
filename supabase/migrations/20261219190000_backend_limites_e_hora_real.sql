-- Agente Backend (19/12/2026), itens 1, 4, 5, 11 e 14 aprovados pelo dono.
-- 1) A hora dos cliques/contatos é sempre a do banco (o visitante não escolhe mais a data).
-- 4) Limite de contatos por pessoa (IP), além do limite por telefone.
-- 5) Um clique por pessoa por produto por dia; picos de robô são descartados.
-- 11) Departamento do produto calculado num lugar só (coluna produtos.departamento), usado pelo site e pelo "Mais procurado".
-- 14) Função do "Mais procurado" com search_path vazio.

-- ---------- 1) Visitante só grava os campos do formulário/clique ----------
revoke insert on public.interesses from anon, authenticated;
grant insert (tipo, produto_id, produto_nome, nome, telefone, mensagem, consentimento_versao)
  on public.interesses to anon, authenticated;

-- ---------- 4/5) Registro curto dos envios por pessoa ----------
-- Guarda só um código (hash) do IP com sal secreto que muda todo dia: não dá para voltar ao IP.
-- Apagado depois de 2 dias (rotina apagar_dados_antigos).
create table if not exists privado.limites (
  chave text not null,
  tipo text not null,
  produto_id bigint,
  criado_em timestamptz not null default now()
);
create index if not exists limites_chave_idx on privado.limites (chave, tipo, criado_em);
alter table privado.limites enable row level security;
revoke all on privado.limites from public, anon, authenticated;

create table if not exists privado.segredos (nome text primary key, valor text not null);
alter table privado.segredos enable row level security;
revoke all on privado.segredos from public, anon, authenticated;
insert into privado.segredos (nome, valor)
values ('sal_limites', encode(extensions.gen_random_bytes(32), 'hex'))
on conflict (nome) do nothing;

create or replace function privado.limitar_interesses()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  ip text;
  v_chave text;
  hoje timestamptz := date_trunc('day', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo';
begin
  new.criado_em := now(); -- hora real, sempre

  -- IP de quem enviou (primeiro endereço de x-forwarded-for, repassado pela API do Supabase)
  ip := btrim(split_part(coalesce(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ''), ',', 1));
  if ip <> '' then
    v_chave := encode(extensions.digest(ip || '|' || (select valor from privado.segredos where nome = 'sal_limites') || '|' || hoje::date::text, 'sha256'), 'hex');
  end if;

  if new.tipo = 'contato' then
    if (v_chave is not null and (select count(*) from privado.limites l
          where l.chave = v_chave and l.tipo = 'contato' and l.criado_em > now() - interval '1 hour') >= 3)
       or (select count(*) from public.interesses where tipo = 'contato' and telefone = new.telefone and criado_em > now() - interval '1 hour') >= 3
       or (select count(*) from public.interesses where tipo = 'contato' and criado_em > now() - interval '10 minutes') >= 60 then
      raise exception 'Muitos envios. Tente de novo mais tarde.' using errcode = 'P0001';
    end if;
    if v_chave is not null then
      insert into privado.limites (chave, tipo) values (v_chave, 'contato');
    end if;
    return new;
  end if;

  -- clique
  if v_chave is not null then
    -- mesmo produto, mesma pessoa, mesmo dia: já contado
    if exists (select 1 from privado.limites l where l.chave = v_chave and l.tipo = 'clique'
                 and l.produto_id is not distinct from new.produto_id and l.criado_em >= hoje) then
      return null;
    end if;
    -- mais de 30 cliques no dia vindos da mesma pessoa: robô
    if (select count(*) from privado.limites l where l.chave = v_chave and l.tipo = 'clique' and l.criado_em >= hoje) >= 30 then
      return null;
    end if;
    insert into privado.limites (chave, tipo, produto_id) values (v_chave, 'clique', new.produto_id);
  end if;
  if (select count(*) from public.interesses where tipo = 'clique' and criado_em > now() - interval '1 minute') >= 300 then
    return null; -- pico anormal: descarta sem dar erro
  end if;
  return new;
end $$;
revoke all on function privado.limitar_interesses() from public, anon, authenticated;

create or replace function privado.apagar_dados_antigos()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.interesses where tipo = 'contato' and criado_em < now() - interval '6 months';
  delete from public.interesses where tipo = 'clique'  and criado_em < now() - interval '12 months';
  delete from privado.limites where criado_em < now() - interval '2 days';
$$;
revoke all on function privado.apagar_dados_antigos() from public, anon, authenticated;

-- ---------- 11) Departamento num lugar só ----------
-- Mesma regra que o site usava em js/catalogo.js (departamentoDe). Teclado e acessórios ficam fora (null).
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
    when nome ~* '^tablet\M' then 'tablets'
    else 'celulares' end
$$;

alter table public.produtos
  add column if not exists departamento text generated always as (privado.departamento_de(tipo, categoria, nome)) stored;
grant select (departamento) on public.produtos to anon, authenticated;

-- ---------- 5/11/14) "Mais procurado" ----------
-- Cada clique guardado já é de uma pessoa diferente por dia (ver limitar_interesses).
create or replace function public.atualizar_mais_procurados()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  with cliques as (
    select i.produto_id id, count(*) n from public.interesses i
    where i.tipo = 'clique' and i.produto_id is not null and i.criado_em > now() - interval '30 days'
    group by 1 having count(*) >= 2
  ), rank as (
    select p.id, row_number() over (partition by p.departamento order by c.n desc, p.id) r
    from public.produtos p join cliques c on c.id = p.id
    where p.ativo and coalesce(p.em_estoque, true) and p.departamento is not null
  )
  update public.produtos p set mais_vendido = case when r.r <= 3 then r.r else null end
  from (select p2.id, rank.r from public.produtos p2 left join rank on rank.id = p2.id) r
  where p.id = r.id and p.mais_vendido is distinct from (case when r.r <= 3 then r.r else null end);
end $$;
revoke all on function public.atualizar_mais_procurados() from public, anon, authenticated;
