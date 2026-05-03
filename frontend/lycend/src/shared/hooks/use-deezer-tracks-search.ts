import { useState, useCallback } from 'react';
import { graphqlRequest } from '@shared/services/graphql';
import { useAuth } from '../../app/providers/context/AuthContext';

export interface DeezerTrackSearchResult {
  id: string;
  title: string;
  artist: string;
  albumName: string;
  imageUrl?: string;
  durationSeconds?: number;
  externalUrl: string;
  source: string;
  audioUrl?: string;
}

interface UseDeezerTracksSearchResult {
  tracks: DeezerTrackSearchResult[];
  isLoading: boolean;
  error: string | null;
  search: (query: string, limit?: number) => Promise<void>;
  clearError: () => void;
}

export function useDeezerTracksSearch(): UseDeezerTracksSearchResult {
  const { accessToken } = useAuth();
  const [tracks, setTracks] = useState<DeezerTrackSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(
    async (query: string, limit: number = 20) => {
      if (!query.trim()) {
        setTracks([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await graphqlRequest<{ searchDeezerTracks: DeezerTrackSearchResult[] }>(
          `query SearchDeezerTracks($query: String!, $limit: Int) {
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
          }`,
          { query, limit },
          accessToken,
        );

        setTracks(response?.searchDeezerTracks || []);
      } catch (err: any) {
        setError(err.message || 'Erro ao buscar músicas');
        setTracks([]);
      } finally {
        setIsLoading(false);
      }
    },
    [accessToken],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return { tracks, isLoading, error, search, clearError };
}
