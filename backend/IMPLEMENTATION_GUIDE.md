# 🚀 Guia de Implementação Passo-a-Passo

## Fase 1: Configuração do Supabase

### ✅ 1. Criar Buckets no Supabase

Aceda ao [Supabase Dashboard](https://app.supabase.com) e crie 4 buckets públicos:

```bash
1. songs-audio
   ├─ Tipo: Public
   ├─ CORS: Habilitado
   └─ Files: *.mp3, *.wav, *.flac, *.m4a, *.ogg

2. songs-covers
   ├─ Tipo: Public
   ├─ CORS: Habilitado
   └─ Files: *.jpg, *.png, *.webp, *.gif

3. playlists-images
   ├─ Tipo: Public
   ├─ CORS: Habilitado
   └─ Files: *.jpg, *.png, *.webp, *.gif

4. folders-images
   ├─ Tipo: Public
   ├─ CORS: Habilitado
   └─ Files: *.jpg, *.png, *.webp, *.gif
```

**Configurar CORS por bucket:**
```json
[
  {
    "origin": "http://localhost:3000",
    "methods": ["GET", "POST", "PUT", "DELETE"],
    "allowedHeaders": ["*"]
  },
  {
    "origin": "http://localhost:5173",
    "methods": ["GET", "POST", "PUT", "DELETE"],
    "allowedHeaders": ["*"]
  }
]
```

### ✅ 2. Aplicar Migrações SQL

No SQL Editor do Supabase, execute:

```sql
-- 1. Primeiro, copie e execute o conteúdo de:
--    backend/supabase/migrations/001_users.sql
--    (se ainda não estiver aplicado)

-- 2. Depois:
--    backend/supabase/migrations/002_playlists_and_songs.sql

-- 3. Depois:
--    backend/supabase/migrations/003_chat_and_messages.sql

-- 4. Por último:
--    backend/supabase/migrations/004_storage_improvements.sql
```

### ✅ 3. Verificar Tabelas

```sql
-- Verificar que todas as tabelas foram criadas
\dt public.*

-- Deve retornar:
-- - public.users
-- - public.user_follows
-- - public.songs
-- - public.playlists
-- - public.playlist_songs
-- - public.playlist_likes
-- - public.song_likes
-- - public.folders
-- - public.folder_playlists
-- - public.storage_uploads
-- - public.chat_rooms
-- - public.messages
```

---

## Fase 2: Backend NestJS

### ✅ 1. Instalar Dependências

```bash
cd backend

npm install @supabase/supabase-js
npm install multer @types/multer
npm install apollo-server-plugin-upload
npm install graphql-upload
npm install uuid
```

### ✅ 2. Atualizar Variáveis de Ambiente (.env)

```env
# Supabase
DATABASE_URL_SUPABASE=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_ANON_KEY=YOUR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY

# Storage
SONGS_AUDIO_BUCKET=songs-audio
SONGS_COVERS_BUCKET=songs-covers
PLAYLISTS_BUCKET=playlists-images
FOLDERS_BUCKET=folders-images

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRATION=24h

# Application
APP_PORT=3000
APP_ENV=development
```

### ✅ 3. Verificar Ficheiros Criados

```bash
# Confirmere que existem:

✅ src/modules/storage/
   ├─ storage.service.ts
   └─ storage.module.ts

✅ src/modules/folders/
   ├─ entities/folder.entity.ts
   ├─ dto/create-folder.dto.ts
   ├─ folders.service.ts
   ├─ folders.resolver.ts
   └─ folders.module.ts

✅ src/common/guards/
   └─ jwt-auth.guard.ts

✅ Ficheiros atualizados:
   - src/app.module.ts (importa Storage e Folders)
   - src/modules/songs/entities/song.entity.ts
   - src/modules/songs/dto/create-song.dto.ts
   - src/modules/playlists/entities/playlist.entity.ts
   - src/modules/playlists/dto/create-playlist.dto.ts
```

### ✅ 4. Testar Backend

```bash
# Iniciar servidor
npm start

# Aceder ao GraphQL Playground
# http://localhost:3000/graphql

# Testar query básica
query {
  songs {
    id
    title
    artist
  }
}
```

---

## Fase 3: Implementar Resolvers Apollo Upload

### ✅ 1. Criar Tipo GraphQL para Upload

```typescript
// src/common/types/upload.type.ts
import { GraphQLUpload } from 'graphql-upload';
import { Scalar } from '@nestjs/graphql';
import { ReadStream } from 'fs';

export type Upload = Promise<{
  filename: string;
  mimetype: string;
  encoding: string;
  createReadStream: () => ReadStream;
}>;

@Scalar('Upload', () => GraphQLUpload)
export class UploadScalar {}
```

### ✅ 2. Adicionar ao AppModule

```typescript
// src/app.module.ts
import { UploadScalar } from './common/types/upload.type';

@Module({
  providers: [
    // ... outros providers
    UploadScalar,
  ],
})
export class AppModule {}
```

### ✅ 3. Atualizar SongsResolver para Upload

```typescript
// src/modules/songs/songs.resolver.ts
import { Upload } from '@common/types/upload.type';

@Resolver(() => Song)
export class SongsResolver {
  constructor(
    private songsService: SongsService,
    private storageService: StorageService,
  ) {}

  @Mutation(() => Song)
  async uploadSong(
    @Args('file', { type: () => GraphQLUpload }) file: Upload,
    @Args('title') title: string,
    @Args('artist') artist: string,
    @Args('album', { nullable: true }) album?: string,
    @Args('genre', { nullable: true }) genre?: string,
    @CurrentUser() user: User,
  ): Promise<Song> {
    const { filename, createReadStream, mimetype } = await file;
    const buffer = await streamToBuffer(createReadStream());

    // Upload para Supabase Storage
    const uploadResult = await this.storageService.uploadFile(
      buffer,
      filename,
      {
        bucket: 'songs-audio',
        folder: `audio/${user.id}`,
        isPublic: true,
        metadata: { title, artist, genre },
      },
    );

    // Criar música no BD
    return this.songsService.create({
      title,
      artist,
      album,
      genre,
      fileUrl: uploadResult.url,
      imageUrl: null,
      duration_ms: 0, // TODO: extrair metadados de áudio
    });
  }
}
```

### ✅ 4. Função Auxiliar para Stream

```typescript
// src/common/utils/stream-to-buffer.ts
import { Readable } from 'stream';

export async function streamToBuffer(stream: Readable): Promise<Buffer> {
  const chunks: Buffer[] = [];

  return new Promise((resolve, reject) => {
    stream.on('data', (chunk) => {
      chunks.push(Buffer.from(chunk));
    });

    stream.on('error', (error) => {
      reject(error);
    });

    stream.on('end', () => {
      resolve(Buffer.concat(chunks));
    });
  });
}
```

---

## Fase 4: Frontend React

### ✅ 1. Instalar Dependências

```bash
cd frontend/lycend

npm install apollo-upload-client
npm install @apollo/client graphql
npm install @tanstack/react-query
npm install wouter
```

### ✅ 2. Configurar Apollo Client com Upload

```typescript
// src/app/lib/apollo-client.ts
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';
import { createUploadLink } from 'apollo-upload-client';

const uploadLink = createUploadLink({
  uri: 'http://localhost:3000/graphql',
  headers: {
    authorization: `Bearer ${localStorage.getItem('token')}`,
  },
});

export const apolloClient = new ApolloClient({
  link: uploadLink,
  cache: new InMemoryCache(),
});
```

### ✅ 3. Criar Componente de Upload

```typescript
// src/features/songs/UploadSongForm.tsx
import { useState, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { gql } from '@apollo/client';
import { apolloClient } from '@app/lib/apollo-client';

const UPLOAD_SONG = gql`
  mutation UploadSong(
    $file: Upload!
    $title: String!
    $artist: String!
    $album: String
    $genre: String
  ) {
    uploadSong(
      file: $file
      title: $title
      artist: $artist
      album: $album
      genre: $genre
    ) {
      id
      title
      artist
      fileUrl
      createdAt
    }
  }
`;

export default function UploadSongForm() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    album: '',
    genre: '',
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      const file = fileRef.current?.files?.[0];
      if (!file) throw new Error('Selecione um ficheiro');

      const result = await apolloClient.mutate({
        mutation: UPLOAD_SONG,
        variables: {
          file,
          ...formData,
        },
      });

      return result.data.uploadSong;
    },
    onSuccess: () => {
      alert('Música enviada com sucesso!');
      setFormData({ title: '', artist: '', album: '', genre: '' });
      if (fileRef.current) fileRef.current.value = '';
    },
  });

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Enviar Música</h2>

      <input
        type="file"
        ref={fileRef}
        accept="audio/*"
        className="mb-4"
      />

      <input
        type="text"
        placeholder="Título"
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        className="w-full mb-2 p-2 border rounded"
      />

      <input
        type="text"
        placeholder="Artista"
        value={formData.artist}
        onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
        className="w-full mb-2 p-2 border rounded"
      />

      <input
        type="text"
        placeholder="Álbum"
        value={formData.album}
        onChange={(e) => setFormData({ ...formData, album: e.target.value })}
        className="w-full mb-2 p-2 border rounded"
      />

      <input
        type="text"
        placeholder="Gênero"
        value={formData.genre}
        onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
        className="w-full mb-4 p-2 border rounded"
      />

      <button
        onClick={() => uploadMutation.mutate()}
        disabled={uploadMutation.isPending}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
      >
        {uploadMutation.isPending ? 'Enviando...' : 'Enviar Música'}
      </button>

      {uploadMutation.isError && (
        <p className="mt-2 text-red-500">
          Erro: {uploadMutation.error?.message}
        </p>
      )}
    </div>
  );
}
```

### ✅ 4. Integrar em App.tsx

```typescript
// src/app/App.tsx
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client';
import { apolloClient } from '@app/lib/apollo-client';
import UploadSongForm from '@features/songs/UploadSongForm';

function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <Router>
        <Routes>
          <Route path="/upload" element={<UploadSongForm />} />
          {/* Outras rotas */}
        </Routes>
      </Router>
    </ApolloProvider>
  );
}

export default App;
```

---

## Fase 5: Testes

### ✅ 1. Testar Upload de Música

```bash
# 1. Iniciar backend
cd backend
npm start

# 2. Iniciar frontend
cd frontend/lycend
npm run dev

# 3. Aceder a http://localhost:5173/upload
# 4. Selecionar ficheiro MP3
# 5. Preencher dados (título, artista, etc)
# 6. Clicar "Enviar Música"
# 7. Verificar no Supabase se ficheiro foi criado
# 8. Verificar se música aparece no BD
```

### ✅ 2. Testar GraphQL

```graphql
# Query para obter todas as músicas
query {
  songs {
    id
    title
    artist
    fileUrl
    imageUrl
    createdAt
  }
}

# Query para procurar
query {
  searchSongs(query: "Beatles") {
    id
    title
    artist
  }
}
```

### ✅ 3. Testar Playlists

```graphql
# Criar playlist
mutation {
  createPlaylist(
    input: {
      title: "Minha Playlist"
      description: "Descrição"
      colorGradient: "from-blue-500"
    }
  ) {
    id
    title
  }
}

# Adicionar música
mutation {
  addSongToPlaylist(
    playlistId: "uuid-da-playlist"
    input: {
      songId: "uuid-da-musica"
    }
  ) {
    id
    songsCount
  }
}
```

---

## Checklist de Implementação

```
FASE 1: Supabase
  ☐ Criar 4 buckets
  ☐ Configurar CORS
  ☐ Executar migrações SQL
  ☐ Verificar tabelas criadas

FASE 2: Backend
  ☐ Instalar dependências npm
  ☐ Atualizar .env
  ☐ Verificar ficheiros criados
  ☐ Testar servidor GraphQL

FASE 3: Resolvers Apollo Upload
  ☐ Criar UploadScalar type
  ☐ Adicionar ao AppModule
  ☐ Implementar uploadSong mutation
  ☐ Criar função streamToBuffer

FASE 4: Frontend
  ☐ Instalar dependências npm
  ☐ Configurar Apollo Client com upload
  ☐ Criar UploadSongForm component
  ☐ Integrar em App.tsx

FASE 5: Testes
  ☐ Testar upload de música
  ☐ Testar GraphQL queries
  ☐ Testar criação de playlist
  ☐ Testar adição de música
  ☐ Verificar ficheiros no Supabase
  ☐ Verificar dados no BD

OPCIONAL: Melhorias
  ☐ Remover músicas de playlists
  ☐ Deletar músicas do storage
  ☐ Criar pastas
  ☐ Organizar playlists em pastas
  ☐ Likes em playlists e músicas
  ☐ Compartilhamento público
  ☐ Versioning de ficheiros
```

---

## Troubleshooting

### Erro: "CORS policy"
**Solução:** Verifique CORS do bucket no Supabase Dashboard

### Erro: "Upload not defined"
**Solução:** Instale `graphql-upload` e `apollo-upload-client`

### Erro: "Database connection"
**Solução:** Verifique variáveis `DATABASE_URL_SUPABASE` e `SUPABASE_ANON_KEY`

### Erro: "Ficheiro muito grande"
**Solução:** Configure limite no backend:
```typescript
// main.ts
app.use(express.json({ limit: '50mb' }));
```

### Erro: "Token inválido"
**Solução:** Verifique que `JWT_SECRET` é consistente entre login e upload

---

## Documentação de Referência

- [FRONTEND_FLOW.md](./FRONTEND_FLOW.md) - Fluxo completo de frontend
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - Diagrama de entidades
- [Supabase Storage Docs](https://supabase.com/docs/guides/storage)
- [Apollo Upload Client](https://github.com/jaydenseric/apollo-upload-client)
- [NestJS GraphQL Uploads](https://docs.nestjs.com/graphql/subscriptions#graphql-file-uploads)
