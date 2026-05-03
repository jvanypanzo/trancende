# External Playlists Module

Este módulo fornece integração com APIs de música externas, permitindo buscar playlists e músicas de serviços como Deezer.

## Features

- ✅ Buscar playlists no Deezer por query
- ✅ Obter detalhes completos de uma playlist com suas tracks
- ✅ Listar playlists em tendência no Deezer
- ✅ Tratamento de erros e rate limiting da API Deezer
- ✅ Timeout para evitar bloqueios na requisição

## GraphQL Queries

### 1. Buscar playlists no Deezer

```graphql
query {
  searchDeezerPlaylists(query: "jazz", limit: 10) {
    id
    title
    description
    author
    tracksCount
    imageUrl
    externalUrl
    source
  }
}
```

**Parâmetros:**
- `query` (String, obrigatório): Termo de busca
- `limit` (Int, opcional): Número máximo de resultados (padrão: 10)

### 2. Obter detalhes de uma playlist

```graphql
query {
  getDeezerPlaylistDetails(playlistId: "1234567890") {
    id
    title
    description
    author
    tracksCount
    imageUrl
    externalUrl
    source
    tracks {
      id
      title
      artist
      albumName
      durationSeconds
      imageUrl
      externalUrl
    }
  }
}
```

**Parâmetros:**
- `playlistId` (String, obrigatório): ID da playlist no Deezer

### 3. Listar playlists em tendência

```graphql
query {
  getTrendingDeezerPlaylists(limit: 20) {
    id
    title
    description
    author
    tracksCount
    imageUrl
    externalUrl
    source
  }
}
```

**Parâmetros:**
- `limit` (Int, opcional): Número máximo de resultados (padrão: 20)

## Tipos GraphQL

### ExternalPlaylist
- `id` (String): ID único da playlist
- `title` (String): Nome da playlist
- `description` (String): Descrição da playlist
- `author` (String): Nome do criador
- `tracksCount` (Int): Quantidade de tracks
- `imageUrl` (String): URL da imagem
- `externalUrl` (String): URL na plataforma externa
- `source` (String): Fonte da playlist ('deezer', 'spotify', etc.)
- `tracks` ([ExternalTrack]): Lista de tracks da playlist
- `createdAt` (Date): Data de criação

### ExternalTrack
- `id` (String): ID único da track
- `title` (String): Nome da música
- `artist` (String): Artista
- `albumName` (String): Nome do álbum
- `imageUrl` (String): URL da capa do álbum
- `durationSeconds` (Int): Duração em segundos
- `externalUrl` (String): URL da música
- `source` (String): Fonte ('deezer', 'spotify', etc.)

## Tratamento de Erros

O serviço trata os seguintes erro especificamente:

- **400 Bad Request**: Query vazio ou ID inválido
- **404 Not Found**: Playlist não encontrada no Deezer
- **429 Too Many Requests**: Rate limit excedido na API Deezer
- **502 Bad Gateway**: Erro na API Deezer ou timeout

## Como Expandir

Para adicionar suporte a outras plataformas (Spotify, Apple Music, etc.):

1. Crie um novo serviço `{platform}.service.ts`
2. Implemente a mesma interface de resultados (ExternalPlaylist, ExternalTrack)
3. Adicione novos resolvers queries em `external-playlists.resolver.ts`
4. Atualize o campo `source` com a nova plataforma

## Configuração Futura

Se necessário adicionar API keys (para Deezer Pro ou outras plataformas):

1. Adicione no `.env`:
   ```
   DEEZER_API_KEY=sua_chave_aqui
   SPOTIFY_API_KEY=sua_chave_aqui
   ```

2. Atualize o `deezer.service.ts` para usar as env variables quando necessário
