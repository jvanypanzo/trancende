# Integração de Áudio - Guia de Implementação

## Status Atual
✅ Componente `AudioPlayer` criado e integrado ao App
✅ Contexto `PlayerContext` sincronizado com elemento `<audio>` HTML
✅ Estrutura preparada para receber URLs de áudio

## O que está faltando: URLs de Áudio

O player está **completamente funcional em termos de controle e UI**, mas **precisa de URLs reais de áudio** para reproduzir som.

### Problema
- As músicas não têm URLs de áudio (`audioUrl` está vazio)
- O Deezer API não fornece URLs públicas de áudio diretas (por questões de DRM/licença)
- Seu backend precisa fornecer essas URLs

## Soluções Possíveis

### 1. **Usar Backend para Servir Áudio** (Recomendado)
- Seu backend acessa a API Deezer com credenciais OAuth
- Gera URLs de preview/streaming legitimamente autorizadas
- Retorna `audioUrl` junto com os dados da música

#### Backend GraphQL Query
```graphql
query GetDeezerPlaylistDetails($playlistId: String!) {
  getDeezerPlaylistDetails(playlistId: $playlistId) {
    id
    title
    tracks {
      id
      title
      artist
      audioUrl  # ← Backend gera isso
      durationSeconds
    }
  }
}
```

#### Backend Implementation (NestJS)
```typescript
// deezer.resolver.ts
@Query(() => ExternalPlaylist)
async getDeezerPlaylistDetails(
  @Args('playlistId') playlistId: string,
): Promise<ExternalPlaylist> {
  const playlist = await this.deezerService.getPlaylistDetails(playlistId);
  
  // Adiciona URLs de áudio da API Deezer ou outro serviço
  const tracksWithAudio = await Promise.all(
    playlist.tracks.map(async (track) => ({
      ...track,
      audioUrl: await this.generateAudioUrl(track), // Gera URL legítima
    }))
  );
  
  return { ...playlist, tracks: tracksWithAudio };
}

private async generateAudioUrl(track: ExternalTrack): Promise<string> {
  // Opção 1: Use Deezer API com credenciais
  // const preview = track.preview; // Deezer retorna um preview
  
  // Opção 2: Use um proxy do seu backend
  // return `${this.backendUrl}/api/audio/preview/${track.id}`;
  
  // Opção 3: Gere um token temporário para acesso
  return `https://seu-backend.com/stream/${track.id}?token=${token}`;
}
```

### 2. **Usar URLs de Preview do Deezer** (Limitado)
Se o Deezer API retorna campos de preview:
```typescript
// Mape o preview URL para audioUrl
const audioUrl = track.preview || '';
```

### 3. **Integrar com Outro Serviço de Streaming**
- Spotify Web API (com OAuth)
- YouTube Music API
- SoundCloud API

## Como Testar Agora

### Teste com Arquivo Local
Para testar a funcionalidade, você pode adicionar um arquivo de áudio ao seu projeto:

1. Coloque um arquivo `.mp3` em `public/audio/sample.mp3`
2. Atualize `mock-data.ts`:

```typescript
const generateAudioUrl = (title: string): string => {
  // Usar áudio de teste
  return `${import.meta.env.VITE_API_URL}/public/audio/sample.mp3`;
};
```

### Teste com URL Pública
```typescript
const generateAudioUrl = (title: string): string => {
  // URL de um site que permite CORS (para teste)
  return 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
};
```

## Estrutura de Dados

### Song Interface
```typescript
interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  imageUrl: string;
  audioUrl?: string;  // ← URL para reprodução
}
```

### ExternalTrack (Deezer)
```typescript
interface ExternalTrack {
  id: string;
  title: string;
  artist: string;
  albumName: string;
  imageUrl?: string;
  durationSeconds?: number;
  externalUrl: string;
  source: string;
  audioUrl?: string;  // ← Será preenchido pelo backend
}
```

## Checklist de Implementação

- [ ] Backend retorna `audioUrl` nas queries GraphQL
- [ ] Frontend recebe `audioUrl` das APIs
- [ ] AudioPlayer sincroniza com o elemento `<audio>`
- [ ] Volume funciona
- [ ] Progress bar funciona
- [ ] Próxima/anterior música funciona
- [ ] CORS está configurado corretamente (se usando URL externa)

## Como AudioPlayer Funciona

```
┌─────────────────────────────────────────┐
│  PlayerContext (Estado)                  │
│  - currentSong                           │
│  - isPlaying                             │
│  - volume                                │
│  - progress                              │
└──────────────┬──────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────┐
│  AudioPlayer (useEffect listeners)       │
│  - Sincroniza isPlaying com <audio>      │
│  - Sincroniza volume com <audio>         │
│  - Sincroniza progress com <audio>       │
│  - Escuta timeupdate e enqueued          │
└──────────────┬──────────────────────────┘
               │
               ▼
      ┌────────────────────┐
      │  <audio> Element   │
      │  Reproduz áudio    │
      └────────────────────┘
```

## Próximos Passos

1. **Backend**: Implemente geração de `audioUrl` em suas queries GraphQL
2. **Frontend**: As mudanças já estão prontas para receber as URLs
3. **Teste**: Verifique se o áudio toca quando `audioUrl` é fornecida

## Links Úteis

- [Deezer API Docs](https://developers.deezer.com/api)
- [HTML5 Audio API](https://developer.mozilla.org/en-US/docs/Web/API/HTMLAudioElement)
- [CORS Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
