-- NÃO é do site Bueno: agendador de posts do Instagram. Exportado do banco em 19/12/2026.
insert into public.instagram_config (chave, valor) values
  ('horarios', '08:00,10:00,13:00,15:00,17:00'),
  ('fila_inicio', '2026-12-12')
on conflict (chave) do update set valor = excluded.valor, atualizado_em = now();

-- Próximo horário livre da grade (fuso de São Paulo), a partir de amanhã.
-- Um horário conta como ocupado se já tiver um post de FEED/REELS ativo nele.
create or replace function public.ig_proximo_horario()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  horarios text[];
  inicio date;
  dia date;
  h text;
  slot timestamptz;
begin
  select string_to_array(valor, ',') into horarios from public.instagram_config where chave = 'horarios';
  select greatest(valor::date, (now() at time zone 'America/Sao_Paulo')::date) into inicio
    from public.instagram_config where chave = 'fila_inicio';
  for i in 0..365 loop
    dia := inicio + i;
    foreach h in array horarios loop
      slot := (dia::text || ' ' || h)::timestamp at time zone 'America/Sao_Paulo';
      if slot > now() + interval '5 minutes' and not exists (
        select 1 from public.posts_instagram p
        where p.publicar_em = slot and p.tipo in ('FEED','REELS')
          and p.status in ('agendado','processando','publicado')
      ) then
        return slot;
      end if;
    end loop;
  end loop;
  return null;
end $$;
revoke all on function public.ig_proximo_horario() from public, anon, authenticated;
