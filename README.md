## TODO: Integração Sidebar com Backend

Atualmente, a Sidebar (menu lateral) utiliza dados mockados para playlists e artistas (`MOCK_PLAYLISTS` e `MOCK_FOLLOWING_ARTISTS`).

**Para migrar para dados reais:**
- Integrar as queries GraphQL para buscar playlists e artistas do usuário autenticado.
- Substituir o uso dos mocks pelos dados vindos do backend.
- O seletor "Playlists / Artists" deve alternar entre os dados reais recebidos.

**Arquivos principais:**
- `src/shared/ui/layout/Sidebar.tsx`
- Remover todas as referências a `MOCK_PLAYLISTS` e `MOCK_FOLLOWING_ARTISTS`.

**Dica:**
Utilizar hooks de data-fetching (ex: `useQuery` do React Query + Apollo/urql) para buscar os dados e manter a UI sincronizada com o backend.
*This project has been created as part of the 42 curriculum by asobrinh, maalmeid, nkiampav, jpanzo*
