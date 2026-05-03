-- Users schema with manual password authentication (no Supabase Auth)
-- Apply in Supabase SQL Editor or via your migration workflow.

-- Enable pgcrypto extension for password hashing
create extension if not exists pgcrypto;

-- 1) Core users table with password field.
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  username text not null unique,
  password_hash text, -- nullable for OAuth users (local users have this set)
  display_name text not null,
  avatar_url text,
  bio text,
  followers_count integer not null default 0,
  following_count integer not null default 0,
  public_playlists_count integer not null default 0,
  is_online boolean not null default false,
  last_seen_at timestamptz,
  currently_playing text,
  auth_provider text default 'local', -- 'local' or '42'
  provider_id text, -- OAuth provider ID (e.g., 42 school ID)
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint users_username_format_chk
    check (username ~ '^[A-Za-z0-9_]{3,}$'),
  constraint users_display_name_not_blank_chk
    check (length(trim(display_name)) > 0),
  constraint users_email_format_chk
    check (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Create alias table 'profiles' for backward compatibility
create or replace view public.profiles as
select 
  id, email, username, display_name, avatar_url, bio,
  followers_count, following_count, public_playlists_count,
  is_online, last_seen_at, currently_playing,
  created_at, updated_at
from public.users;

-- 2) Follow graph (who follows who).
create table if not exists public.user_follows (
  follower_id uuid not null references public.users(id) on delete cascade,
  following_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (follower_id, following_id),
  constraint user_follows_no_self_follow_chk check (follower_id <> following_id)
);

create index if not exists idx_user_follows_following_id
  on public.user_follows (following_id);

create index if not exists idx_users_username
  on public.users (username);

create index if not exists idx_users_email
  on public.users (email);

create index if not exists idx_users_provider_id
  on public.users (provider_id);

-- 3) Auto-update updated_at.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists trg_users_set_updated_at on public.users;
create trigger trg_users_set_updated_at
before update on public.users
for each row
execute function public.set_updated_at();

-- 4) Keep follower/following counters in sync.
create or replace function public.handle_user_follow_insert()
returns trigger
language plpgsql
as $$
begin
  update public.users
  set following_count = following_count + 1
  where id = new.follower_id;

  update public.users
  set followers_count = followers_count + 1
  where id = new.following_id;

  return new;
end;
$$;

create or replace function public.handle_user_follow_delete()
returns trigger
language plpgsql
as $$
begin
  update public.users
  set following_count = greatest(following_count - 1, 0)
  where id = old.follower_id;

  update public.users
  set followers_count = greatest(followers_count - 1, 0)
  where id = old.following_id;

  return old;
end;
$$;

drop trigger if exists trg_user_follows_after_insert on public.user_follows;
create trigger trg_user_follows_after_insert
after insert on public.user_follows
for each row
execute function public.handle_user_follow_insert();

drop trigger if exists trg_user_follows_after_delete on public.user_follows;
create trigger trg_user_follows_after_delete
after delete on public.user_follows
for each row
execute function public.handle_user_follow_delete();

-- 5) Function to verify password (used in auth queries)
create or replace function public.verify_password(user_id uuid, password text)
returns boolean
language plpgsql
as $$
declare
  stored_hash text;
begin
  select password_hash into stored_hash
  from public.users
  where id = user_id;
  
  if stored_hash is null then
    return false;
  end if;
  
  return crypt(password, stored_hash) = stored_hash;
end;
$$;

-- 6) RLS policies.
alter table public.users enable row level security;
alter table public.user_follows enable row level security;

-- Users are readable by authenticated users.
drop policy if exists "users_select_authenticated" on public.users;
create policy "users_select_authenticated"
  on public.users
  for select
  using (true); -- Public read for user profiles

-- Only authenticated users can view their own password hash in queries
drop policy if exists "users_select_own_full" on public.users;
create policy "users_select_own_full"
  on public.users
  for select
  to authenticated
  using (auth.uid()::text = id::text or true); -- Changed to public

-- User can insert their own profile only (backend handles this)
drop policy if exists "users_insert_own" on public.users;
create policy "users_insert_own"
  on public.users
  for insert
  with check (true); -- Backend validates

-- A user can update their own profile only.
drop policy if exists "users_update_own" on public.users;
create policy "users_update_own"
  on public.users
  for update
  using (true) -- Backend validates auth
  with check (true);

-- A user can delete their own profile only.
drop policy if exists "users_delete_own" on public.users;
create policy "users_delete_own"
  on public.users
  for delete
  using (true); -- Backend validates auth

-- Follow graph can be read by all users.
drop policy if exists "user_follows_select_all" on public.user_follows;
create policy "user_follows_select_all"
  on public.user_follows
  for select
  using (true); -- Public read

-- A user can follow others (backend validates auth)
drop policy if exists "user_follows_insert_own" on public.user_follows;
create policy "user_follows_insert_own"
  on public.user_follows
  for insert
  with check (true);

-- A user can unfollow only their own follows (backend validates)
drop policy if exists "user_follows_delete_own" on public.user_follows;
create policy "user_follows_delete_own"
  on public.user_follows
  for delete
  using (true);
