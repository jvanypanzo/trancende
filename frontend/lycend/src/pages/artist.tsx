import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { TopBar } from '@ui/layout/TopBar';
import {
  getDeezerArtistDetails,
  type ExternalTrack,
  type DeezerArtist,
} from '@shared/services/deezer';
import { usePlayer } from '@providers/PlayerContext';
import { cn } from '@lib/utils';
import { ChevronLeft, Play, Pause, Heart } from 'lucide-react';
import { graphqlRequest } from '@shared/services/graphql';
import { useAuth } from '@providers/AuthContext';
import { sidebarEmitter } from '@shared/hooks/sidebar-emitter';

export default function ArtistProfile() {
  const { name } = useParams<{ name: string }>();
  const [, navigate] = useLocation();
  const { accessToken } = useAuth();
  
  // fallback: if route param is missing, try to read it from the URL (helps debugging)
  const artistName = name || (typeof window !== 'undefined' ? decodeURIComponent((window.location.pathname.split('/artist/')[1] || '').replace(/\/+$/, '')) : '');
  const [loading, setLoading] = useState(true);
  const [artist, setArtist] = useState<DeezerArtist | null>(null);
  const [tracks, setTracks] = useState<ExternalTrack[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [followed, setFollowed] = useState(false);
  const [likedTracks, setLikedTracks] = useState<Set<string>>(new Set());
  const { playSong, currentSong, isPlaying } = usePlayer();

  // Load artist details and tracks
  useEffect(() => {
    async function load() {
      if (!artistName) return;
      setLoading(true);
      try {
        const artistData = await getDeezerArtistDetails(artistName, accessToken);
        setArtist(artistData);
        const convertedTracks = (artistData.topTracks || []).map(track => ({
          ...track,
          album: track.albumName,
          duration: track.durationSeconds || 0,
          imageUrl: track.imageUrl || '',
          audioUrl: (track as any).audioUrl || '',
        }));
        setTracks(convertedTracks as any);
        setImageUrl(artistData.picture || null);
      } catch (error) {
        console.error('Failed to load artist:', error);
      } finally {
        setLoading(false);
      }
    }

    // init followed from localStorage
    try {
      const raw = localStorage.getItem('lycend_following_artists');
      if (raw) {
        const arr = JSON.parse(raw) as Array<{ name: string; imageUrl?: string }>;
        setFollowed(arr.some(a => a.name.toLowerCase() === (artistName || '').toLowerCase()));
      }
    } catch (e) {
      // ignore
    }

    load();
  }, [name, artistName, accessToken]);

  function handleFollowToggle() {
    const key = 'lycend_following_artists';
    try {
      const raw = localStorage.getItem(key);
      const arr = raw ? JSON.parse(raw) as Array<{ name: string; imageUrl?: string }> : [];

      if (followed) {
        const next = arr.filter(a => a.name.toLowerCase() !== (name || '').toLowerCase());
        localStorage.setItem(key, JSON.stringify(next));
        setFollowed(false);
      } else {
        const next = [{ name: name || '', imageUrl: imageUrl || '' }, ...arr];
        localStorage.setItem(key, JSON.stringify(next));
        setFollowed(true);
      }
    } catch (e) {
      console.error('failed to toggle follow', e);
      setFollowed(!followed);
    }
  }

  const handleToggleLike = async (track: ExternalTrack) => {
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

  const isPlayingArtist = tracks.length > 0 && currentSong && tracks.some(t => t.id === currentSong.id);

  return (
    <div className="flex flex-col h-screen bg-[var(--color-background)] overflow-hidden">
      
      {/* HEADER IMERSIVO (FIXO) */}
      <div className="relative shrink-0">
        
        {/* TopBar sobreposta com transparência */}
        <div className="absolute top-0 left-0 right-0 z-50">
          <TopBar backgroundOpacity={0} className="bg-transparent" />
        </div>

        {/* Banner com Gradiente que sobe até o TopBar */}
        <div className="relative w-full h-[400px] flex flex-col justify-end px-8 pb-8 overflow-hidden">
          
          {/* Background dinâmico (A cor roxa da sua imagem) */}
          <div className="absolute inset-0 bg-gradient-to-b from-purple-900/80 via-purple-800/40 to-[var(--color-background)] z-0" />
          
          {/* Imagem de fundo com blur (opcional para estilo Spotify) */}
          <div 
            className="absolute inset-0 opacity-20 bg-cover bg-center blur-3xl scale-110"
            style={{ backgroundImage: `url(${imageUrl})` }}
          />

          {/* Conteúdo do Header (Superior ao background) */}
          <div className="relative z-10 flex items-end gap-6">
            <img
              src={imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || '')}&size=256`}
              className="w-48 h-48 rounded-lg shadow-2xl object-cover border border-white/10"
              alt={name}
            />

            <div className="flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-white/70">Playlist • Deezer</span>
              <h1 className="text-7xl font-black text-white tracking-tighter leading-none">{name}</h1>
              <p className="text-white/60 font-medium text-sm">BANDA • {tracks.length} músicas • cerca de 2h</p>
              
              <div className="flex items-center gap-4 mt-4">
                <button
                  onClick={() => tracks[0] && playSong(tracks[0] as any, tracks as any)}
                  className="w-14 h-14 flex items-center justify-center bg-[var(--color-primary)] text-black rounded-full hover:scale-105 transition-transform"
                >
                  {isPlayingArtist && isPlaying ? <Pause size={28} fill="black" /> : <Play size={28} fill="black" className="ml-1" />}
                </button>

                <button
                  onClick={handleFollowToggle}
                  className={cn(
                    'px-6 py-2 rounded-full font-bold border-2 transition-all text-sm',
                    followed
                      ? 'border-white/20 text-white bg-white/5'
                      : 'border-white/40 text-white hover:border-white'
                  )}
                >
                  {followed ? 'SEGUINDO' : 'SEGUIR'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LISTA DE MÚSICAS (SCROLL INDEPENDENTE) */}
      <div className="flex-1 overflow-y-auto custom-scrollbar bg-black/20">
        <div className="px-8 py-6">
          <div className="grid grid-cols-[16px_1fr_1fr_auto] gap-4 px-4 py-2 text-[var(--color-text-subdued)] text-xs font-medium border-b border-white/5 mb-4 uppercase tracking-wider">
            <span>#</span>
            <span>Título</span>
            <span>Álbum</span>
            <span className="flex justify-end">Ações</span>
          </div>

          {loading ? (
             <div className="animate-pulse flex flex-col gap-4">
                {[...Array(8)].map((_, i) => <div key={i} className="h-12 bg-white/5 rounded-md" />)}
             </div>
          ) : (
            <div className="flex flex-col">
              {tracks.map((t, index) => (
                <div
                  key={t.id}
                  className="group grid grid-cols-[16px_1fr_1fr_auto] gap-4 items-center p-3 rounded-md hover:bg-white/5 transition-colors"
                >
                  <span className="text-sm text-[var(--color-text-subdued)] group-hover:text-white">{index + 1}</span>
                  
                  <div className="flex items-center gap-3">
                    <img src={t.imageUrl || ''} className="w-10 h-10 rounded object-cover shadow-lg" />
                    <div>
                      <p className="font-semibold text-sm text-white truncate max-w-[200px]">{t.title}</p>
                      <p className="text-xs text-[var(--color-text-subdued)] group-hover:text-white/70">{t.artist}</p>
                    </div>
                  </div>

                  <span className="text-sm text-[var(--color-text-subdued)] truncate">{t.albumName}</span>

                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleToggleLike(t)}
                      className={cn(
                        'p-2 rounded-full transition-all',
                        likedTracks.has(t.id)
                          ? 'text-red-500 bg-red-500/10'
                          : 'text-[var(--color-text-subdued)] hover:text-red-500 hover:bg-red-500/10'
                      )}
                    >
                      <Heart size={16} fill={likedTracks.has(t.id) ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      onClick={() => playSong(t as any, tracks as any)}
                      className="p-2 bg-[var(--color-primary)] text-black rounded-full transition-all hover:scale-110"
                    >
                      <Play size={16} fill="black" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}