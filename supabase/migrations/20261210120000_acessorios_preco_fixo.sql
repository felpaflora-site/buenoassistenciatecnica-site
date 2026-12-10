-- Categoria Acessórios, preço fixo (não muda com listas) e acréscimo por produto
alter table public.produtos drop constraint produtos_categoria_check;
alter table public.produtos add constraint produtos_categoria_check check (categoria = any (array['xiaomi','poco','realme','samsung','motorola-tablets','outras','teclado','smartwatch','audio','notebooks','acessorios']));
alter table public.produtos drop constraint produtos_tipo_check;
alter table public.produtos add constraint produtos_tipo_check check (tipo = any (array['celular','boombox','relogio','teclado','notebook','acessorio']));
alter table public.produtos add column preco_fixo numeric(10,2) check (preco_fixo is null or preco_fixo > 0);
alter table public.produtos add column acrescimo integer check (acrescimo is null or (acrescimo >= 0 and acrescimo <= 1000));
alter table public.produtos alter column preco_venda set expression as (
  case
    when preco_fixo is not null then preco_fixo
    when preco_atacado is null or preco_atacado <= 0 then null
    else preco_atacado + coalesce(acrescimo, case tipo
      when 'boombox' then 150 when 'relogio' then 100 when 'teclado' then 80 when 'acessorio' then 20 else 200 end)::numeric
  end);
grant select (preco_fixo, acrescimo), insert (preco_fixo, acrescimo), update (preco_fixo, acrescimo) on public.produtos to authenticated;
