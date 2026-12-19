-- Itens aprovados pelo dono na auditoria jurídica (19/12/2026).

-- 1) Registro do consentimento do formulário "Não achou o que procura?" (LGPD, art. 8º):
--    data e hora vêm do banco (não do navegador) e a versão do texto vem do site (VERSAO_CONSENTIMENTO em js/vitrine.js).
alter table public.interesses
  add column if not exists consentimento_em timestamptz,
  add column if not exists consentimento_versao text;
alter table public.interesses drop constraint if exists interesses_consentimento_versao_tamanho;
alter table public.interesses add constraint interesses_consentimento_versao_tamanho
  check (consentimento_versao is null or char_length(consentimento_versao) <= 40);
grant insert (consentimento_versao) on public.interesses to anon, authenticated;

create or replace function privado.registrar_consentimento() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.tipo = 'contato' then
    new.consentimento_em := now();
    new.consentimento_versao := coalesce(nullif(btrim(new.consentimento_versao), ''), 'contato-v1');
  else
    new.consentimento_em := null;
    new.consentimento_versao := null;
  end if;
  return new;
end $$;
revoke all on function privado.registrar_consentimento() from public, anon, authenticated;

drop trigger if exists interesses_consentimento on public.interesses;
create trigger interesses_consentimento before insert on public.interesses
  for each row execute function privado.registrar_consentimento();

comment on column public.interesses.consentimento_em is 'Data e hora (do banco) em que a pessoa marcou a autorização do formulário de contato.';
comment on column public.interesses.consentimento_versao is 'Versão do texto de autorização que a pessoa viu (VERSAO_CONSENTIMENTO em js/vitrine.js).';

-- 2) Prazos de guarda: contatos 6 meses, cliques 12 meses. Tarefa diária às 06:30 UTC (03:30 em Goiânia).
create or replace function privado.apagar_dados_antigos() returns void
language sql security definer set search_path = '' as $$
  delete from public.interesses where tipo = 'contato' and criado_em < now() - interval '6 months';
  delete from public.interesses where tipo = 'clique'  and criado_em < now() - interval '12 months';
$$;
revoke all on function privado.apagar_dados_antigos() from public, anon, authenticated;
select cron.schedule('apagar-dados-antigos', '30 6 * * *', $$select privado.apagar_dados_antigos()$$);

-- 3) Tabela admins (do painel removido em 15/12/2026) e a função que a lia: não servem mais.
drop function if exists privado.is_admin();
drop table if exists public.admins;

-- 4) Tabelas de outros projetos no mesmo banco: ficam, só com o registro de quem usa cada uma.
comment on table public.felpaflora_catalogo is 'NÃO é do site Bueno. Catálogo de flores da Felpa Flora (outro projeto do mesmo dono). Não apagar, não expor ao público.';
comment on table public.instagram_config   is 'NÃO é do site Bueno. Configuração do agendador de posts no Instagram (contas bueno e felpaflora), usado pela tarefa instagram-publicar via pg_net. Não apagar, não expor.';
comment on table public.posts_instagram    is 'NÃO é do site Bueno. Fila de posts do agendador do Instagram (contas bueno e felpaflora). Não apagar, não expor.';
comment on table public.musicas            is 'NÃO é do site Bueno. Músicas licenciadas para os vídeos do agendador do Instagram. Não apagar, não expor.';
