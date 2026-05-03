import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../app/providers/context/AuthContext';
import { useParams, useLocation } from 'wouter';
import { TopBar } from '@ui/layout/TopBar';
import { Play, Pause, MoreHorizontal, Heart, ChevronLeft, Music } from 'lucide-react';
import { usePlayer } from '@providers/PlayerContext';
import { cn } from '@lib/utils';
import { getDeezerPlaylistDetails, type ExternalPlaylist, type ExternalTrack } from '@shared/services/deezer';
import { formatTime } from '@lib/utils';
import { MusicWaves } from '@ui/layout/MusicWaves';
import { ExternalTrackMenu } from '@ui/menu/ExternalTrackMenu';
import { graphqlRequest } from '@shared/services/graphql';
import { sidebarEmitter } from '@shared/hooks/sidebar-emitter';

export default function ExternalPlaylistView() {
  const { accessToken } = useAuth();
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [opacity, setOpacity] = useState(0);
  const [playlist, setPlaylist] = useState<(ExternalPlaylist & { tracks: DeezerExternalTrack[] }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();
  const isThisPlaylistPlaying = playlist && currentSong && playlist.tracks?.some((t: any) => t.id === currentSong.id);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      const newOpacity = Math.min(el.scrollTop / 250, 1);
      setOpacity(newOpacity);
    };

    el.addEventListener('scroll', handleScroll);
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    async function fetchPlaylist() {
      setLoading(true);
      setError(null);
      try {
        if (!id) {
          setError('Playlist ID não encontrado');
          return;
        }

  const data = await getDeezerPlaylistDetails(id, accessToken ?? undefined);
        if (data && data.tracks) {
          // Converte tracks externas para formato compatível com o player
          const convertedTracks = data.tracks.map(track => ({
            ...track,
            album: track.albumName,
            duration: track.durationSeconds || 0,
            imageUrl: track.imageUrl || '',
            // Use audioUrl do backend (Deezer preview)
            audioUrl: (track as any).audioUrl || '',
          }));

          setPlaylist({
            ...data,
            tracks: convertedTracks as DeezerExternalTrack[],
          });
        } else {
          setError('Não foi possível carregar os detalhes da playlist');
        }
      } catch (err: any) {
        setError(err.message || 'Erro ao buscar playlist. Tente novamente.');
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchPlaylist();
    }
  }, [id, accessToken]);

  const handlePlayClick = () => {
    if (!playlist || !playlist.tracks || playlist.tracks.length === 0) return;
    if (isThisPlaylistPlaying) {
      togglePlay();
    } else {
      playSong(playlist.tracks[0] as any, playlist.tracks as any);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-linear-to-b from-spotify-base to-spotify-base">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-text-subdued text-sm">Carregando playlist...</p>
        </div>
      </div>
    );
  }

  if (error || !playlist) {
    return (
      <div className="h-full flex items-center justify-center bg-linear-to-b from-spotify-base to-spotify-base">
        <div className="flex flex-col items-center gap-4 px-6">
          <Music className="w-16 h-16 text-text-subdued" />
          <div className="text-center">
            <h2 className="text-xl font-bold text-white mb-2">Erro ao carregar playlist</h2>
            <p className="text-text-subdued text-sm mb-6">{error || 'Tente novamente mais tarde'}</p>
            <button
              onClick={() => navigate('/search')}
              className="px-6 py-2 bg-primary text-black rounded-full font-semibold hover:bg-green-400 transition-colors"
            >
              Voltar para Search
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full relative overflow-y-auto bg-spotify-base" ref={scrollRef}>
      <TopBar
        backgroundOpacity={opacity}
        className={cn("sticky top-0 z-50 w-full transition-colors", opacity > 0.5 ? 'bg-spotify-elevated-base' : '')}
      />

      {/* Voltar e header */}
      <div className="absolute top-0 left-0 right-0 z-30 pt-4 px-6">
        <button
          onClick={() => navigate('/search')}
          className="w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center transition-colors"
          title="Voltar"
          aria-label="Voltar"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
      </div>

      <div className={cn(
        "absolute top-0 w-full h-85 bg-linear-to-b to-spotify-base z-0 from-purple-900 transition-opacity duration-300",
        opacity > 0.5 ? 'opacity-30' : 'opacity-100'
      )} />

      <div className="relative z-10 px-6 pt-20 pb-8 flex flex-col">
        <div className="flex items-end gap-6 mb-6">
          <img
            src={playlist.imageUrl || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="224" height="224"%3E%3Crect fill="%23282828" width="224" height="224"/%3E%3C/svg%3E'}
            alt={playlist.title}
            className="w-56 h-56 shadow-[0_8px_32px_rgba(0,0,0,0.5)] object-cover rounded"
          />
          <div className="flex flex-col gap-2">
            <span className="text-sm font-bold text-white">Playlist • Deezer</span>
            <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-2 leading-none">
              {playlist.title}
            </h1>
            <p className="text-text-subdued text-sm font-medium">{playlist.description}</p>
            <div className="flex items-center gap-1 text-sm font-bold text-white mt-1">
              <span className="hover:underline cursor-pointer">{playlist.author}</span>
              <span className="text-text-subdued font-normal">•</span>
              <span className="text-text-subdued font-normal">{playlist.tracksCount} songs</span>
              {playlist.tracks && (
                <>
                  <span className="text-text-subdued font-normal">•</span>
                  <span className="text-text-subdued font-normal">
                    about {Math.round(playlist.tracks.reduce((acc, t) => acc + (t.durationSeconds || 0), 0) / 60)} min
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="absolute top-85 left-0 w-full h-58 bg-linear-to-b from-spotify-base/40 to-spotify-base -z-10" />
        <div className="py-6 flex items-center gap-6">
          <button
            onClick={handlePlayClick}
            className="w-14 h-14 bg-primary rounded-full flex items-center justify-center text-black hover:scale-105 hover:bg-primary-highlight transition-all shadow-xl"
            title={isThisPlaylistPlaying && isPlaying ? 'Pausar playlist' : 'Tocar playlist'}
            aria-label={isThisPlaylistPlaying && isPlaying ? 'Pausar playlist' : 'Tocar playlist'}
          >
            {isThisPlaylistPlaying && isPlaying ? (
              <Pause className="w-7 h-7" fill="currentColor" />
            ) : (
              <Play className="w-7 h-7 ml-1" fill="currentColor" />
            )}
          </button>
          <button className="text-text-subdued hover:text-white transition-colors" title="Curtir playlist" aria-label="Curtir playlist">
            <Heart className="w-8 h-8" />
          </button>
          <button className="text-text-subdued hover:text-white transition-colors" title="Mais opções" aria-label="Mais opções">
            <MoreHorizontal className="w-8 h-8" />
          </button>
        </div>

        {/* Track List */}
        <DeezerTrackList tracks={playlist.tracks || []} />
        {error && <div className="text-red-400 mt-4">{error}</div>}
      </div>
    </div>
  );
}

function DeezerTrackList({ tracks }: { tracks: DeezerExternalTrack[] }) {
  return (
    <div className="w-full">
      {/* Header */}
      <div className="grid grid-cols-[16px_1fr_minmax(120px,200px)_minmax(120px,200px)_80px] gap-4 px-4 py-2 text-text-subdued text-sm font-medium border-b border-border/50 sticky top-16 bg-spotify-base/95 backdrop-blur-md z-10">
        <div className="text-right">#</div>
        <div>Title</div>
        <div>Album</div>
        <div>Date added</div>
        <div className="flex justify-end">
          <Music className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-2 flex flex-col pb-8">
        {tracks.map((track, index) => (
          <DeezerTrackRow key={track.id} track={track} index={index} tracks={tracks} />
        ))}
      </div>
    </div>
  );
}

function DeezerTrackRow({ track, index, tracks }: { track: DeezerExternalTrack; index: number; tracks: DeezerExternalTrack[] }) {
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();
  const { accessToken } = useAuth();
  const isCurrent = currentSong?.id === track.id;
  const [liked, setLiked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);

  const handleToggleLike = async () => {
    if (!accessToken) return;

    try {
      // Optimistic update
      setLiked(prev => !prev);

      if (liked) {
        // Unlike
        await graphqlRequest(
          `mutation UnlikeSong($songId: String!) { unlikeSong(songId: $songId) }`,
          { songId: track.id },
          accessToken,
        );
      } else {
        // Like - passar dados da música externa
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
      setLiked(prev => !prev);
    }
  };

  return (
    <div
      className="grid grid-cols-[16px_1fr_minmax(120px,200px)_minmax(120px,200px)_80px] gap-4 px-4 py-2 rounded-md hover:bg-white/10 group text-sm text-text-subdued transition-colors cursor-default items-center"
      onDoubleClick={() => playSong(track as any, tracks as any)}
    >
      {/* Index / Play / Waves */}
      <div className="text-right relative flex items-center justify-end w-4 h-4">
        {!isCurrent && (
          <span className="group-hover:hidden">{index + 1}</span>
        )}
        {isCurrent && !isPlaying && (
          <span className="text-primary group-hover:hidden">{index + 1}</span>
        )}
        {isCurrent && isPlaying && (
          <MusicWaves isPlaying={true} className="h-4 group-hover:hidden" />
        )}
        <button
          className="hidden group-hover:block absolute text-white"
          onClick={() => isCurrent ? togglePlay() : playSong(track as any, tracks as any)}
          title={isCurrent && isPlaying ? "Pausar" : "Tocar"}
          aria-label={isCurrent && isPlaying ? "Pausar" : "Tocar"}
        >
          {isCurrent && isPlaying ? (
            <Pause className="w-4 h-4" fill="currentColor" />
          ) : (
            <Play className="w-4 h-4" fill="currentColor" />
          )}
        </button>
      </div>

      {/* Title + artist */}
      <div className="flex items-center gap-3 overflow-hidden">
        <img
          src={track.imageUrl || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3Crect fill="%23282828" width="40" height="40"/%3E%3C/svg%3E'}
          alt=""
          className="w-10 h-10 object-cover rounded shadow-sm shrink-0"
        />
        <div className="flex flex-col min-w-0">
          <span className={cn("truncate text-base", isCurrent ? "text-primary" : "text-white")}>
            {track.title}
          </span>
          <span className="truncate group-hover:text-white transition-colors">
            {track.artist}
          </span>
        </div>
      </div>

      <div className="truncate group-hover:text-white transition-colors">{track.albumName}</div>
      <div className="truncate">—</div>

      {/* Actions: like + more + duration */}
      <div className="flex items-center justify-end gap-2 relative">
        <button
          onClick={handleToggleLike}
          className={cn(
            "opacity-0 group-hover:opacity-100 transition-all",
            liked ? "opacity-100 text-primary" : "text-text-subdued hover:text-white"
          )}
          title={liked ? "Descurtir" : "Curtir"}
          aria-label={liked ? "Descurtir" : "Curtir"}
        >
          <Heart className="w-4 h-4" fill={liked ? "currentColor" : "none"} />
        </button>
        <div className="relative">
          <button
            ref={moreRef}
            onClick={() => setMenuOpen(o => !o)}
            className={cn(
              "opacity-0 group-hover:opacity-100 transition-all p-0.5 rounded hover:text-white",
              menuOpen ? "opacity-100 text-white" : "text-text-subdued"
            )}
            title="Mais opções"
            aria-label="Mais opções"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
          {menuOpen && (
            <ExternalTrackMenu
              track={track as any}
              onClose={() => setMenuOpen(false)}
              anchorRef={moreRef}
            />
          )}
        </div>
        <span className="tabular-nums min-w-8 text-right">
          {track.durationSeconds ? formatTime(track.durationSeconds) : '—'}
        </span>
      </div>
    </div>
  );
}
