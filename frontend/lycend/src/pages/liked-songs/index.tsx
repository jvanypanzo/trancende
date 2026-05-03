import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { useAuth } from '../../app/providers/context/AuthContext';
import { graphqlRequest } from '@shared/services/graphql';
import { TopBar } from '@ui/layout/TopBar';
import { TrackList } from '@ui/layout/TrackList';
import type { Song } from '@shared/types/music';

const LIKED_SONGS_QUERY = `
  query {
    likedSongs {
      id
      title
      artist
      album
      duration_ms
      imageUrl
      audioUrl
      createdAt
    }
  }
`;

export default function LikedSongs() {
  const { accessToken } = useAuth();
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!accessToken) return;
    setLoading(true);
    graphqlRequest<{ likedSongs: any[] }>(LIKED_SONGS_QUERY, {}, accessToken)
      .then(data => {
        const mapped: Song[] = (data?.likedSongs || []).map((s: any) => ({
          id: s.id,
          title: s.title,
          artist: s.artist,
          album: s.album || '',
          duration: s.duration_ms ? Math.floor(s.duration_ms / 1000) : 0,
          imageUrl: s.imageUrl || '',
          audioUrl: s.audioUrl || '',
          createdAt: s.createdAt,
        }));
        setSongs(mapped);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [accessToken]);

  return (
    <div className="h-full relative overflow-y-auto">
      <TopBar backgroundOpacity={1} />

      {/* Hero gradient header */}
      <div className="bg-gradient-to-b from-indigo-900 via-indigo-800 to-transparent px-6 pt-10 pb-8 flex items-end gap-6">
        <div className="w-52 h-52 bg-gradient-to-br from-indigo-400 to-blue-600 rounded shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex items-center justify-center shrink-0">
          <Heart className="w-24 h-24 text-white" fill="currentColor" />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-bold text-white uppercase">Playlist</span>
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-none">
            Músicas Curtidas
          </h1>
          <p className="text-white/70 text-sm mt-2">
            {songs.length} {songs.length === 1 ? 'música' : 'músicas'}
          </p>
        </div>
      </div>

      <div className="px-6 pb-12">
        {loading ? (
          <div className="text-white/60 py-12 text-center">A carregar músicas curtidas...</div>
        ) : songs.length === 0 ? (
          <div className="text-white/60 py-12 text-center">
            <Heart className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">Ainda não curtiste nenhuma música</p>
            <p className="text-sm mt-1">Clica no ❤️ em qualquer música para adicioná-la aqui</p>
          </div>
        ) : (
          <TrackList songs={songs} />
        )}
      </div>
    </div>
  );
}
