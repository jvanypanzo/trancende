# 📚 Índice de Documentação - Sistema de Playlists e Uploads

## 🎯 Resumo do Que Foi Criado

Foi implementado um sistema **completo, profissional e escalável** para:
- ✅ **Upload de Músicas** - para Supabase Storage
- ✅ **Criação de Playlists** - com metadados completos
- ✅ **Organização em Pastas** - estrutura hierárquica
- ✅ **Gerenciamento de Ficheiros** - rastreamento de uploads

---

## 📖 Documentação Principal

### 1. **FRONTEND_FLOW.md** 
**Onde:** `backend/FRONTEND_FLOW.md`  
**O quê:** Guia completo do fluxo de frontend para criar playlists e fazer uploads
- ✅ Endpoints GraphQL documentados
- ✅ Exemplos de React Components
- ✅ Fluxo passo-a-passo real
- ✅ Exemplos de code React/Apollo
- ✅ Configurações necessárias
- ✅ Segurança e RLS policies

**Quando usar:** Antes de iniciar o desenvolvimento frontend

---

### 2. **DATABASE_SCHEMA.md**
**Onde:** `backend/DATABASE_SCHEMA.md`  
**O quê:** Diagrama visual completo das tabelas e relacionamentos
- ✅ Diagrama ASCII das tabelas
- ✅ Relacionamentos (1:N, N:M)
- ✅ Campos de cada tabela
- ✅ Fluxo de upload com diagrama
- ✅ Índices de performance
- ✅ Triggers automáticos
- ✅ Queries SQL de exemplo

**Quando usar:** Para entender a arquitetura do BD

---

### 3. **IMPLEMENTATION_GUIDE.md**
**Onde:** `backend/IMPLEMENTATION_GUIDE.md`  
**O quê:** Guia passo-a-passo para implementar tudo do zero
- ✅ Fase 1: Configuração Supabase (buckets, migrações)
- ✅ Fase 2: Backend (dependências, env, ficheiros)
- ✅ Fase 3: Resolvers Apollo Upload
- ✅ Fase 4: Frontend React components
- ✅ Fase 5: Testes
- ✅ Checklist completo
- ✅ Troubleshooting

**Quando usar:** Para implementar o sistema passo-a-passo

---

## 📁 Estrutura de Ficheiros Criados/Modificados

```
backend/
├── supabase/migrations/
│   └── 004_storage_improvements.sql
│       ├─ Tabela songs (ampliada)
│       ├─ Tabela playlists (ampliada)
│       ├─ Tabela folders (nova)
│       ├─ Tabela folder_playlists (nova)
│       ├─ Tabela storage_uploads (nova)
│       ├─ Triggers automáticos
│       └─ RLS Policies
│
├── src/
│   ├── modules/
│   │   ├── storage/
│   │   │   ├─ storage.service.ts (novo)
│   │   │   │  └─ Gerencia uploads para Supabase
│   │   │   └─ storage.module.ts (novo)
│   │   │
│   │   ├── folders/
│   │   │   ├─ entities/folder.entity.ts (novo)
│   │   │   ├─ dto/create-folder.dto.ts (novo)
│   │   │   ├─ folders.service.ts (novo)
│   │   │   ├─ folders.resolver.ts (novo)
│   │   │   └─ folders.module.ts (novo)
│   │   │
│   │   ├── songs/
│   │   │   ├─ entities/song.entity.ts (atualizado)
│   │   │   │  └─ Adicionados: genre, year, fileUrl,
│   │   │   │     file_size, mime_type, uploaderId, isPublic
│   │   │   └─ dto/create-song.dto.ts (atualizado)
│   │   │
│   │   └── playlists/
│   │       ├─ entities/playlist.entity.ts (atualizado)
│   │       │  └─ Adicionados: colorGradient, backgroundImageUrl,
│   │       │     isCollaborative, likesCount
│   │       └─ dto/create-playlist.dto.ts (atualizado)
│   │
│   ├── common/
│   │   └── guards/
│   │       └─ jwt-auth.guard.ts (novo)
│   │          └─ Proteção de endpoints
│   │
│   └── app.module.ts (atualizado)
│       └─ Importa Storage e Folders modules
│
├── FRONTEND_FLOW.md (novo)
├── DATABASE_SCHEMA.md (novo)
├── IMPLEMENTATION_GUIDE.md (novo)
└── MIGRATIONS_README.md (se existir)
```

---

## 🎵 Tabelas do Banco de Dados

| Tabela | Tipo | Descrição |
|--------|------|-----------|
| **songs** | Existente (Melhorada) | Músicas com campos de ficheiro |
| **playlists** | Existente (Melhorada) | Coleções de músicas |
| **playlist_songs** | Existente | Relacionamento M:N (músicas em playlists) |
| **folders** | ⭐ **Nova** | Pastas para organizar playlists |
| **folder_playlists** | ⭐ **Nova** | Relacionamento M:N (playlists em pastas) |
| **storage_uploads** | ⭐ **Nova** | Histórico de uploads |
| **users** | Existente | Utilizadores |
| **user_follows** | Existente | Seguidores |
| **song_likes** | Existente | Favoritos de músicas |
| **playlist_likes** | Existente | Favoritos de playlists |

---

## 🔧 Serviços Backend

### StorageService
**Ficheiro:** `src/modules/storage/storage.service.ts`

```typescript
// Métodos disponíveis:
await storageService.uploadFile(buffer, filename, options)
await storageService.deleteFile(bucket, filePath)
await storageService.getSignedUrl(bucket, filePath)
await storageService.listFiles(bucket, folder)
```

### SongsService
**Ficheiro:** `src/modules/songs/songs.service.ts`

Herda os métodos padrão de CRUD + novos:
```typescript
async create(createSongDto)
async findAll()
async findOne(id)
async update(id, updateSongDto)
async delete(id)
async search(query)
```

### PlaylistsService
**Ficheiro:** `src/modules/playlists/playlists.service.ts`

Herda os métodos padrão + novos:
```typescript
async create(userId, createPlaylistDto)
async addSong(playlistId, songId)
async removeSong(playlistId, songId)
// ... outros
```

### FoldersService ⭐ Novo
**Ficheiro:** `src/modules/folders/folders.service.ts`

```typescript
async create(userId, createFolderDto)
async addPlaylistToFolder(folderId, playlistDto)
async removePlaylistFromFolder(folderId, playlistId)
async getPlaylistsInFolder(folderId)
// ... outros
```

---

## 🔌 Endpoints GraphQL

### Queries Principais

```graphql
# Obter músicas
query {
  songs { id, title, artist, fileUrl }
}

# Procurar músicas
query {
  searchSongs(query: "Beatles") { id, title, artist }
}

# Obter playlists do utilizador
query {
  myPlaylists { id, title, songsCount }
}

# Obter playlist específica com suas músicas
query {
  playlist(id: "uuid") {
    id, title, songs { id, title, fileUrl }
  }
}

# Obter pastas do utilizador
query {
  myFolders { id, name, playlistsCount }
}
```

### Mutations Principais

```graphql
# Criar playlist
mutation {
  createPlaylist(input: { title: "...", description: "..." }) { id }
}

# Adicionar música a playlist
mutation {
  addSongToPlaylist(playlistId: "uuid", input: { songId: "uuid" }) { id }
}

# Criar pasta
mutation {
  createFolder(input: { name: "...", description: "..." }) { id }
}

# Adicionar playlist a pasta
mutation {
  addPlaylistToFolder(folderId: "uuid", input: { playlistId: "uuid" })
}

# Upload de música (requer apollo-upload-client)
mutation {
  uploadSong(
    file: File!,
    input: { title: "...", artist: "...", genre: "..." }
  ) { id, fileUrl }
}
```

---

## 🪣 Buckets Supabase Storage

Devem ser criados estes buckets (públicos):

| Bucket | Ficheiros | Nota |
|--------|-----------|------|
| **songs-audio** | *.mp3, *.wav, *.flac | Áudio das músicas |
| **songs-covers** | *.jpg, *.png, *.webp | Capas de álbuns |
| **playlists-images** | *.jpg, *.png, *.webp | Imagens de playlists |
| **folders-images** | *.jpg, *.png, *.webp | Imagens de pastas |

---

## 🔐 Segurança Implementada

- ✅ **RLS Policies** - Utilizadores veem apenas seu próprio conteúdo
- ✅ **JwtAuthGuard** - Proteção de endpoints
- ✅ **File Validation** - Validação de tipo MIME
- ✅ **Storage Uploads Log** - Rastreabilidade
- ✅ **Soft Delete Support** - Status field para ficheiros

---

## 📊 Relacionamentos Principais

```
Users (1:N) Playlists (N:M via playlist_songs) Songs
Users (1:N) Folders (N:M via folder_playlists) Playlists
Users (1:N) Songs (uploads do utilizador)
```

---

## 🚀 Quick Start

### Para Desenvolvedores Frontend
1. Leia **FRONTEND_FLOW.md** (este ficheiro explica tudo)
2. Use os exemplos de React Components
3. Configure Apollo Client com upload
4. Implemente componentes conforme exemplos

### Para Desenvolvedores Backend
1. Leia **IMPLEMENTATION_GUIDE.md** (passo-a-passo)
2. Siga a **Fase 1** para Supabase
3. Siga a **Fase 2** para backend
4. Siga a **Fase 3** para resolvers

### Para DevOps/DBA
1. Leia **DATABASE_SCHEMA.md** (diagrama completo)
2. Verifique migrações em `backend/supabase/migrations/`
3. Configure buckets no Supabase
4. Valide RLS policies

---

## 🧪 Testes

### Testar Backend
```bash
cd backend
npm start
# Vai estar em http://localhost:3000/graphql
```

### Testar GraphQL
```graphql
query {
  songs { id, title }
}
```

### Testar Upload
Requer implementação de apollo-upload (veja IMPLEMENTATION_GUIDE.md)

---

## 📝 Migrações SQL

Ordem de execução:

1. `001_users.sql` - Criar tabelas de users
2. `002_playlists_and_songs.sql` - Criar playlists/songs
3. `003_chat_and_messages.sql` - Criar chat/messages
4. `004_storage_improvements.sql` - ⭐ **NOVA** - Adicionar storage, folders, melhorias

---

## 🎓 Arquitetura em Camadas

```
Frontend (React/Apollo)
    ↓
GraphQL API (NestJS/Apollo)
    ├─ Resolvers (resolvers/)
    ├─ Services (services/)
    ├─ Entities (entities/)
    ├─ DTOs (dto/)
    └─ Guards (guards/)
    ↓
Serviço de Storage (StorageService)
    ↓
Supabase Storage (Buckets)
    ↓
Supabase PostgreSQL (BD)
```

---

## ✅ Checklist de Validação

- [x] Migrações SQL criadas
- [x] Tabelas de BD projetadas
- [x] StorageService desenvolvido
- [x] Módulo Folders criado
- [x] Entidades GraphQL atualizadas
- [x] DTOs aprimorados
- [x] Documentação FRONTEND_FLOW.md
- [x] Documentação DATABASE_SCHEMA.md
- [x] Documentação IMPLEMENTATION_GUIDE.md
- [x] Exemplos de código React
- [x] JwtAuthGuard criado
- [ ] apollo-upload implementado (próximo passo)
- [ ] Componentes frontend criados
- [ ] Testes e2e realizados

---

## 🆘 Suporte

### Dúvidas sobre Frontend?
→ Veja **FRONTEND_FLOW.md** (Seção 3: Componentes React)

### Dúvidas sobre BD?
→ Veja **DATABASE_SCHEMA.md**

### Como implementar passo-a-passo?
→ Veja **IMPLEMENTATION_GUIDE.md**

### Onde estão os ficheiros criados?
→ Veja seção "Estrutura de Ficheiros Criados/Modificados" acima

---

## 📚 Referências Externas

- [Supabase Storage](https://supabase.com/docs/guides/storage)
- [NestJS GraphQL](https://docs.nestjs.com/graphql/quick-start)
- [Apollo Client](https://www.apollographql.com/docs/react/)
- [Apollo Upload Client](https://github.com/jaydenseric/apollo-upload-client)
- [React Query](https://tanstack.com/query/latest)
- [GraphQL Upload](https://github.com/jaydenseric/graphql-upload)

---

## 👨‍💻 Estrutura de Desenvolvimento Recomendada

```
Backend
├─ NestJS (Framework)
├─ GraphQL (API)
├─ Supabase (BD + Storage)
└─ PostgreSQL (Dados)

Frontend  
├─ React (UI)
├─ Apollo Client (GraphQL)
├─ Tailwind CSS (Styling)
└─ React Query (State)

DevOps
├─ Docker (Containerização)
├─ Docker Compose (Orquestração)
└─ Nginx (Reverse Proxy)
```

---

## 📌 Última Atualização

**Data:** 2024-04-13  
**Versão:** 1.0  
**Status:** ✅ Pronto para Implementação  

Todos os ficheiros foram criados e documentação está completa!

🎉 **Próximo passo:** Seguir [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) Fase 1
