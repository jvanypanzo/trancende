import { graphqlRequest } from './graphql';
import {
  SEARCH_DEEZER_PLAYLISTS_QUERY,
  GET_DEEZER_PLAYLIST_DETAILS_QUERY,
  GET_TRENDING_DEEZER_PLAYLISTS_QUERY,
  SEARCH_DEEZER_TRACKS_QUERY,
} from './deezer-queries';

export interface ExternalTrack {
  id: string;
  title: string;
  artist: string;
  albumName: string;
  imageUrl?: string;
  durationSeconds?: number;
  externalUrl: string;
  source: string;
}

export interface ExternalPlaylist {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  author: string;
  tracksCount: number;
  source: string;
  externalUrl: string;
  createdAt: string;
  tracks?: ExternalTrack[];
}

export interface DeezerArtist {
  id: string;
  name: string;
  picture: string;
  fans: number;
  albums: number;
  link: string;
  topTracks: ExternalTrack[];
}

/**
 * Search for playlists on Deezer
 * @param query - Search query
 * @param limit - Maximum number of results (default: 10)
 * @param token - Optional authentication token
 */
export async function searchDeezerPlaylists(
  query: string,
  limit: number = 10,
  token?: string,
): Promise<ExternalPlaylist[]> {
  try {
    const response = await graphqlRequest<{ searchDeezerPlaylists: ExternalPlaylist[] }>(
      SEARCH_DEEZER_PLAYLISTS_QUERY,
      { query, limit },
      token,
    );
    return response.searchDeezerPlaylists;
  } catch (error) {
    console.error('Failed to search Deezer playlists:', error);
    throw error;
  }
}

/**
 * Get detailed information about a Deezer playlist including its tracks
 * @param playlistId - Deezer playlist ID
 * @param token - Optional authentication token
 */
export async function getDeezerPlaylistDetails(
  playlistId: string,
  token?: string,
): Promise<ExternalPlaylist> {
  try {
    const response = await graphqlRequest<{ getDeezerPlaylistDetails: ExternalPlaylist }>(
      GET_DEEZER_PLAYLIST_DETAILS_QUERY,
      { playlistId },
      token,
    );
    return response.getDeezerPlaylistDetails;
  } catch (error) {
    console.error('Failed to get Deezer playlist details:', error);
    throw error;
  }
}

/**
 * Get trending playlists from Deezer
 * @param limit - Maximum number of results (default: 20)
 * @param token - Optional authentication token
 */
export async function getTrendingDeezerPlaylists(
  limit: number = 20,
  token?: string,
): Promise<ExternalPlaylist[]> {
  try {
    const response = await graphqlRequest<{ getTrendingDeezerPlaylists: ExternalPlaylist[] }>(
      GET_TRENDING_DEEZER_PLAYLISTS_QUERY,
      { limit },
      token,
    );
    return response.getTrendingDeezerPlaylists;
  } catch (error) {
    console.error('Failed to get trending Deezer playlists:', error);
    throw error;
  }
}

/**
 * Search for tracks on Deezer
 * @param query - Search query
 * @param limit - Maximum number of results (default: 20)
 * @param token - Optional authentication token
 */
export async function searchDeezerTracks(
  query: string,
  limit: number = 20,
  token?: string,
): Promise<ExternalTrack[]> {
  try {
    const response = await graphqlRequest<{ searchDeezerTracks: ExternalTrack[] }>(
      SEARCH_DEEZER_TRACKS_QUERY,
      { query, limit },
      token,
    );
    return response.searchDeezerTracks;
  } catch (error) {
    console.error('Failed to search Deezer tracks:', error);
    throw error;
  }
}

/**
 * Get artist details from Deezer
 * @param artistName - Artist name to search for
 * @param token - Optional authentication token
 */
export async function getDeezerArtistDetails(
  artistName: string,
  token?: string,
): Promise<DeezerArtist> {
  try {
    const response = await graphqlRequest<{ getDeezerArtistDetails: string }>(
      `query GetArtistDetails($artistName: String!) {
        getDeezerArtistDetails(artistName: $artistName)
      }`,
      { artistName },
      token,
    );
    const artistData = JSON.parse(response.getDeezerArtistDetails);
    return artistData;
  } catch (error) {
    console.error('Failed to get Deezer artist details:', error);
    throw error;
  }
}

/**
 * Get trending/chart artists from Deezer
 * @param limit - Maximum number of artists (default: 6)
 * @param token - Optional authentication token
 */
export async function getTrendingDeezerArtists(
  limit: number = 6,
  token?: string,
): Promise<Array<{ id: string; name: string; picture: string; fans: number; albums: number; link: string }>> {
  try {
    const response = await graphqlRequest<{ getTrendingDeezerArtists: string }>(
      `query GetTrendingArtists($limit: Int) {
        getTrendingDeezerArtists(limit: $limit)
      }`,
      { limit },
      token,
    );
    return JSON.parse(response.getTrendingDeezerArtists);
  } catch (error) {
    console.error('Failed to get trending Deezer artists:', error);
    throw error;
  }
}
