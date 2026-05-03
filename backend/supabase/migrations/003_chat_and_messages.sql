-- Chat and messaging schema (Supabase/Postgres)
-- Apply after 002_playlists_and_songs.sql

-- 1) Conversations (chat threads between two users).
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user1_id uuid not null references public.users(id) on delete cascade,
  user2_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint conversations_no_self_chat_chk
    check (user1_id <> user2_id)
);

create unique index if not exists idx_conversations_unique_pair
  on public.conversations (least(user1_id, user2_id), greatest(user1_id, user2_id));

create index if not exists idx_conversations_user1_id
  on public.conversations (user1_id);

create index if not exists idx_conversations_user2_id
  on public.conversations (user2_id);

create index if not exists idx_conversations_updated_at
  on public.conversations (updated_at desc);

-- 2) Chat messages.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),

  constraint messages_text_not_blank_chk
    check (length(trim(text)) > 0)
);

create index if not exists idx_messages_conversation_id
  on public.messages (conversation_id, created_at desc);

create index if not exists idx_messages_sender_id
  on public.messages (sender_id);

-- 3) Message read status (track who has seen what).
create table if not exists public.message_reads (
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  read_at timestamptz not null,
  primary key (message_id, user_id)
);

create index if not exists idx_message_reads_user_id
  on public.message_reads (user_id);

-- 4) Auto-update updated_at for conversations and messages.
drop trigger if exists trg_conversations_set_updated_at on public.conversations;
create trigger trg_conversations_set_updated_at
before update on public.conversations
for each row
execute function public.set_updated_at();

drop trigger if exists trg_messages_set_updated_at on public.messages;
create trigger trg_messages_set_updated_at
before update on public.messages
for each row
execute function public.set_updated_at();

-- 5) Update conversation's updated_at when a new message is sent.
create or replace function public.update_conversation_on_new_message()
returns trigger
language plpgsql
as $$
begin
  update public.conversations
  set updated_at = timezone('utc', now())
  where id = new.conversation_id;

  return new;
end;
$$;

drop trigger if exists trg_messages_update_conversation on public.messages;
create trigger trg_messages_update_conversation
after insert on public.messages
for each row
execute function public.update_conversation_on_new_message();

-- 6) RLS policies.
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.message_reads enable row level security;

-- Users can see conversations they are part of.
drop policy if exists "conversations_select_own" on public.conversations;
create policy "conversations_select_own"
  on public.conversations
  for select
  to authenticated
  using (auth.uid() = user1_id or auth.uid() = user2_id);

-- Users can insert a conversation only if they are one of the participants.
drop policy if exists "conversations_insert_own" on public.conversations;
create policy "conversations_insert_own"
  on public.conversations
  for insert
  to authenticated
  with check (auth.uid() = user1_id or auth.uid() = user2_id);

-- Users can see messages from conversations they are part of.
drop policy if exists "messages_select_own_conversations" on public.messages;
create policy "messages_select_own_conversations"
  on public.messages
  for select
  to authenticated
  using (
    exists (select 1 from public.conversations c
      where c.id = conversation_id
        and (auth.uid() = c.user1_id or auth.uid() = c.user2_id))
  );

-- Users can only send messages to conversations they are part of.
drop policy if exists "messages_insert_own_conversations" on public.messages;
create policy "messages_insert_own_conversations"
  on public.messages
  for insert
  to authenticated
  with check (
    auth.uid() = sender_id
    and exists (select 1 from public.conversations c
      where c.id = conversation_id
        and (auth.uid() = c.user1_id or auth.uid() = c.user2_id))
  );

-- Users can edit their own messages.
drop policy if exists "messages_update_own" on public.messages;
create policy "messages_update_own"
  on public.messages
  for update
  to authenticated
  using (auth.uid() = sender_id)
  with check (auth.uid() = sender_id);

-- Users can delete their own messages.
drop policy if exists "messages_delete_own" on public.messages;
create policy "messages_delete_own"
  on public.messages
  for delete
  to authenticated
  using (auth.uid() = sender_id);

-- Users can read status of messages from their conversations.
drop policy if exists "message_reads_select_own_conversations" on public.message_reads;
create policy "message_reads_select_own_conversations"
  on public.message_reads
  for select
  to authenticated
  using (
    exists (select 1 from public.messages m
      join public.conversations c on m.conversation_id = c.id
      where m.id = message_id
        and (auth.uid() = c.user1_id or auth.uid() = c.user2_id))
  );

-- Users can only record their own reads.
drop policy if exists "message_reads_insert_own" on public.message_reads;
create policy "message_reads_insert_own"
  on public.message_reads
  for insert
  to authenticated
  with check (auth.uid() = user_id);
