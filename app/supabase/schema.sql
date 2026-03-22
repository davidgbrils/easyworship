-- Ekstensi UUID
create extension if not exists "pgcrypto";

-- Tabel lagu
create table if not exists songs (
  id bigserial primary key,
  judul text not null,
  lirik text not null,
  kategori text not null,
  created_at timestamptz not null default now()
);

-- Tabel Alkitab
create table if not exists bible (
  id bigserial primary key,
  kitab text not null,
  pasal int not null,
  ayat int not null,
  isi text not null
);

create index if not exists idx_bible_kitab_pasal_ayat on bible(kitab, pasal, ayat);
create index if not exists idx_bible_isi on bible using gin(to_tsvector('simple', isi));

-- Tabel slide
create table if not exists slides (
  id bigserial primary key,
  title text not null,
  content text not null,
  type text not null,
  order_index int not null default 0,
  template_id text,
  background text,
  stage_text text,
  created_at timestamptz not null default now()
);

-- Tabel media metadata
create table if not exists media_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null,
  url text not null,
  bucket_name text not null default 'media',
  created_at timestamptz not null default now()
);

-- RLS aktif
alter table songs enable row level security;
alter table bible enable row level security;
alter table slides enable row level security;
alter table media_items enable row level security;

-- Policy minimal untuk user login
drop policy if exists "songs_read" on songs;
create policy "songs_read" on songs for select using (auth.role() = 'authenticated');
drop policy if exists "songs_write" on songs;
create policy "songs_write" on songs for all using (auth.role() = 'authenticated');

drop policy if exists "bible_read" on bible;
create policy "bible_read" on bible for select using (auth.role() = 'authenticated');

drop policy if exists "slides_read" on slides;
create policy "slides_read" on slides for select using (auth.role() = 'authenticated');
drop policy if exists "slides_write" on slides;
create policy "slides_write" on slides for all using (auth.role() = 'authenticated');

drop policy if exists "media_read" on media_items;
create policy "media_read" on media_items for select using (auth.role() = 'authenticated');
drop policy if exists "media_write" on media_items;
create policy "media_write" on media_items for all using (auth.role() = 'authenticated');

-- Bucket storage media (jalankan via dashboard atau SQL editor jika tersedia)
-- insert into storage.buckets (id, name, public) values ('media', 'media', true)
-- on conflict (id) do nothing;
