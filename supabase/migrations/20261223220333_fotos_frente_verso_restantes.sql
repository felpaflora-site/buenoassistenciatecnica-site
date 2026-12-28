create table if not exists privado.fotos_2312c as select id, foto_frente, foto_verso from public.produtos where id in (1,8,9,18,55,56,70,71,90,92,171,93,94,97,98,100,101,102,103,104,160,162,163,167,172,190,194,195,196,199,206,270,271,291,292,293,294);
alter table privado.fotos_2312c enable row level security;
