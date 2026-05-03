# 🎵 Fluxo de Frontend para Criação de Músicas, Playlists e Uploads

## 📋 Visão Geral

Este documento descreve o fluxo completo de como criar:
- **Playlists** - Coleções de músicas
- **Músicas** - Uploads de ficheiros de áudio
- **Pastas** - Organização de playlists
- Usar **Supabase Storage** para armazenar ficheiros

## 🏗️ Arquitetura de Backend

### Módulos Criados/Melhorados

| Módulo | Responsabilidade |
|--------|------------------|
| **Storage** | Gerencia uploads para Supabase Storage |
| **Songs** | CRUD de músicas + uploads de áudio |
| **Playlists** | CRUD de playlists + gerenciamento de músicas |
| **Folders** | Organização hierárquica de playlists |

### Tabelas do Banco de Dados

```sql
-- Tabela de músicas (melhorada com campos de ficheiro)
songs:
  - id (UUID)
  - title (texto)
  - artist (texto)
  - album (texto)
  - genre (texto)
  - duration_ms (inteiro)
  - year (inteiro)
  - image_url (URL da imagem de capa)
  - file_url (URL do ficheiro MP3 no Supabase Storage)
  - file_size (tamanho em bytes)
  - mime_type (tipo MIME, ex: audio/mpeg)
  - plays (contador de reproduções)
  - uploader_id (utilizador que fez upload)
  - is_public (pública ou privada)
  - created_at, updated_at

-- Tabela de playlists (com melhorias)
playlists:
  - id (UUID)
  - owner_id (utilizador que criou)
  - title (nome)
  - description (descrição)
  - image_url (URL da imagem)
  - background_image_url (imagem de fundo)
  - color_gradient (classe Tailwind, ex: 'from-blue-500')
  - is_public (pública ou privada)
  - is_collaborative (permite outros adicionar músicas)
  - songs_count (contador de músicas)
  - likes_count (contador de favoritos)
  - created_at, updated_at

-- Tabela de pastas
folders:
  - id (UUID)
  - owner_id (proprietário)
  - name (nome da pasta)
  - description (descrição)
  - image_url (imagem)
  - parent_folder_id (pasta pai, para hierarquias)
  - is_public (pública ou privada)
  - playlists_count (contador de playlists)
  - created_at, updated_at

-- Tabela de histórico de uploads
storage_uploads:
  - id (UUID)
  - uploader_id (utilizador)
  - bucket_name (bucket do Supabase Storage)
  - file_path (caminho no bucket)
  - file_name (nome do ficheiro)
  - file_size (tamanho)
  - mime_type (tipo MIME)
  - content_hash (hash do conteúdo)
  - metadata (dados adicionais em JSON)
  - status (uploading, completed, failed, deleted)
  - created_at, updated_at
```

---

## 🎯 Endpoints GraphQL

### Queries

```graphql
# Obter todas as minhas playlists
query {
  myPlaylists {
    id
    title
    description
    imageUrl
    songsCount
    createdAt
  }
}

# Obter uma playlist específica
query {
  playlist(id: "uuid") {
    id
    title
    songs {
      id
      title
      artist
      fileUrl
    }
  }
}

# Procurar músicas
query {
  searchSongs(query: "Beatles") {
    id
    title
    artist
    imageUrl
    fileUrl
  }
}

# Obter minhas pastas
query {
  myFolders {
    id
    name
    playlistsCount
  }
}

# Obter pasta específica
query {
  folder(id: "uuid") {
    id
    name
    playlists {
      id
      title
    }
  }
}
```

### Mutations

#### Criar Playlist
```graphql
mutation {
  createPlaylist(
    input: {
      title: "Minha Playlist"
      description: "Descrição da playlist"
      colorGradient: "from-blue-500"
      imageUrl: "https://..."
      isPublic: true
    }
  ) {
    id
    title
    createdAt
  }
}
```

#### Adicionar Música à Playlist
```graphql
mutation {
  addSongToPlaylist(
    playlistId: "uuid-playlist"
    input: {
      songId: "uuid-music"
      position: 1
    }
  ) {
    id
    songsCount
  }
}
```

#### Remover Música da Playlist
```graphql
mutation {
  removeSongFromPlaylist(
    playlistId: "uuid-playlist"
    input: {
      songId: "uuid-music"
    }
  ) {
    id
    songsCount
  }
}
```

#### Criar Pasta
```graphql
mutation {
  createFolder(
    input: {
      name: "Minha Pasta"
      description: "Organização"
      imageUrl: "https://..."
    }
  ) {
    id
    name
  }
}
```

#### Adicionar Playlist à Pasta
```graphql
mutation {
  addPlaylistToFolder(
    folderId: "uuid-folder"
    input: {
      playlistId: "uuid-playlist"
      position: 1
    }
  )
}
```

---

## 📤 Sistema de Uploads - Supabase Storage

### Buckets Necessários

Criar os seguintes buckets no Supabase:

```
1. songs-audio
   ├── Armazena ficheiros MP3/WAV/FLAC
   ├── Private ou Public (recomendado: Public para reprodução)
   ├── Pasta: "audio/{user-id}/"

2. songs-covers
   ├── Imagens de capa das músicas
   ├── Public (para exibição)
   ├── Pasta: "covers/{user-id}/"

3. playlists-images
   ├── Imagens de playlists
   ├── Public
   ├── Pasta: "images/{user-id}/"

4. folders-images
   ├── Imagens de pastas
   ├── Public
   ├── Pasta: "images/{user-id}/"
```

### Serviço de Storage (Backend)

O `StorageService` oferece estes métodos:

```typescript
// Upload um ficheiro
await storageService.uploadFile(
  fileBuffer,
  "my-song.mp3",
  {
    bucket: "songs-audio",
    folder: `audio/${userId}`,
    isPublic: true,
    metadata: {
      songId: "uuid-música",
      title: "Nome da Música"
    }
  }
)
// Retorna: { path, url, size, mimeType }

// Deletar ficheiro
await storageService.deleteFile(
  "songs-audio",
  "audio/user-id/timestamp-random-filename.mp3"
)

// Obter URL assinada (para ficheiros privados)
const signedUrl = await storageService.getSignedUrl(
  "bucket-name",
  "file-path",
  3600 // expira em 1 hora
)

// Listar ficheiros em pasta
const files = await storageService.listFiles(
  "songs-audio",
  "audio/user-id"
)
```

---

## 🖥️ Frontend - Fluxo de Implementação

### 1️⃣ Componente de Upload de Música

```typescript
// features/songs/UploadSongForm.tsx
import { useState, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';

export default function UploadSongForm() {
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState({
    title: '',
    artist: '',
    album: '',
    genre: '',
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      // 1. Upload do ficheiro para Supabase Storage
      const formData = new FormData();
      formData.append('file', file!);
      formData.append('metadata', JSON.stringify(metadata));

      const uploadResponse = await fetch('/graphql', {
        method: 'POST',
        body: JSON.stringify({
          query: `
            mutation uploadSong($file: Upload!, $metadata: JSON) {
              uploadSong(file: $file, metadata: $metadata) {
                id
                title
                fileUrl
              }
            }
          `,
          variables: {
            file, // Apollo Upload permite enviar ficheiros
            metadata,
          },
        }),
      });

      const { data } = await uploadResponse.json();
      return data.uploadSong;
    },
    onSuccess: (song) => {
      console.log('Música criada:', song);
      // Redirecionar ou atualizar lista
    },
  });

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      uploadMutation.mutate();
    }}>
      <input
        type="file"
        accept="audio/*"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />
      <input
        type="text"
        placeholder="Título"
        value={metadata.title}
        onChange={(e) => setMetadata({ ...metadata, title: e.target.value })}
      />
      <input
        type="text"
        placeholder="Artista"
        value={metadata.artist}
        onChange={(e) => setMetadata({ ...metadata, artist: e.target.value })}
      />
      <button type="submit">Upload</button>
    </form>
  );
}
```

### 2️⃣ Componente de Criação de Playlist

```typescript
// features/playlists/CreatePlaylistModal.tsx
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';

const CREATE_PLAYLIST = gql`
  mutation CreatePlaylist($input: CreatePlaylistDto!) {
    createPlaylist(input: $input) {
      id
      title
      description
      imageUrl
      createdAt
    }
  }
`;

export default function CreatePlaylistModal() {
  const [input, setInput] = useState({
    title: '',
    description: '',
    colorGradient: 'from-blue-500',
    imageUrl: null,
  });

  const createPlaylist = useMutation({
    mutationFn: async (variables) => {
      // Executar mutation GraphQL
      const result = await apolloClient.mutate({
        mutation: CREATE_PLAYLIST,
        variables,
      });
      return result.data;
    },
  });

  return (
    <div>
      <input
        placeholder="Nome da Playlist"
        value={input.title}
        onChange={(e) => setInput({ ...input, title: e.target.value })}
      />
      <textarea
        placeholder="Descrição"
        value={input.description}
        onChange={(e) => setInput({ ...input, description: e.target.value })}
      />
      <select
        value={input.colorGradient}
        onChange={(e) => setInput({ ...input, colorGradient: e.target.value })}
      >
        <option value="from-blue-500">Azul</option>
        <option value="from-green-500">Verde</option>
        <option value="from-purple-500">Roxo</option>
      </select>
      <button onClick={() => createPlaylist.mutate({ input })}>
        Criar Playlist
      </button>
    </div>
  );
}
```

### 3️⃣ Adição de Músicas à Playlist

```typescript
// features/playlists/AddSongsModal.tsx
import { useQuery, useMutation } from '@tanstack/react-query';

const SEARCH_SONGS = gql`
  query SearchSongs($query: String!) {
    searchSongs(query: $query) {
      id
      title
      artist
      imageUrl
      fileUrl
    }
  }
`;

const ADD_SONG = gql`
  mutation AddSongToPlaylist($playlistId: String!, $input: AddSongToPlaylistDto!) {
    addSongToPlaylist(playlistId: $playlistId, input: $input) {
      id
      songsCount
    }
  }
`;

export default function AddSongsModal({ playlistId, onClose }) {
  const [query, setQuery] = useState('');
  
  const { data: songs } = useQuery({
    queryKey: ['searchSongs', query],
    queryFn: async () => {
      if (!query) return [];
      const result = await apolloClient.query({
        query: SEARCH_SONGS,
        variables: { query },
      });
      return result.data.searchSongs;
    },
  });

  const addSong = useMutation({
    mutationFn: async (songId) => {
      const result = await apolloClient.mutate({
        mutation: ADD_SONG,
        variables: {
          playlistId,
          input: { songId },
        },
      });
      return result.data;
    },
  });

  return (
    <div>
      <input
        placeholder="Procurar música..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {songs?.map((song) => (
        <div key={song.id}>
          <img src={song.imageUrl} alt={song.title} />
          <div>
            <p>{song.title}</p>
            <p>{song.artist}</p>
          </div>
          <button onClick={() => addSong.mutate(song.id)}>
            Adicionar
          </button>
        </div>
      ))}
    </div>
  );
}
```

### 4️⃣ Gestor de Pastas

```typescript
// features/playlists/FolderManager.tsx
import { useQuery, useMutation } from '@tanstack/react-query';

const MY_FOLDERS = gql`
  query MyFolders {
    myFolders {
      id
      name
      playlistsCount
    }
  }
`;

const CREATE_FOLDER = gql`
  mutation CreateFolder($input: CreateFolderDto!) {
    createFolder(input: $input) {
      id
      name
    }
  }
`;

const ADD_PLAYLIST_TO_FOLDER = gql`
  mutation AddPlaylistToFolder($folderId: String!, $input: AddPlaylistToFolderDto!) {
    addPlaylistToFolder(folderId: $folderId, input: $input)
  }
`;

export default function FolderManager() {
  const { data: folders } = useQuery({
    queryKey: ['myFolders'],
    queryFn: async () => {
      const result = await apolloClient.query({ query: MY_FOLDERS });
      return result.data.myFolders;
    },
  });

  const createFolder = useMutation({
    mutationFn: async (input) => {
      const result = await apolloClient.mutate({
        mutation: CREATE_FOLDER,
        variables: { input },
      });
      return result.data;
    },
  });

  const addPlaylistToFolder = useMutation({
    mutationFn: async ({ folderId, playlistId }) => {
      await apolloClient.mutate({
        mutation: ADD_PLAYLIST_TO_FOLDER,
        variables: { folderId, input: { playlistId } },
      });
    },
  });

  return (
    <div>
      <h2>Minhas Pastas</h2>
      {folders?.map((folder) => (
        <div key={folder.id}>
          <p>{folder.name}</p>
          <small>{folder.playlistsCount} playlists</small>
        </div>
      ))}
      <button onClick={() => createFolder.mutate({ name: 'Nova Pasta' })}>
        Criar Pasta
      </button>
    </div>
  );
}
```

---

## 🔄 Fluxo Completo de Exemplo

### Cenário: Criar uma playlist com upload de música

```
1. Utilizador acessa "Criar Playlist"
   └─> Frontend abre modal CreatePlaylistModal

2. Utilizador preenche dados
   - Nome: "Meu Rock Favorito"
   - Descrição: "As melhores do rock"
   - Cor: "from-red-500"
   └─> Clica "Criar"

3. Frontend envia mutation GraphQL
   └─> Backend cria playlist em DB
   └─> GraphQL retorna nova playlist com ID

4. Utilizador clica "Adicionar Músicas"
   └─> Frontend abre modal AddSongsModal

5. Utilizador procura música
   - Digita "The Beatles"
   └─> Frontend faz query searchSongs
   └─> Backend retorna músicas (se existirem no BD)

6. Se música não existe, utilizador faz upload
   └─> Frontend abre UploadSongForm
   └─> Utilizador seleciona ficheiro MP3
   └─> Preenche metadata (título, artista, etc)
   └─> Clica "Upload"

7. Frontend envia ficheiro
   └─> Usa apollo-upload-client ou FormData
   └─> Servidor recebe upload
   └─> StorageService.uploadFile() envia para Supabase
   └─> Supabase retorna URL pública
   └─> Backend cria música em DB com fileUrl

8. Música aparece na lista de resultados
   └─> Utilizador clica "Adicionar"
   └─> Frontend executa addSongToPlaylist
   └─> Backend insere em playlist_songs
   └─> songsCount é atualizado automaticamente

9. Playlist está completa com música!
   └─> Frontend atualiza lista
   └─> Utilizador pode organizar em pasta
```

---

## 🛠️ Configuração Necessária

### Variáveis de Ambiente (.env)

```env
# Supabase
DATABASE_URL_SUPABASE=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key

# Buckets do Supabase Storage
SONGS_BUCKET=songs-audio
COVERS_BUCKET=songs-covers
PLAYLISTS_BUCKET=playlists-images
FOLDERS_BUCKET=folders-images

# JWT
JWT_SECRET=your-secret
JWT_EXPIRATION=24h

# Apollo (no frontend)
VITE_GRAPHQL_ENDPOINT=http://localhost:3000/graphql
VITE_UPLOAD_ENDPOINT=http://localhost:3000/graphql
```

### Instalação de Dependências

**Backend:**
```bash
npm install @supabase/supabase-js
npm install apollo-server-plugin-upload
npm install multer @types/multer
```

**Frontend:**
```bash
npm install apollo-upload-client
npm install @tanstack/react-query
npm install @apollo/client graphql
```

---

## 🔐 Segurança

### RLS (Row Level Security) Policies

Todas as tabelas têm RLS ativadas:

```sql
-- storage_uploads: Utilizadores veem apenas seus uploads
CREATE POLICY "Users view own uploads"
  ON public.storage_uploads
  FOR SELECT
  USING (auth.uid()::uuid = uploader_id);

-- folders: Utilizadores veem suas pastas e pastas públicas
CREATE POLICY "Users view own or public folders"
  ON public.folders
  FOR SELECT
  USING (is_public = true OR auth.uid()::uuid = owner_id);

-- playlists: Similar a folders
CREATE POLICY "Users view own or public playlists"
  ON public.playlists
  FOR SELECT
  USING (is_public = true OR auth.uid()::uuid = owner_id);
```

---

## 📊 Schema Resumido com Relacionamentos

```
Users
  ├── Playlists (1:N)
  │   ├── Playlist Songs (M:N com Songs)
  │   ├── Playlist Likes (M:N com Users)
  │   └── Folder Playlists (M:N com Folders)
  ├── Folders (1:N)
  │   └── Folder Playlists (M:N com Playlists)
  ├── Songs (1:N - uploads do utilizador)
  └── Storage Uploads (1:N - histórico)

Songs (global)
  ├── Song Likes (M:N com Users)
  └── Playlist Songs (M:N com Playlists)
```

---

## ✅ Checklist de Implementação

- [x] Criar migração SQL 004_storage_improvements
- [x] Criar TablesModule (Storage, Folders)
- [x] Criar DTOs aprimorados (Songs, Playlists, Folders)
- [x] Criar StorageService (Supabase uploads)
- [x] Atualizar Song/Playlist entities
- [x] Criar FoldersModule completo
- [ ] Criar apollo-upload middleware (backend)
- [ ] Implementar file size validation
- [ ] Implementar virus scanning (antivirus)
- [ ] Criar endpoints de teste para upload
- [ ] Implementar frontend components
- [ ] Criar testes unitários
- [ ] Documentar API completa

---

## 🚀 Próximos Passos

1. **Configurar Supabase Storage Buckets** - via console Supabase
2. **Implementar Apollo Upload** - middleware no backend
3. **Criar componentes frontend** - usando exemplos acima
4. **Testar fluxo completo** - upload | criação | organização
5. **Implementar validações** - tamanho, tipo de ficheiro
6. **Adicionar autenticação** - ao upload e operações

---

## 📚 Referências

- [Supabase Storage Docs](https://supabase.com/docs/guides/storage)
- [NestJS GraphQL Upload](https://docs.nestjs.com/graphql/subscriptions#graphql-file-uploads)
- [Apollo Upload Client](https://github.com/jaydenseric/apollo-upload-client)
- [React Query Documentation](https://tanstack.com/query/latest)
