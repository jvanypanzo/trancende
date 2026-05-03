import { useState, useCallback } from 'react';
import {
  searchDeezerPlaylists,
  getTrendingDeezerPlaylists,
  type ExternalPlaylist,
} from '../services/deezer';
import { useAuth } from '../../app/providers/context/AuthContext';

interface UseDeezerSearchResult {
  playlists: ExternalPlaylist[];
  isLoading: boolean;
  error: string | null;
  search: (query: string, limit?: number) => Promise<void>;
  getTrending: (limit?: number) => Promise<void>;
  clearError: () => void;
}

export function useDeezerSearch(): UseDeezerSearchResult {
  const { token } = useAuth();
  const [playlists, setPlaylists] = useState<ExternalPlaylist[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(
    async (query: string, limit: number = 10) => {
      if (!query.trim()) {
        setPlaylists([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const results = await searchDeezerPlaylists(query, limit, token);
        setPlaylists(results);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to search Deezer';
        setError(errorMessage);
        setPlaylists([]);
      } finally {
        setIsLoading(false);
      }
    },
    [token],
  );

  const getTrending = useCallback(
    async (limit: number = 20) => {
      setIsLoading(true);
      setError(null);

      try {
        const results = await getTrendingDeezerPlaylists(limit, token);
        setPlaylists(results);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch trending playlists';
        setError(errorMessage);
        setPlaylists([]);
      } finally {
        setIsLoading(false);
      }
    },
    [token],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    playlists,
    isLoading,
    error,
    search,
    getTrending,
    clearError,
  };
}
