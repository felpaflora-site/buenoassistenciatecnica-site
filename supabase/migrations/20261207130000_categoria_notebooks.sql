alter table produtos drop constraint produtos_categoria_check;
alter table produtos add constraint produtos_categoria_check check (categoria = any (array['xiaomi','poco','realme','samsung','motorola-tablets','outras','teclado','smartwatch','audio','notebooks']));
alter table produtos drop constraint produtos_tipo_check;
alter table produtos add constraint produtos_tipo_check check (tipo = any (array['celular','boombox','relogio','teclado','notebook']));
