alter table public.produtos drop constraint produtos_categoria_check;
alter table public.produtos add constraint produtos_categoria_check check (categoria = any (array['xiaomi','poco','realme','samsung','motorola','apple','hotwav','tablets','motorola-tablets','outras','teclado','smartwatch','audio','notebooks','acessorios']));
update public.produtos set categoria = case
  when nome ilike 'tablet %' then 'tablets'
  when nome ilike 'apple iphone%' then 'apple'
  when nome ilike 'hotwav%' then 'hotwav'
  when nome ilike 'motorola%' or nome ilike 'moto %' then 'motorola'
  else categoria end
where categoria in ('outras','motorola-tablets');
