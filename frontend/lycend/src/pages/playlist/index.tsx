import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../app/providers/context/AuthContext';
import { useParams } from 'wouter';

import { TopBar } from '@ui/layout/TopBar';
import { TrackList } from '@ui/layout/TrackList';

import { MOCK_PLAYLISTS } from '@lib/mock-data';
import { graphqlRequest } from '@shared/services/graphql';

import { Play, Pause, MoreHorizontal, Heart } from 'lucide-react';

import { usePlayer } from '@providers/PlayerContext';
import { cn } from '@lib/utils';

import type { Song, Playlist } from '@shared/types/music';

export default function PlaylistView() {
  const { accessToken } = useAuth();
  const { id } = useParams<{ id: string }>();

  const scrollRef = useRef<HTMLDivElement>(null);

  const [opacity, setOpacity] = useState(0);
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();

  const isThisPlaylistPlaying =
    !!playlist &&
    !!currentSong &&
    playlist.songs.some((s) => s.id === currentSong.id);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      setOpacity(Math.min(el.scrollTop / 250, 1));
    };

    el.addEventListener('scroll', handleScroll);
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    async function fetchPlaylist() {
      setLoading(true);
      setError(null);

      try {
        const query = `
          query GetPlaylist($id: String!) {
            playlist(id: $id) {
              id
              title
              description
              imageUrl
              ownerId
              colorGradient
              songs {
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
          }
        `;

        const data = await graphqlRequest<{ playlist: any }>(
          query,
          { id },
          accessToken ?? undefined
        );

        if (!data?.playlist) {
          throw new Error('Playlist não encontrada');
        }

        const playlistData = data.playlist;
        const result: Playlist = {
          id: playlistData.id,
          title: playlistData.title,
          description: playlistData.description || '',
          imageUrl: playlistData.imageUrl || '',
          owner: playlistData.ownerId || 'Unknown',
          color: playlistData.colorGradient || '',
          songs: (playlistData.songs || []).map((s: any) => ({
            id: s.id,
            title: s.title,
            artist: s.artist,
            album: s.album || '',
            duration: s.duration_ms ? Math.floor(s.duration_ms / 1000) : 0,
            imageUrl: s.imageUrl || '',
            audioUrl: s.audioUrl || '',
            createdAt: s.createdAt,
          })),
        };

        setPlaylist(result);
      } catch (err) {
        console.error(err);
        setError('Não foi possível carregar a playlist. ' + (err instanceof Error ? err.message : ''));
      } finally {
        setLoading(false);
      }
    }

    fetchPlaylist();
  }, [id, accessToken]);

  const handlePlayClick = () => {
    if (!playlist) return;

    if (isThisPlaylistPlaying) {
      togglePlay();
    } else {
      playSong(playlist.songs[0], playlist.songs);
    }
  };

  if (loading) {
    return <div className="text-white p-8">Carregando playlist...</div>;
  }

  if (error && !playlist) {
    return <div className="text-red-400 p-8">{error}</div>;
  }

  if (!playlist) {
    return <div className="text-white p-8">Playlist não encontrada.</div>;
  }

  const totalDuration = playlist.songs.reduce((acc, s) => acc + s.duration, 0);
  let durationStr = '';
  if (totalDuration > 0) {
    const hours = Math.floor(totalDuration / 3600);
    const mins = Math.floor((totalDuration % 3600) / 60);
    const secs = totalDuration % 60;
    if (hours > 0) durationStr = `${hours}h ${mins}min`;
    else if (mins > 0) durationStr = `${mins} min ${secs} sec`;
    else durationStr = `${secs} sec`;
  }

  return (
    <div className="h-full relative overflow-y-auto" ref={scrollRef}>

      <TopBar
        backgroundOpacity={opacity}
        className={cn('sticky top-0 z-50 w-full transition-colors')}
      />

      <div
        className={cn(
          'absolute top-0 w-full h-[340px] bg-gradient-to-b z-0 opacity-80',
          playlist.color
        )}
      />

      <div className="relative z-10 px-6 pt-20 pb-8 flex flex-col">

        {/* HEADER */}
        <div className="flex items-end gap-6 mb-6">

          <img
            src={playlist.imageUrl}
            alt={playlist.title}
            className="w-56 h-56 shadow-[0_8px_32px_rgba(0,0,0,0.5)] object-cover rounded"
          />

          <div className="flex flex-col gap-2">

            <span className="text-sm font-bold text-white">
              Playlist
            </span>

            <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-none">
              {playlist.title}
            </h1>

            <p className="text-text-subdued text-sm font-medium">
              {playlist.description}
            </p>

            <div className="flex items-center gap-2 text-sm font-bold text-white mt-1 flex-wrap">
              <span className="text-text-subdued">{playlist.songs.length} song{playlist.songs.length !== 1 && 's'}</span>
              {totalDuration > 0 && <span className="text-text-subdued">• {durationStr}</span>}
            </div>

          </div>
        </div>

        {/* ACTIONS */}
        <div className="py-6 flex items-center gap-6">

          <button
            onClick={handlePlayClick}
            className="w-14 h-14 bg-primary rounded-full flex items-center justify-center text-black hover:scale-105 transition-all shadow-xl"
          >
            {isThisPlaylistPlaying && isPlaying ? (
              <Pause className="w-7 h-7" />
            ) : (
              <Play className="w-7 h-7 ml-1" />
            )}
          </button>

          <button className="text-text-subdued hover:text-white">
            <Heart className="w-8 h-8" />
          </button>

          <button className="text-text-subdued hover:text-white">
            <MoreHorizontal className="w-8 h-8" />
          </button>

        </div>

        {/* TRACKS */}
        <TrackList
          songs={playlist.songs.map((s) => ({
            ...s,
            imageUrl: s.imageUrl ?? '',
          }))}
        />

        {/* ERROR */}
        {error && (
          <div className="text-red-400 mt-4">
            {error}
          </div>
        )}

      </div>
    </div>
  );
}