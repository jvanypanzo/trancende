import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@providers/AuthContext';
import { Link } from 'wouter';

import { TopBar } from '@ui/layout/TopBar';
import { Card } from '@ui/card/Card';
import { TrackList } from '@ui/layout/TrackList';

import { graphqlRequest } from '@shared/services/graphql';
import {
  getTrendingDeezerPlaylists,
  getTrendingDeezerArtists,
  ExternalPlaylist,
} from '@shared/services/deezer';

type PlaylistUI = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  owner: string;
  color: string;
  songs: any[];
  isExternal?: boolean;
};

const deezerToPlaylist = (album: ExternalPlaylist): PlaylistUI => {
  return {
    id: album.id,
    title: album.title,
    description: album.description ?? '',
    imageUrl: album.imageUrl ?? '',
    owner: album.author ?? 'Deezer',
    color: 'from-purple-500 to-pink-500',
    songs: album.tracks ?? [],
    isExternal: true,
  };
};

export default function Home() {
  const { accessToken } = useAuth();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [opacity, setOpacity] = useState(0);
  const [playlists, setPlaylists] = useState<PlaylistUI[]>([]);
  const [deezerAlbums, setDeezerAlbums] = useState<ExternalPlaylist[]>([]);
  const [artists, setArtists] = useState<any[]>([]);
  const [recentSongs, setRecentSongs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      setOpacity(Math.min(el.scrollTop / 200, 1));
    };

    el.addEventListener('scroll', handleScroll);
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);

      try {
        const query = `
          query GetPlaylists {
            playlists {
              id
              title
              imageUrl
              songsCount
            }
          }
        `;

        const recentUploadsQuery = `
          query GetRecentUploads($limit: Float) {
            recentUploads(limit: $limit) {
              id
              title
              artist
              album
              imageUrl
              duration_ms
              audioUrl
              createdAt
            }
          }
        `;

        const [localData, deezerData, artistsData, recentData] = await Promise.allSettled([
          graphqlRequest<{ playlists: PlaylistUI[] }>(
            query,
            {},
            accessToken ?? undefined
          ),
          getTrendingDeezerPlaylists(6),
          getTrendingDeezerArtists(8, accessToken ?? undefined),
          graphqlRequest<{ recentUploads: any[] }>(
            recentUploadsQuery,
            { limit: 12 },
            accessToken ?? undefined
          ),
        ]);

        const localPlaylists =
          localData.status === 'fulfilled'
            ? localData.value.playlists
            : [];

        const deezer =
          deezerData.status === 'fulfilled'
            ? deezerData.value
            : [];

        const recent =
          recentData.status === 'fulfilled'
            ? recentData.value.recentUploads
            : [];

        console.debug('[Home] Data fetch results:', {
          localPlaylists: localData.status,
          deezer: deezerData.status,
          artists: artistsData.status,
          recent: recentData.status,
        });

        if (deezerData.status === 'rejected') {
          console.error('[Home] Deezer playlists error:', deezerData.reason);
        }
        if (artistsData.status === 'rejected') {
          console.error('[Home] Deezer artists error:', artistsData.reason);
        }

        console.debug('[Home] Deezer albums data:', deezer);
        console.debug('[Home] Recent uploads:', recent);

        setPlaylists(localPlaylists);
        setDeezerAlbums(deezer);
        setRecentSongs(recent);

        // Use dedicated chart artists endpoint for real artist data
        if (artistsData.status === 'fulfilled' && artistsData.value.length > 0) {
          const chartArtists = artistsData.value.slice(0, 6).map((a) => ({
            id: a.id,
            name: a.name,
            picture: a.picture,
          }));
          console.debug('[Home] chartArtists:', chartArtists);
          setArtists(chartArtists);
        } else {
          // Fallback: extract from deezer playlist authors if chart API failed
          console.warn('[Home] Chart artists API failed, falling back to playlist authors');
          const fallbackArtists = deezer
            .map((album, idx) => ({
              id: album.id || `deezer-${idx}`,
              name: (album.author || album.title || 'Unknown').toString(),
              picture: album.imageUrl ?? '',
            }))
            .filter((a, i, self) => {
              const normalized = (s: string) => s.trim().toLowerCase();
              return i === self.findIndex(t => normalized(t.name) === normalized(a.name));
            })
            .slice(0, 6);
          setArtists(fallbackArtists);
        }
      } catch (err) {
        console.error('[Home] Fetch error:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [accessToken]);

  return (
    <div className="h-full w-full flex flex-col bg-[var(--color-background)] overflow-hidden">

      <div className="relative">
        <TopBar
          backgroundOpacity={opacity}
          className="absolute w-full z-20"
        />
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth"
      >
        <div className="pt-24 px-6 pb-12 flex flex-col gap-6">

          {loading ? (
            <div className="flex items-center justify-center h-64 text-[var(--color-text-subdued)] font-black uppercase tracking-widest text-[10px]">
              Sincronizando Lycend...
            </div>
          ) : (
            <>
              {/* MADE FOR YOU */}
              {deezerAlbums.length > 0 && (
                <section>
                  <h2 className="text-2xl font-black text-[var(--color-text-base)] mb-5 tracking-tighter italic">
                    Made For You Transcender
                  </h2>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
                    {deezerAlbums.map((album) => (
                      <Card
                        key={album.id}
                        item={deezerToPlaylist(album)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* RECENT UPLOADS FROM LYCEND */}
              {recentSongs.length > 0 && (
                <section>
                  <h2 className="text-2xl font-black text-[var(--color-text-base)] mb-5 tracking-tighter italic">
                    Recent Uploads from Lycend
                  </h2>

                  <TrackList 
                    songs={recentSongs.map((song: any) => ({
                      id: song.id,
                      title: song.title,
                      artist: song.artist,
                      album: song.album || '',
                      duration: song.duration_ms ? Math.floor(song.duration_ms / 1000) : 0,
                      imageUrl: song.imageUrl || '',
                      audioUrl: song.audioUrl || '',
                      createdAt: song.createdAt,
                    }))}
                  />
                </section>
              )}

              {/* ARTISTS */}
              {artists.length > 0 && (
                <section>
                  <h2 className="text-2xl font-black text-[var(--color-text-base)] mb-5 tracking-tighter italic">
                    Artists For You Transcender
                  </h2>

                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
                    {artists.map((artist) => (
                      <Link
                        key={artist.id}
                        href={`/artist/${encodeURIComponent(artist.name)}`}
                        className="group flex flex-col items-center text-center"
                      >
                        <div className="w-full max-w-[140px] aspect-square rounded-full overflow-hidden bg-[var(--color-spotify-elevated-base)] mb-3 transition-transform duration-500 group-hover:scale-105 shadow-2xl border border-white/5">
                          <img
                            src={artist.picture}
                            alt={artist.name}
                            className="w-full h-full object-cover rounded-full"
                          />
                        </div>

                        <div className="w-full px-1">
                          <p className="text-[var(--color-text-base)] font-bold text-xs md:text-sm truncate leading-tight">
                            {artist.name}
                          </p>
                          <p className="text-[var(--color-text-subdued)] text-[9px] uppercase font-black tracking-widest mt-0.5">
                            Artist
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}