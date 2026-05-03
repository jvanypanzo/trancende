-- Playlists, songs, and relationships schema (Supabase/Postgres)
-- Apply after 001_users.sql

-- 1) Songs/Tracks table.
create table if not exists public.songs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null,
  duration_ms integer not null,
  image_url text,
  plays integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint songs_title_not_blank_chk
    check (length(trim(title)) > 0),
  constraint songs_artist_not_blank_chk
    check (length(trim(artist)) > 0),
  constraint songs_duration_positive_chk
    check (duration_ms > 0)
);

create index if not exists idx_songs_title_artist
  on public.songs (lower(title), lower(artist));

-- 2) Playlists table.
create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  description text,
  image_url text,
  color_gradient text default 'from-blue-500', -- tailwind color class for gradient
  is_public boolean not null default false,
  songs_count integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint playlists_title_not_blank_chk
    check (length(trim(title)) > 0)
);

create index if not exists idx_playlists_owner_id
  on public.playlists (owner_id);

create index if not exists idx_playlists_is_public
  on public.playlists (is_public)
  where is_public = true;

-- 3) Playlist songs (many-to-many with order).
create table if not exists public.playlist_songs (
  id uuid primary key default gen_random_uuid(),
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  song_id uuid not null references public.songs(id) on delete cascade,
  position integer not null,
  added_at timestamptz not null default timezone('utc', now()),
  added_by_id uuid not null references public.users(id) on delete set null,

  constraint playlist_songs_unique_playlist_song
    unique (playlist_id, song_id),
  constraint playlist_songs_position_positive_chk
    check (position > 0)
);

create index if not exists idx_playlist_songs_playlist_id
  on public.playlist_songs (playlist_id, position);

create index if not exists idx_playlist_songs_song_id
  on public.playlist_songs (song_id);

-- 4) Playlist likes (users can like/save playlists).
create table if not exists public.playlist_likes (
  user_id uuid not null references public.users(id) on delete cascade,
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, playlist_id)
);

create index if not exists idx_playlist_likes_user_id
  on public.playlist_likes (user_id);

create index if not exists idx_playlist_likes_playlist_id
  on public.playlist_likes (playlist_id);

-- 5) Song likes (users can like individual songs).
create table if not exists public.song_likes (
  user_id uuid not null references public.users(id) on delete cascade,
  song_id uuid not null references public.songs(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, song_id)
);

create index if not exists idx_song_likes_user_id
  on public.song_likes (user_id);

create index if not exists idx_song_likes_song_id
  on public.song_likes (song_id);

-- 6) Auto-update updated_at for songs and playlists.
drop trigger if exists trg_songs_set_updated_at on public.songs;
create trigger trg_songs_set_updated_at
before update on public.songs
for each row
execute function public.set_updated_at();

drop trigger if exists trg_playlists_set_updated_at on public.playlists;
create trigger trg_playlists_set_updated_at
before update on public.playlists
for each row
execute function public.set_updated_at();

-- 7) Keep playlist song count in sync.
create or replace function public.handle_playlist_songs_insert()
returns trigger
language plpgsql
as $$
begin
  update public.playlists
  set songs_count = songs_count + 1
  where id = new.playlist_id;

  return new;
end;
$$;

create or replace function public.handle_playlist_songs_delete()
returns trigger
language plpgsql
as $$
begin
  update public.playlists
  set songs_count = greatest(songs_count - 1, 0)
  where id = old.playlist_id;

  return old;
end;
$$;

drop trigger if exists trg_playlist_songs_after_insert on public.playlist_songs;
create trigger trg_playlist_songs_after_insert
after insert on public.playlist_songs
for each row
execute function public.handle_playlist_songs_insert();

drop trigger if exists trg_playlist_songs_after_delete on public.playlist_songs;
create trigger trg_playlist_songs_after_delete
after delete on public.playlist_songs
for each row
execute function public.handle_playlist_songs_delete();

-- 8) Auto-increment song plays when added to a playlist or liked.
create or replace function public.increment_song_plays()
returns trigger
language plpgsql
as $$
begin
  update public.songs
  set plays = plays + 1
  where id = new.song_id;

  return new;
end;
$$;

drop trigger if exists trg_playlist_songs_increment_plays on public.playlist_songs;
create trigger trg_playlist_songs_increment_plays
after insert on public.playlist_songs
for each row
execute function public.increment_song_plays();

-- 9) Keep public_playlists_count in profiles in sync.
create or replace function public.handle_playlists_insert()
returns trigger
language plpgsql
as $$
begin
  if new.is_public then
    update public.profiles
    set public_playlists_count = public_playlists_count + 1
    where id = new.owner_id;
  end if;

  return new;
end;
$$;

create or replace function public.handle_playlists_update()
returns trigger
language plpgsql
as $$
begin
  -- If transitioning from private to public.
  if not old.is_public and new.is_public then
    update public.profiles
    set public_playlists_count = public_playlists_count + 1
    where id = new.owner_id;
  -- If transitioning from public to private.
  elsif old.is_public and not new.is_public then
    update public.profiles
    set public_playlists_count = greatest(public_playlists_count - 1, 0)
    where id = new.owner_id;
  end if;

  return new;
end;
$$;

create or replace function public.handle_playlists_delete()
returns trigger
language plpgsql
as $$
begin
  if old.is_public then
    update public.profiles
    set public_playlists_count = greatest(public_playlists_count - 1, 0)
    where id = old.owner_id;
  end if;

  return old;
end;
$$;

drop trigger if exists trg_playlists_after_insert on public.playlists;
create trigger trg_playlists_after_insert
after insert on public.playlists
for each row
execute function public.handle_playlists_insert();

drop trigger if exists trg_playlists_after_update on public.playlists;
create trigger trg_playlists_after_update
after update on public.playlists
for each row
execute function public.handle_playlists_update();

drop trigger if exists trg_playlists_after_delete on public.playlists;
create trigger trg_playlists_after_delete
after delete on public.playlists
for each row
execute function public.handle_playlists_delete();

-- 10) RLS policies.
alter table public.songs enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_songs enable row level security;
alter table public.playlist_likes enable row level security;
alter table public.song_likes enable row level security;

-- Songs are always readable.
drop policy if exists "songs_select_all" on public.songs;
create policy "songs_select_all"
  on public.songs
  for select
  to authenticated
  using (true);

-- Public playlists readable by all authenticated users.
drop policy if exists "playlists_select_public_or_own" on public.playlists;
create policy "playlists_select_public_or_own"
  on public.playlists
  for select
  to authenticated
  using (is_public or auth.uid() = owner_id);

-- Only playlist owner can insert playlists.
drop policy if exists "playlists_insert_own" on public.playlists;
create policy "playlists_insert_own"
  on public.playlists
  for insert
  to authenticated
  with check (auth.uid() = owner_id);

-- Only playlist owner can update their playlists.
drop policy if exists "playlists_update_own" on public.playlists;
create policy "playlists_update_own"
  on public.playlists
  for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Only playlist owner can delete their playlists.
drop policy if exists "playlists_delete_own" on public.playlists;
create policy "playlists_delete_own"
  on public.playlists
  for delete
  to authenticated
  using (auth.uid() = owner_id);

-- Playlist songs readable if playlist is readable.
drop policy if exists "playlist_songs_select_via_playlist" on public.playlist_songs;
create policy "playlist_songs_select_via_playlist"
  on public.playlist_songs
  for select
  to authenticated
  using (
    exists (select 1 from public.playlists p
      where p.id = playlist_id
        and (p.is_public or auth.uid() = p.owner_id))
  );

-- Only playlist owner can add/remove songs (insert/delete).
drop policy if exists "playlist_songs_insert_own_playlist" on public.playlist_songs;
create policy "playlist_songs_insert_own_playlist"
  on public.playlist_songs
  for insert
  to authenticated
  with check (
    exists (select 1 from public.playlists p
      where p.id = playlist_id and auth.uid() = p.owner_id)
  );

drop policy if exists "playlist_songs_delete_own_playlist" on public.playlist_songs;
create policy "playlist_songs_delete_own_playlist"
  on public.playlist_songs
  for delete
  to authenticated
  using (
    exists (select 1 from public.playlists p
      where p.id = playlist_id and auth.uid() = p.owner_id)
  );

-- Playlist likes readable by authenticated users.
drop policy if exists "playlist_likes_select_authenticated" on public.playlist_likes;
create policy "playlist_likes_select_authenticated"
  on public.playlist_likes
  for select
  to authenticated
  using (true);

-- Only a user can like a playlist as themselves.
drop policy if exists "playlist_likes_insert_own" on public.playlist_likes;
create policy "playlist_likes_insert_own"
  on public.playlist_likes
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Only a user can unlike their own playlists.
drop policy if exists "playlist_likes_delete_own" on public.playlist_likes;
create policy "playlist_likes_delete_own"
  on public.playlist_likes
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- Song likes readable by authenticated users.
drop policy if exists "song_likes_select_authenticated" on public.song_likes;
create policy "song_likes_select_authenticated"
  on public.song_likes
  for select
  to authenticated
  using (true);

-- Only a user can like a song as themselves.
drop policy if exists "song_likes_insert_own" on public.song_likes;
create policy "song_likes_insert_own"
  on public.song_likes
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Only a user can unlike their own songs.
drop policy if exists "song_likes_delete_own" on public.song_likes;
create policy "song_likes_delete_own"
  on public.song_likes
  for delete
  to authenticated
  using (auth.uid() = user_id);
