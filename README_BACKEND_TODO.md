# Backend TODO: Integração com Frontend

Este arquivo serve para listar e organizar tudo que o backend precisa implementar para o frontend funcionar 100% integrado, sem mocks.
## Artistas
- Buscar todos os artistas disponíveis
- Buscar artistas seguidos pelo usuário logado
- Buscar detalhes de um artista específico (por id)
- Campos: `id`, `name`, `imageUrl`, `followers`, `bio`, `playlists[]`, `songs[]`
- Autenticação: Sim (para seguidos), Não (para explorar todos)

## Playlists
- Buscar playlists recomendadas para o usuário logado
- Buscar playlists do próprio usuário
- Buscar detalhes de uma playlist específica (por id)
- Buscar playlists públicas de um artista
- Campos: `id`, `title`, `description`, `imageUrl`, `owner`, `color`, `songs[]`, `followers`
- Autenticação: Sim (para pessoais/recomendadas), Não (para públicas)


## Endpoints/Queries necessários

### 1. Playlists
- Buscar playlists recomendadas para o usuário logado
- Buscar playlists do próprio usuário
- Buscar detalhes de uma playlist específica (por id)
- Campos: `id`, `title`, `description`, `imageUrl`, `owner`, `color`, `songs[]`
- Autenticação: Sim (JWT)

### 2. Library
- Buscar todas as playlists do usuário logado
- Campos: `id`, `title`, `imageUrl`, `owner`, etc.
- Autenticação: Sim

### 3. Search
- Buscar categorias de músicas/playlists
- Campos: `id`, `name`, `color`, `imageUrl`
- Autenticação: Não obrigatório

### 4. Sidebar
- Buscar playlists recentes do usuário
- Buscar artistas seguidos pelo usuário
- Campos playlists: `id`, `title`, `imageUrl`, `owner`
- Campos artistas: `id`, `name`, `imageUrl`, `followers`
- Autenticação: Sim

### 5. Chat
- Buscar lista de usuários para chat
- Campos: `id`, `username`, `avatar`, `status`, etc.
- Autenticação: Sim

### 6. TopBar/User
- Buscar dados do usuário logado
- Campos: `id`, `name`, `avatarUrl`, etc.
- Autenticação: Sim

### 7. Followers/Following
- Buscar seguidores e seguidos do usuário logado
- Campos: `id`, `name`, `avatarUrl`
- Autenticação: Sim

---

**Regras:**
-
---

## Integração Sidebar (Playlists e Artistas)

O componente Sidebar do frontend está pronto para consumir dados reais de playlists e artistas do backend. Atualmente, os hooks `setDbPlaylists` e `setDbArtists` estão preparados para receber os dados vindos de queries GraphQL/REST.

**O que precisa ser feito:**
- Implementar endpoints/queries para:
	- Buscar playlists do usuário autenticado (recentes e todas)
	- Buscar artistas seguidos pelo usuário autenticado
- O frontend espera receber objetos com os campos:
	- Playlists: `id`, `title`, `imageUrl`, `owner`
	- Artistas: `id`, `name`, `imageUrl`, `followers`
- O frontend já está preparado para consumir esses dados via integração (ver Sidebar.tsx).
- Quando o backend estiver pronto, basta integrar as chamadas no hook `loadLibrary` do Sidebar.

**Dica:**
Retorne listas vazias caso o usuário não tenha playlists/artistas, para evitar erros de renderização.

**Arquivo relacionado:**
frontend/lycend/src/shared/ui/layout/Sidebar.tsx

---

## Integração Library (Playlists do Usuário)

A página Library do frontend está pronta para consumir playlists reais do backend. O hook `useEffect` já está preparado para receber os dados vindos de uma query GraphQL/REST.

**O que precisa ser feito:**
- Implementar endpoint/query para buscar todas as playlists do usuário autenticado.
- O frontend espera receber uma lista de objetos com os campos: `id`, `title`, `imageUrl`, `owner`, etc.
- Quando o backend estiver pronto, basta integrar a chamada no hook `fetchPlaylists` da página Library.

**Arquivo relacionado:**
frontend/lycend/src/pages/library/index.tsx

---

## Integração Profile (Perfil do Usuário)

O componente Profile do frontend está pronto para consumir dados reais do backend. Os hooks de estado já estão preparados para receber playlists, seguidores e seguidos vindos de queries GraphQL/REST.

**O que precisa ser feito:**
- Implementar endpoints/queries para:
	- Buscar playlists públicas do usuário
	- Buscar seguidores do usuário
	- Buscar usuários seguidos pelo usuário
- O frontend espera receber listas de objetos com os campos:
	- Playlists: `id`, `title`, `imageUrl`, `owner`, `songs[]`
	- Seguidores/Seguidos: `id`, `name`, `avatarUrl`
- O frontend já está preparado para consumir esses dados via integração (ver Profile.tsx).
- Quando o backend estiver pronto, basta integrar as chamadas nos hooks de estado do Profile.

**Arquivo relacionado:**
frontend/lycend/src/entities/user/ui/Profile.tsx

---

---

---
- Sempre que encontrar uma nova necessidade, adicione aqui!
- Todos os endpoints devem retornar os campos necessários para renderização das telas.
- Autenticação JWT nas rotas privadas.
- Hierarquia por módulos (ex: playlists, users, categories, etc).

---

**Última atualização:** 17/04/2026

# TODO: Backend - Sistema de Notificações

## Objetivo
Implementar um módulo de notificações para que o frontend possa exibir notificações reais do usuário autenticado (em vez de dados mockados).

---

## Requisitos

### 1. Entidade Notification
- Tabela no banco de dados para armazenar notificações.
- Campos sugeridos:
  - `id: string`
  - `userId: string` (usuário destinatário)
  - `type: string` (ex: 'new_release', 'friend_activity', 'playlist_update', 'follow')
  - `title: string`
  - `body: string`
  - `imageUrl: string | null`
  - `timestamp: Date`
  - `read: boolean`

### 2. GraphQL
- Type Notification (ObjectType)
- Query: `myNotifications`: retorna notificações do usuário autenticado (ordenadas por data desc)
- Mutation: `markNotificationRead(id: string)`: marca uma notificação como lida
- Mutation: `markAllNotificationsRead`: marca todas como lidas

### 3. Service/Resolver
- Service para buscar, criar e atualizar notificações
- Resolver para expor as queries/mutações
- Garantir que só o usuário autenticado acesse suas notificações

### 4. Exemplo de uso no frontend
- O frontend espera um endpoint GraphQL para buscar as notificações do usuário autenticado (usando o token JWT)
- Exemplo de query:
```graphql
query {
  myNotifications {
    id
    type
    title
    body
    imageUrl
    timestamp
    read
  }
}
```

---

## Observações
- O frontend já está preparado para consumir notificações reais, basta implementar o backend.
- Após implementar, avisar o frontend para remover o uso de MOCK_NOTIFICATIONS e integrar com a API real.

---

## Checklist rápido
- [ ] Entidade Notification criada
- [ ] Migration/tabela criada
- [ ] Service/Resolver implementados
- [ ] Queries/mutações GraphQL expostas
- [ ] Testado com autenticação
- [ ] Documentado para o frontend
