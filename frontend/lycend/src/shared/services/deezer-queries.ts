export const SEARCH_DEEZER_PLAYLISTS_QUERY = `
  query SearchDeezerPlaylists($query: String!, $limit: Int) {
    searchDeezerPlaylists(query: $query, limit: $limit) {
      id
      title
      description
      imageUrl
      author
      tracksCount
      source
      externalUrl
      createdAt
    }
  }
`;

export const GET_DEEZER_PLAYLIST_DETAILS_QUERY = `
  query GetDeezerPlaylistDetails($playlistId: String!) {
    getDeezerPlaylistDetails(playlistId: $playlistId) {
      id
      title
      description
      imageUrl
      author
      tracksCount
      source
      externalUrl
      createdAt
      tracks {
        id
        title
        artist
        albumName
        imageUrl
        durationSeconds
        externalUrl
        source
        audioUrl
      }
    }
  }
`;

export const GET_TRENDING_DEEZER_PLAYLISTS_QUERY = `
  query GetTrendingDeezerPlaylists($limit: Int) {
    getTrendingDeezerPlaylists(limit: $limit) {
      id
      title
      description
      imageUrl
      author
      tracksCount
      source
      externalUrl
      createdAt
    }
  }
`;

export const SEARCH_DEEZER_TRACKS_QUERY = `
  query SearchDeezerTracks($query: String!, $limit: Int) {
    searchDeezerTracks(query: $query, limit: $limit) {
      id
      title
      artist
      albumName
      imageUrl
      durationSeconds
      externalUrl
      source
      audioUrl
    }
  }
`;
