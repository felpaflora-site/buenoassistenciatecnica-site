alter table public.produtos drop constraint produtos_info_check;
alter table public.produtos add constraint produtos_info_check check (char_length(info) <= 400);
