import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../app/providers/context/AuthContext';
import { Link } from 'wouter';
import { TopBar } from '@ui/layout/TopBar';
import { Search as SearchIcon, Play, Music, Heart } from 'lucide-react';
import { MOCK_CATEGORIES } from '@lib/mock-data';
import { useDeezerSearch } from '@hooks/use-deezer-search';
import { useDeezerTracksSearch } from '@hooks/use-deezer-tracks-search';
import { graphqlRequest } from '@shared/services/graphql';
import { cn } from '@lib/utils';
import { sidebarEmitter } from '@shared/hooks/sidebar-emitter';

type SearchTab = 'playlists' | 'tracks';

export default function Search() {
  const { user, accessToken } = useAuth();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchTab>('playlists');
  const { playlists, isLoading: playlistsLoading, search: searchPlaylists } = useDeezerSearch();
  const { tracks, isLoading: tracksLoading, search: searchTracks } = useDeezerTracksSearch();
  const [likedTracks, setLikedTracks] = useState<Set<string>>(new Set());

  // Busca playlists
  useEffect(() => {
    if (!query.trim()) return;

    const timer = setTimeout(() => {
      if (activeTab === 'playlists') {
        searchPlaylists(query, 12);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query, activeTab, searchPlaylists]);

  // Busca músicas
  useEffect(() => {
    if (!query.trim()) return;

    const timer = setTimeout(() => {
      if (activeTab === 'tracks') {
        searchTracks(query, 50);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query, activeTab, searchTracks]);

  const handleToggleLike = async (track: any) => {
    if (!accessToken) return;

    const isLiked = likedTracks.has(track.id);

    try {
      setLikedTracks(prev => {
        const newSet = new Set(prev);
        if (isLiked) {
          newSet.delete(track.id);
        } else {
          newSet.add(track.id);
        }
        return newSet;
      });

      if (isLiked) {
        await graphqlRequest(
          `mutation UnlikeSong($songId: String!) { unlikeSong(songId: $songId) }`,
          { songId: track.id },
          accessToken,
        );
      } else {
        await graphqlRequest(
          `mutation LikeSong(
            $songId: String!
            $externalId: String
            $externalSource: String
            $title: String
            $artist: String
            $album: String
            $imageUrl: String
            $duration_ms: Float
          ) {
            likeSong(
              songId: $songId
              externalId: $externalId
              externalSource: $externalSource
              title: $title
              artist: $artist
              album: $album
              imageUrl: $imageUrl
              duration_ms: $duration_ms
            )
          }`,
          {
            songId: track.id,
            externalId: track.id,
            externalSource: 'deezer',
            title: track.title,
            artist: track.artist,
            album: track.albumName,
            imageUrl: track.imageUrl,
            duration_ms: (track.durationSeconds || 0) * 1000,
          },
          accessToken,
        );
      }
      
      // Notificar o sidebar que há mudanças em liked songs
      sidebarEmitter.emit('liked-songs');
    } catch (error) {
      console.error('Erro ao dar like:', error);
      // Revert on error
      setLikedTracks(prev => {
        const newSet = new Set(prev);
        if (isLiked) {
          newSet.add(track.id);
        } else {
          newSet.delete(track.id);
        }
        return newSet;
      });
    }
  };

  const isLoading = activeTab === 'playlists' ? playlistsLoading : tracksLoading;
  const hasResults = activeTab === 'playlists' ? playlists.length > 0 : tracks.length > 0;

  return (
    <div className="h-screen flex flex-col bg-[var(--color-background)] text-[var(--color-text-base)]">

      {/* HEADER FIXO */}
      <div className="sticky top-0 z-50 bg-[var(--color-background)] border-b border-[var(--color-border)]">
        <TopBar backgroundOpacity={1} className="p-0" />

        {/* SEARCH BAR */}
        <div className="px-6 pb-4 pt-3">
          <div className="relative w-full max-w-[520px]">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-subdued)]" />

            <input
              type="text"
              placeholder="What do you want to play?"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="
                w-full rounded-full py-3 pl-10 pr-4 text-sm outline-none
                bg-[var(--color-surface)]
                border border-[var(--color-border)]
                focus:border-[var(--color-primary)]
              "
            />
          </div>
        </div>

        {/* TABS */}
        {query && (
          <div className="px-6 flex gap-6 border-b border-[var(--color-border)]">
            <button
              onClick={() => setActiveTab('playlists')}
              className={cn(
                'py-3 px-2 text-sm font-medium border-b-2 transition',
                activeTab === 'playlists'
                  ? 'border-[var(--color-primary)] text-[var(--color-text-base)]'
                  : 'border-transparent text-[var(--color-text-subdued)] hover:text-[var(--color-text-base)]'
              )}
            >
              Playlists
            </button>
            <button
              onClick={() => setActiveTab('tracks')}
              className={cn(
                'py-3 px-2 text-sm font-medium border-b-2 transition',
                activeTab === 'tracks'
                  ? 'border-[var(--color-primary)] text-[var(--color-text-base)]'
                  : 'border-transparent text-[var(--color-text-subdued)] hover:text-[var(--color-text-base)]'
              )}
            >
              Tracks
            </button>
          </div>
        )}
      </div>

      {/* CONTENT SCROLLÁVEL */}
      <div className="flex-1 overflow-y-auto px-6 py-6">

        {/* LOADING */}
        {isLoading && (
          <div className="flex items-center justify-center py-24">
            <div className="animate-spin w-8 h-8 border-b-2 border-[var(--color-primary)] rounded-full" />
          </div>
        )}

        {/* PLAYLISTS TAB */}
        {!isLoading && activeTab === 'playlists' && hasResults && (
          <>
            <h2 className="text-xl font-bold mb-5">Playlists</h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {playlists.map((playlist) => (
                <div key={playlist.id} className="group">

                  <Link href={`/external-playlist/${playlist.id}`}>
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-[var(--color-surface)]">

                      <img
                        src={playlist.imageUrl || 'https://via.placeholder.com/200'}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />

                      {/* hover play */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                        <div className="bg-[var(--color-primary)] p-2 rounded-full">
                          <Play className="w-4 h-4 text-black" />
                        </div>
                      </div>

                    </div>
                  </Link>

                  <div className="mt-2">
                    <p className="text-sm font-semibold truncate">
                      {playlist.title}
                    </p>

                    <p className="text-xs text-[var(--color-text-subdued)] flex items-center gap-1">
                      <Music className="w-3 h-3" />
                      {playlist.author || 'Unknown'}
                    </p>

                    <p className="text-[10px] text-[var(--color-text-subdued)]">
                      {playlist.tracksCount} songs
                    </p>
                  </div>

                </div>
              ))}
            </div>
          </>
        )}

        {/* TRACKS TAB */}
        {!isLoading && activeTab === 'tracks' && hasResults && (
          <>
            <h2 className="text-xl font-bold mb-5">Tracks</h2>

            <div className="space-y-2">
              {tracks.map((track) => (
                <div
                  key={track.id}
                  className="group flex items-center gap-4 p-3 rounded-lg hover:bg-[var(--color-surface)] transition"
                >
                  {/* Image */}
                  <img
                    src={track.imageUrl || 'https://via.placeholder.com/48'}
                    alt={track.title}
                    className="w-12 h-12 rounded object-cover flex-shrink-0"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate text-sm">
                      {track.title}
                    </p>
                    <p className="text-xs text-[var(--color-text-subdued)] truncate">
                      {track.artist}
                    </p>
                  </div>

                  {/* Album */}
                  <div className="hidden sm:block text-xs text-[var(--color-text-subdued)] truncate max-w-[150px]">
                    {track.albumName}
                  </div>

                  {/* Duration */}
                  <div className="text-xs text-[var(--color-text-subdued)] flex-shrink-0">
                    {track.durationSeconds ? `${Math.floor(track.durationSeconds / 60)}:${String(track.durationSeconds % 60).padStart(2, '0')}` : '-'}
                  </div>

                  {/* Like Button */}
                  <button
                    onClick={() => handleToggleLike(track)}
                    className={cn(
                      'opacity-0 group-hover:opacity-100 transition-all p-2 rounded hover:bg-[var(--color-background)]',
                      likedTracks.has(track.id) ? 'opacity-100 text-[var(--color-primary)]' : 'text-[var(--color-text-subdued)]'
                    )}
                    title={likedTracks.has(track.id) ? 'Unlike' : 'Like'}
                  >
                    <Heart className="w-4 h-4" fill={likedTracks.has(track.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* BROWSE */}
        {!query && !isLoading && (
          <>
            <h2 className="text-xl font-bold mb-5">Browse all</h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {MOCK_CATEGORIES.map((category) => (
                <div
                  key={category.id}
                  onClick={() => setQuery(category.name)}
                  className={`relative aspect-square rounded-lg p-3 overflow-hidden cursor-pointer transition-transform hover:scale-105 ${category.color}`}
                >
                  <h3 className="text-white font-bold text-sm relative z-10">
                    {category.name}
                  </h3>

                  <img
                    src={category.imageUrl}
                    className="absolute bottom-0 right-0 w-16 h-16 opacity-80"
                  />
                </div>
              ))}
            </div>
          </>
        )}

        {/* EMPTY STATE */}
        {!isLoading && query && !hasResults && (
          <div className="text-center py-24">
            <Music className="w-10 h-10 mx-auto mb-3 text-[var(--color-text-subdued)]" />
            <p className="font-semibold">No {activeTab} found</p>
            <p className="text-sm text-[var(--color-text-subdued)]">
              Try another search
            </p>
          </div>
        )}

      </div>
    </div>
  );
}