# Lycend Supabase Database Schema

Complete SQL migrations for the Lycend music streaming platform. Apply in order.

## Migrations

### 1. `001_users.sql` — Users & Profiles
Core authentication and user profile management:
- **profiles** — User profiles linked to Supabase Auth
- **user_follows** — Follow graph (followers/following)
- Auto-triggers for counter maintenance (followers_count, following_count)
- RLS policies for auth isolation

**Tables:**
- `public.profiles` — User profiles (id, username, display_name, avatar_url, bio, followers_count, following_count, public_playlists_count, is_online, last_seen_at, currently_playing, created_at, updated_at)
- `public.user_follows` — Follower relationships (follower_id, following_id, created_at)

### 2. `002_playlists_and_songs.sql` — Playlists & Music
Playlists, songs, and user interactions:
- **songs** — Music tracks
- **playlists** — User-created playlists (linked to profiles)
- **playlist_songs** — Many-to-many mapping with song order
- **playlist_likes** — Users can save/like playlists
- **song_likes** — Users can like individual songs
- Auto-triggers for song counts and play counters
- RLS policies for public/private playlists

**Tables:**
- `public.songs` — Music tracks (id, title, artist, duration_ms, image_url, plays, created_at, updated_at)
- `public.playlists` — Playlists (id, owner_id, title, description, image_url, color_gradient, is_public, songs_count, created_at, updated_at)
- `public.playlist_songs` — Playlist membership (id, playlist_id, song_id, position, added_at, added_by_id)
- `public.playlist_likes` — User playlist saves (user_id, playlist_id, created_at)
- `public.song_likes` — User song likes (user_id, song_id, created_at)

### 3. `003_chat_and_messages.sql` — Messaging
Direct messaging between users:
- **conversations** — Chat threads (one per unique user pair)
- **messages** — Individual messages
- **message_reads** — Read status tracking
- Auto-triggers to update conversation timestamps
- RLS policies for privacy

**Tables:**
- `public.conversations` — Chat threads (id, user1_id, user2_id, created_at, updated_at)
- `public.messages` — Messages (id, conversation_id, sender_id, text, created_at, updated_at)
- `public.message_reads` — Read receipts (message_id, user_id, read_at)

## How to Apply

1. Open **Supabase SQL Editor** for your project
2. Copy & paste `001_users.sql` and run
3. Copy & paste `002_playlists_and_songs.sql` and run
4. Copy & paste `003_chat_and_messages.sql` and run

All migrations use `if not exists` and `drop ... if exists` to be idempotent — safe to re-run.

## Schema Notes

- All IDs are UUIDs with auto-generation
- Timestamps default to UTC and auto-update where applicable
- All tables have RLS (Row-Level Security) enabled with auth-based policies
- Foreign keys use `on delete cascade` for cleanup
- Indexes on frequently queried columns (user IDs, usernames, etc.)
- Trigger functions automate counter/denormalization maintenance

## Aligned with Frontend

Schema matches current frontend expectations from:
- `AuthContext` — user.id, user.name (username), user.email, user.avatarUrl
- Profile page — followers, following, public_playlists_count
- Playlist view — playlist.owner, playlist.title, playlist.songs
- Chat UI — conversations, online status, currently_playing
- Mock data structures in `src/shared/lib/mock-data.ts`
