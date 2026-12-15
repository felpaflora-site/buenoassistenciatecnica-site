-- Já aplicada no banco em 15/12/2026.
-- Tabelas usadas só por rotinas do servidor (service role). O RLS já bloqueava a API pública,
-- mas as permissões incluíam TRUNCATE (que o RLS não cobre). Remove tudo do público.
revoke all on public.instagram_config, public.posts_instagram, public.musicas, public.felpaflora_catalogo from anon, authenticated;
-- Tabelas novas não nascem mais abertas ao público: conceda só o que o site usar.
alter default privileges in schema public revoke all on tables from anon, authenticated;
