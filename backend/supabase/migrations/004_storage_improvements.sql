-- Storage enhancements for songs and playlists
-- Adds file fields and improves data structure
-- Apply after 003_chat_and_messages.sql

-- 1) Extend songs table with file and metadata fields
alter table public.songs add column if not exists file_url text;
alter table public.songs add column if not exists file_size integer; -- in bytes
alter table public.songs add column if not exists mime_type text default 'audio/mpeg';
alter table public.songs add column if not exists genre text;
alter table public.songs add column if not exists album text;
alter table public.songs add column if not exists year integer;
alter table public.songs add column if not exists is_public boolean not null default true;
alter table public.songs add column if not exists uploader_id uuid references public.users(id) on delete cascade;

-- 2) Improve playlists table
alter table public.playlists add column if not exists background_image_url text;
alter table public.playlists add column if not exists is_collaborative boolean not null default false;
alter table public.playlists add column if not exists likes_count integer not null default 0;

-- 3) Create storage buckets metadata table
create table if not exists public.storage_uploads (
  id uuid primary key default gen_random_uuid(),
  uploader_id uuid not null references public.users(id) on delete cascade,
  bucket_name text not null,
  file_path text not null,
  file_name text not null,
  file_size integer not null,
  mime_type text not null,
  content_hash text,
  metadata jsonb,
  is_public boolean not null default false,
  status text check (status in ('uploading', 'completed', 'failed', 'deleted')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  
  constraint storage_uploads_unique_path unique (bucket_name, file_path)
);

create index if not exists idx_storage_uploads_uploader_id on public.storage_uploads (uploader_id);
create index if not exists idx_storage_uploads_bucket_name on public.storage_uploads (bucket_name);
create index if not exists idx_storage_uploads_status on public.storage_uploads (status);
create index if not exists idx_storage_uploads_created_at on public.storage_uploads (created_at);

-- 4) Create folders table (for organizing playlists)
create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users(id) on delete cascade,
  parent_folder_id uuid references public.folders(id) on delete cascade,
  name text not null,
  description text,
  image_url text,
  is_public boolean not null default false,
  playlists_count integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  
  constraint folders_name_not_blank_chk check (length(trim(name)) > 0)
);

create index if not exists idx_folders_owner_id on public.folders (owner_id);
create index if not exists idx_folders_parent_folder_id on public.folders (parent_folder_id);

-- 5) Create folder_playlists junction table
create table if not exists public.folder_playlists (
  folder_id uuid not null references public.folders(id) on delete cascade,
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  position integer not null,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (folder_id, playlist_id),
  
  constraint folder_playlists_position_positive_chk check (position > 0)
);

create index if not exists idx_folder_playlists_folder_id on public.folder_playlists (folder_id, position);

-- 6) Add triggers for storage_uploads
drop trigger if exists trg_storage_uploads_set_updated_at on public.storage_uploads;
create trigger trg_storage_uploads_set_updated_at
before update on public.storage_uploads
for each row
execute function public.set_updated_at();

drop trigger if exists trg_folders_set_updated_at on public.folders;
create trigger trg_folders_set_updated_at
before update on public.folders
for each row
execute function public.set_updated_at();

-- 7) Add triggers to count folder playlists
create or replace function public.handle_folder_playlists_insert()
returns trigger
language plpgsql
as $$
begin
  update public.folders
  set playlists_count = playlists_count + 1
  where id = new.folder_id;

  return new;
end;
$$;

create or replace function public.handle_folder_playlists_delete()
returns trigger
language plpgsql
as $$
begin
  update public.folders
  set playlists_count = greatest(playlists_count - 1, 0)
  where id = old.folder_id;

  return old;
end;
$$;

drop trigger if exists trg_folder_playlists_after_insert on public.folder_playlists;
create trigger trg_folder_playlists_after_insert
after insert on public.folder_playlists
for each row
execute function public.handle_folder_playlists_insert();

drop trigger if exists trg_folder_playlists_after_delete on public.folder_playlists;
create trigger trg_folder_playlists_after_delete
after delete on public.folder_playlists
for each row
execute function public.handle_folder_playlists_delete();

-- 8) Add RLS (Row Level Security) policies for storage_uploads
alter table public.storage_uploads enable row level security;

create policy "Users can view their own uploads"
  on public.storage_uploads for select
  using (auth.uid()::uuid = uploader_id);

create policy "Users can insert their own uploads"
  on public.storage_uploads for insert
  with check (auth.uid()::uuid = uploader_id);

create policy "Users can update their own uploads"
  on public.storage_uploads for update
  using (auth.uid()::uuid = uploader_id)
  with check (auth.uid()::uuid = uploader_id);

create policy "Users can delete their own uploads"
  on public.storage_uploads for delete
  using (auth.uid()::uuid = uploader_id);

-- 9) Add RLS for folders
alter table public.folders enable row level security;

create policy "Users can view public folders and own folders"
  on public.folders for select
  using (is_public = true or auth.uid()::uuid = owner_id);

create policy "Users can create folders"
  on public.folders for insert
  with check (auth.uid()::uuid = owner_id);

create policy "Users can update own folders"
  on public.folders for update
  using (auth.uid()::uuid = owner_id)
  with check (auth.uid()::uuid = owner_id);

create policy "Users can delete own folders"
  on public.folders for delete
  using (auth.uid()::uuid = owner_id);
