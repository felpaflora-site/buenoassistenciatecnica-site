-- NÃO é do site Bueno: músicas licenciadas para os vídeos do agendador do Instagram. Exportado do banco em 19/12/2026.
create table if not exists public.musicas (
  id uuid primary key default gen_random_uuid(),
  arquivo text not null unique,
  titulo text not null,
  autor text not null default 'Kevin MacLeod (incompetech.com)',
  licenca text not null default 'CC BY 4.0',
  credito text not null,
  clima text,
  duracao text,
  url text not null,
  aprovada boolean not null default false,
  criado_em timestamptz not null default now()
);
alter table public.musicas enable row level security;

insert into public.musicas (arquivo, titulo, credito, clima, duracao, url) values
('01-morning.mp3','Morning','Morning - Kevin MacLeod (incompetech.com) - CC BY 4.0','violão clássico, harpa e flautas; calma e delicada','2:33','https://qfsrexipmzuyoszusruf.supabase.co/storage/v1/object/public/instagram-midia/musicas/01-morning.mp3'),
('02-canon-in-d-harpas.mp3','Canon in D for Two Harps','Canon in D for Two Harps - Kevin MacLeod (incompetech.com) - CC BY 4.0','duas harpas; romântica, clima de casamento','5:40','https://qfsrexipmzuyoszusruf.supabase.co/storage/v1/object/public/instagram-midia/musicas/02-canon-in-d-harpas.mp3'),
('03-fretless.mp3','Fretless','Fretless - Kevin MacLeod (incompetech.com) - CC BY 4.0','violão, ukulele e caixinha de música; leve e otimista','5:36','https://qfsrexipmzuyoszusruf.supabase.co/storage/v1/object/public/instagram-midia/musicas/03-fretless.mp3'),
('04-daily-beetle.mp3','Daily Beetle','Daily Beetle - Kevin MacLeod (incompetech.com) - CC BY 4.0','ukulele, marimba e piano de brinquedo; artesanal e fofa','5:17','https://qfsrexipmzuyoszusruf.supabase.co/storage/v1/object/public/instagram-midia/musicas/04-daily-beetle.mp3'),
('05-rainbows.mp3','Rainbows','Rainbows - Kevin MacLeod (incompetech.com) - CC BY 4.0','marimba, ukulele e cello; colorida e alegre','3:39','https://qfsrexipmzuyoszusruf.supabase.co/storage/v1/object/public/instagram-midia/musicas/05-rainbows.mp3'),
('06-carpe-diem.mp3','Carpe Diem','Carpe Diem - Kevin MacLeod (incompetech.com) - CC BY 4.0','clarinete, ukulele e flauta; animada e ensolarada','4:55','https://qfsrexipmzuyoszusruf.supabase.co/storage/v1/object/public/instagram-midia/musicas/06-carpe-diem.mp3')
on conflict (arquivo) do nothing;
