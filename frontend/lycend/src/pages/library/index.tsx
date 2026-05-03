import { TopBar } from '@ui/layout/TopBar';
import { useAuth } from '../../app/providers/context/AuthContext';
import { Card } from '@ui/card/Card';
import { Heart } from 'lucide-react';
import { Link } from 'wouter';
import { useEffect, useState } from 'react';
import { graphqlRequest } from '@shared/services/graphql';

const PLAYLISTS_QUERY = `
  query {
    playlists {
      id
      title
      description
      imageUrl
      colorGradient
    }
  }
`;

const LIKED_COUNT_QUERY = `
  query {
    likedSongIds
  }
`;

export default function Library() {
  const { accessToken } = useAuth();
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [likedCount, setLikedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!accessToken) return;
    setLoading(true);

    Promise.all([
      graphqlRequest<{ playlists: any[] }>(PLAYLISTS_QUERY, {}, accessToken),
      graphqlRequest<{ likedSongIds: string[] }>(LIKED_COUNT_QUERY, {}, accessToken),
    ])
      .then(([playlistsData, likedData]) => {
        setPlaylists(playlistsData?.playlists || []);
        setLikedCount(likedData?.likedSongIds?.length || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [accessToken]);

  return (
    <div className="h-full relative overflow-y-auto bg-spotify-base">
      <TopBar backgroundOpacity={1} />

      <div className="px-4 sm:px-6 pb-24 md:pb-8">
        <div className="flex items-center justify-between my-6">
          <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--color-text-base)' }}>
            Sua Biblioteca
          </h2>
        </div>

        {loading ? (
          <div className="text-white/50 text-center py-12">A carregar...</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-3 sm:gap-6">

            {/* Liked Songs Card */}
            <Link
              href="/liked-songs"
              className="bg-gradient-to-br from-indigo-900 via-indigo-700 to-blue-500 p-4 sm:p-5 rounded-lg cursor-pointer group flex flex-col justify-end relative overflow-hidden min-h-[140px] sm:min-h-[220px] col-span-2 hover:brightness-110 transition-all shadow-lg"
            >
              <div className="absolute -right-4 -bottom-4 transition-transform group-hover:scale-110 text-white/20">
                <Heart className="w-24 h-24 sm:w-40 sm:h-40" fill="currentColor" />
              </div>
              <div className="relative z-10">
                <h3 className="font-bold text-lg sm:text-3xl tracking-tight text-white">
                  Músicas Curtidas
                </h3>
                <p className="text-xs sm:text-base font-medium text-white/70">
                  {likedCount} {likedCount === 1 ? 'música' : 'músicas'}
                </p>
              </div>
            </Link>

            {/* User's playlists */}
            {playlists.map((playlist: any) => (
              <Card
                key={playlist.id}
                item={{
                  id: playlist.id,
                  title: playlist.title,
                  description: playlist.description || '',
                  imageUrl: playlist.imageUrl || '',
                  color: playlist.colorGradient || '',
                  owner: '',
                  songs: [],
                }}
              />
            ))}

            {/* Empty state when no playlists */}
            {playlists.length === 0 && (
              <div className="col-span-2 sm:col-span-3 md:col-span-4 text-center py-12 text-white/40">
                <p className="text-base">Ainda não criaste nenhuma playlist.</p>
                <Link href="/create-playlist" className="text-primary hover:underline text-sm mt-2 inline-block">
                  Criar a primeira playlist →
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}