-- Add external track support to songs table
-- This migration allows storing both internal songs and external tracks (e.g., from Deezer)

alter table if exists public.songs
  add column if not exists external_id text,
  add column if not exists external_source text default 'internal', -- 'internal', 'deezer', etc
  add column if not exists audio_url text;

-- Create index for external tracks
create index if not exists idx_songs_external_source_id
  on public.songs (external_source, external_id)
  where external_source != 'internal';

-- Ensure uniqueness: either internal OR external, not both
alter table public.songs
  add constraint songs_internal_or_external_chk
    check (
      (external_source = 'internal' and external_id is null) or
      (external_source != 'internal' and external_id is not null)
    );
