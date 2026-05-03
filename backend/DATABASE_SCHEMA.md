# 📊 Diagrama de Entidades e Relacionamentos

## Tabelas Principais

```
┌─────────────────────────────────────────────────────────┐
│                      USERS (Existente)                   │
│─────────────────────────────────────────────────────────│
│ id (UUID)            ← Chave primária                    │
│ email                ← Único                             │
│ username             ← Único                             │
│ display_name         ← Nome de exibição                  │
│ avatar_url           ← Foto de perfil                    │
│ bio                  ← Biografia                         │
│ followers_count      ← Contador automático               │
│ following_count      ← Contador automático               │
│ public_playlists_count                                   │
│ is_online                                                │
│ last_seen_at                                             │
│ currently_playing    ← Música tocando agora              │
│ auth_provider        ← 'local' ou '42'                   │
│ created_at, updated_at                                   │
└─────────────────────────────────────────────────────────┘
         ▲                ▲                    ▲
         │                │                    │
         └────────────────┼────────────────────┘
                          │ (FK - owner_id)
                          │
┌──────────────────────────────────────────────────────────┐
│                      PLAYLISTS (Melhorada)               │
│──────────────────────────────────────────────────────────│
│ id (UUID)                ← Chave primária                │
│ owner_id (FK) ────────────┘ Quem criou                   │
│ title                      ← Nome (obrigatório)          │
│ description                ← Descrição opcional          │
│ image_url                  ← Capa (URL do Supabase)      │
│ background_image_url       ← Fundo (URL do Supabase)     │
│ color_gradient             ← Classe Tailwind             │
│                              ex: 'from-blue-500'         │
│ is_public                  ← Pública ou privada          │
│ is_collaborative           ← Permite colaboração         │
│ songs_count                ← Contador (atualizado via    │
│                              trigger)                    │
│ likes_count                ← Contador de favoritos       │
│ created_at, updated_at                                   │
└──────────────────────────────────────────────────────────┘
         │
         │ (N:M através de playlist_songs)
         ▼
┌──────────────────────────────────────────────────────────┐
│                   PLAYLIST_SONGS (Existente)             │
│──────────────────────────────────────────────────────────│
│ id (UUID)                  ← Chave primária              │
│ playlist_id (FK) ──────────→ Qual playlist               │
│ song_id (FK) ──────┐        Qual música                  │
│ position           │        Ordem na playlist            │
│ added_at           │        Quando foi adicionada        │
│ added_by_id (FK) ──┤        Quem adicionou               │
│                    │                                      │
│ PK: (playlist_id, song_id)  ← Uma música por playlist    │
└──────────────────────────────────────────────────────────┘
         ▲
         │ (N:M através de playlist_songs)
         │
┌──────────────────────────────────────────────────────────┐
│                 SONGS (Melhorada)                        │
│──────────────────────────────────────────────────────────│
│ id (UUID)                  ← Chave primária              │
│ title (texto)              ← Nome (obrigatório)          │
│ artist (texto)             ← Artista (obrigatório)       │
│ album (texto)              ← Álbum (opcional)            │
│ genre (texto)              ← Gênero (novo)               │
│ year (inteiro)             ← Ano (novo)                  │
│ duration_ms (inteiro)      ← Duração em ms               │
│                              (> 0)                       │
│ image_url (texto)          ← Capa (URL Supabase)         │
│ file_url (texto)           ← Audio MP3 (URL Supabase)    │
│ file_size (inteiro)        ← Tamanho em bytes            │
│ mime_type (texto)          ← Ex: 'audio/mpeg'            │
│ plays (inteiro)            ← Contador de plays           │
│ uploader_id (FK) ㄴ→ USERS  ← Quem fez upload (novo)     │
│ is_public (bool)           ← Pública ou privada (novo)   │
│ created_at, updated_at                                   │
└──────────────────────────────────────────────────────────┘
         ▲
         │
        / \
       /   \  (N:M com Users via song_likes)
      /     \
     │       └─────────────────→ SONG_LIKES (Existente)
     │                           ┌──────────────────┐
     │                           │ user_id (FK)     │
     │                           │ song_id (FK)     │
     │                           │ created_at       │
     │                           │ PK: (user_id,    │
     │                           │      song_id)    │
     │                           └──────────────────┘
     │
     └─────────────────────→ STORAGE_UPLOADS (Novo)
                            ┌──────────────────────────┐
                            │ id (UUID)                │
                            │ uploader_id (FK/USERS)   │
                            │ bucket_name              │
                            │   'songs-audio'          │
                            │   'songs-covers'         │
                            │   'playlists-images'     │
                            │   'folders-images'       │
                            │ file_path                │
                            │   'audio/user-id/...'    │
                            │ file_name                │
                            │ file_size (bytes)        │
                            │ mime_type                │
                            │ content_hash             │
                            │ metadata (JSON)          │
                            │ status (uploading|       │
                            │         completed|       │
                            │         failed|deleted)  │
                            │ created_at, updated_at   │
                            └──────────────────────────┘
```

## Relacionamentos de Folders

```
┌────────────────────────────────────────────────────────┐
│                  FOLDERS (Novo)                        │
│────────────────────────────────────────────────────────│
│ id (UUID)                    ← Chave primária          │
│ owner_id (FK/USERS) ─→ Quem criou                      │
│ parent_folder_id (FK/FOLDERS) ─→ Pasta pai (opcional) │
│                        (permite hierarquia)           │
│ name (texto)                 ← Nome (obrigatório)      │
│ description (texto)          ← Descrição (opcional)    │
│ image_url (texto)            ← Imagem (URL Supabase)   │
│ is_public (bool)             ← Público ou privado      │
│ playlists_count (inteiro)    ← Contador automático     │
│ created_at, updated_at                                 │
└────────────────────────────────────────────────────────┘
         │
         │ (N:M através de folder_playlists)
         ▼
┌────────────────────────────────────────────────────────┐
│           FOLDER_PLAYLISTS (Novo)                      │
│────────────────────────────────────────────────────────│
│ folder_id (FK) ────────────→ Qual folder               │
│ playlist_id (FK) ──────────→ Qual playlist             │
│ position (inteiro)          ← Ordem na pasta           │
│ created_at (timestamp)                                 │
│ PK: (folder_id, playlist_id)                           │
└────────────────────────────────────────────────────────┘
```

## Fluxo de Dados de Upload

```
Frontend (React)
       │
       │ 1. Utilisador seleciona ficheiro MP3
       │ 2. Preenche metadata (title, artist, etc)
       │ 3. Clica "Upload"
       │
       ▼
┌─────────────────────────────────┐
│ Apollo Upload Client            │
│ (apollo-upload-client)          │
│                                 │
│ Envia ficheiro + metadata       │
│ como GraphQL mutation           │
└─────────────────────────────────┘
       │
       ▼
Backend (NestJS/GraphQL)
       │
       │ uploadSong(file, metadata)
       │
       ▼
┌─────────────────────────────────┐
│ StorageService                  │
│                                 │
│ uploadFile() {                  │
│   - Cria pasta em Supabase      │
│     "audio/{user-id}/"          │
│   - Valida ficheiro             │
│   - Envia para Supabase Storage │
│   - Obtém URL pública           │
│ }                               │
└─────────────────────────────────┘
       │
       ▼
Supabase Storage
    "songs-audio" bucket
    /audio/user-id/timestamp-random-filename.mp3
       │
       ▼
┌─────────────────────────────────┐
│ DB (Supabase Postgres)          │
│                                 │
│ INSERT INTO songs:              │
│ - title                         │
│ - artist                        │
│ - file_url (URL retornada)      │
│ - file_size                     │
│ - mime_type                     │
│ - uploader_id                   │
│ - image_url (opcional)          │
│                                 │
│ INSERT INTO storage_uploads:    │
│ - bucket_name: 'songs-audio'    │
│ - file_path: '...'              │
│ - file_size                     │
│ - status: 'completed'           │
└─────────────────────────────────┘
       │
       ▼
Frontend
    - Música aparece na lista
    - Utilizador pode adicionar a playlists
    - Ficheiro é reproduzível via fileUrl
```

## Exemplo de URLs Geradas

```
Música Audio:
https://your-project.supabase.co/storage/v1/object/public/
songs-audio/audio/user-uuid/1704067200-abc123-my-song.mp3

Imagem de Capa:
https://your-project.supabase.co/storage/v1/object/public/
songs-covers/covers/user-uuid/1704067201-def456-cover.jpg

Imagem de Playlist:
https://your-project.supabase.co/storage/v1/object/public/
playlists-images/images/user-uuid/1704067202-ghi789-playlist.jpg

Imagem de Pasta:
https://your-project.supabase.co/storage/v1/object/public/
folders-images/images/user-uuid/1704067203-jkl012-folder.jpg
```

## Índices de Performance

```
-- Songs
CREATE INDEX idx_songs_title_artist 
    ON public.songs (lower(title), lower(artist));

CREATE INDEX idx_songs_uploader_id 
    ON public.songs (uploader_id);

CREATE INDEX idx_songs_is_public 
    ON public.songs (is_public) 
    WHERE is_public = true;

-- Playlists
CREATE INDEX idx_playlists_owner_id 
    ON public.playlists (owner_id);

CREATE INDEX idx_playlists_is_public 
    ON public.playlists (is_public) 
    WHERE is_public = true;

-- Folders
CREATE INDEX idx_folders_owner_id 
    ON public.folders (owner_id);

CREATE INDEX idx_folders_parent_folder_id 
    ON public.folders (parent_folder_id);

-- Storage Uploads
CREATE INDEX idx_storage_uploads_uploader_id 
    ON public.storage_uploads (uploader_id);

CREATE INDEX idx_storage_uploads_status 
    ON public.storage_uploads (status);

CREATE INDEX idx_storage_uploads_created_at 
    ON public.storage_uploads (created_at);
```

## Triggers Automáticos

```
1. set_updated_at
   └─ Atualiza song.updated_at antes de UPDATE

2. handle_playlist_songs_insert
   └─ Incrementa playlist.songs_count quando música é adicionada

3. handle_playlist_songs_delete
   └─ Decrementa playlist.songs_count quando música é removida

4. handle_folder_playlists_insert
   └─ Incrementa folder.playlists_count

5. handle_folder_playlists_delete
   └─ Decrementa folder.playlists_count
```

## Exemplo de Query Completa

```sql
-- Obter todas as playlists de um utilizador com suas músicas
SELECT 
    p.id,
    p.title,
    p.description,
    p.image_url,
    p.color_gradient,
    p.is_public,
    p.is_collaborative,
    p.songs_count,
    p.created_at,
    json_agg(
        json_build_object(
            'id', s.id,
            'title', s.title,
            'artist', s.artist,
            'album', s.album,
            'duration_ms', s.duration_ms,
            'imageUrl', s.image_url,
            'fileUrl', s.file_url,
            'position', ps.position
        )
        ORDER BY ps.position
    ) as songs
FROM public.playlists p
LEFT JOIN public.playlist_songs ps ON p.id = ps.playlist_id
LEFT JOIN public.songs s ON ps.song_id = s.id
WHERE p.owner_id = $1
GROUP BY p.id
ORDER BY p.created_at DESC;
```

## Segurança: RLS Policies

```
-- storage_uploads
Users can view their own uploads
Users can insert their own uploads
Users can update their own uploads
Users can delete their own uploads

-- folders
Users can view own folders or public folders
Users can create folders
Users can update own folders
Users can delete own folders

-- playlists
Users can view own playlists or public playlists
Users can create playlists
Users can update own playlists
Users can delete own playlists

-- songs
Users can view all public songs
Users can view own private songs
Users can create songs
Users can update own songs
Users can delete own songs
```
