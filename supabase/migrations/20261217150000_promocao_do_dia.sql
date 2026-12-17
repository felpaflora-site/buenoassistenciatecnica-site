-- Promoção do dia: guarda o preço de venda anterior quando uma lista nova baixa o preço.
-- Produto com preco_anterior maior que preco_venda aparece na aba "Promoção do dia" com o valor antigo riscado.
alter table public.produtos add column if not exists preco_anterior numeric
  check (preco_anterior is null or preco_anterior > 0);
comment on column public.produtos.preco_anterior is 'Preço de venda antes da última lista; se maior que preco_venda, o produto aparece na Promoção do dia';
-- Até quando a oferta vale (ex.: meia-noite de Brasília); depois disso some da aba sozinha
alter table public.produtos add column if not exists promocao_ate timestamptz;
-- Leitura pública só desta coluna (a tabela usa permissão por coluna)
grant select (preco_anterior, promocao_ate) on public.produtos to anon, authenticated;
