create table privado.fotos_2412 as select id, foto_frente, foto_verso from public.produtos;
alter table privado.fotos_2412 enable row level security;
revoke all on privado.fotos_2412 from anon, authenticated;
