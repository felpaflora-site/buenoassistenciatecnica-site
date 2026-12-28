create table public.wa_mensagens (
  seq bigint generated always as identity primary key,
  id text not null unique, contato text not null,
  autor text not null check (autor in ('cliente','agente','loja')),
  texto text not null, criado_em timestamptz not null default now()
);
create index wa_mensagens_contato on public.wa_mensagens (contato, seq desc);
create index wa_mensagens_data on public.wa_mensagens (criado_em);
create table public.wa_pausas (contato text primary key, ate timestamptz not null, motivo text not null);
create table public.wa_config (unica boolean primary key default true check (unica), ligado boolean not null default true, texto text not null);
alter table public.wa_mensagens enable row level security;
alter table public.wa_pausas enable row level security;
alter table public.wa_config enable row level security;
revoke all on public.wa_mensagens, public.wa_pausas, public.wa_config from anon, authenticated;
grant all on public.wa_mensagens, public.wa_pausas, public.wa_config to service_role;
comment on table public.wa_mensagens is 'Agente do WhatsApp. Conversas de clientes. Não expor.';
comment on table public.wa_pausas is 'Agente do WhatsApp. Conversas em que uma pessoa assumiu.';
comment on table public.wa_config is 'Agente do WhatsApp. Informações da loja e botão de ligar/desligar.';
create function public.wa_respostas(p_contato text) returns table (hoje int, mes int)
language sql stable set search_path = '' as $$
  select count(*) filter (where contato = p_contato and criado_em >= date_trunc('day', now(), 'America/Sao_Paulo'))::int, count(*)::int
  from public.wa_mensagens where autor = 'agente' and criado_em >= date_trunc('month', now(), 'America/Sao_Paulo')
$$;
revoke all on function public.wa_respostas(text) from public, anon, authenticated;
grant execute on function public.wa_respostas(text) to service_role;
insert into public.wa_config (texto) values ('Bueno Assistência Técnica.
Serviços: manutenção de celular, computador e notebook.
Vendas: celulares, tablets, notebooks, caixas de som e smartwatches.
Orçamento de conserto: pergunte o aparelho, o modelo e o defeito, e passe para a equipe.
Endereço, horário, formas de pagamento, garantia e prazos: ainda não informados. Confirme com a equipe.');
