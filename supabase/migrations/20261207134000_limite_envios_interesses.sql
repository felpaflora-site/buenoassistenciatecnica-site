create or replace function privado.limitar_interesses() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.tipo = 'contato' then
    if (select count(*) from public.interesses where tipo = 'contato' and telefone = new.telefone and criado_em > now() - interval '1 hour') >= 3
       or (select count(*) from public.interesses where tipo = 'contato' and criado_em > now() - interval '10 minutes') >= 30 then
      raise exception 'Muitos envios. Tente de novo mais tarde.' using errcode = 'P0001';
    end if;
  elsif (select count(*) from public.interesses where tipo = 'clique' and criado_em > now() - interval '1 minute') >= 300 then
    return null;
  end if;
  return new;
end $$;
revoke all on function privado.limitar_interesses() from public, anon, authenticated;
create trigger interesses_limite before insert on public.interesses for each row execute function privado.limitar_interesses();
create index if not exists interesses_criado_em_idx on public.interesses (criado_em desc);
