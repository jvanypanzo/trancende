import { useState, useRef, useEffect, useCallback } from 'react';
import { Clock, Play, Pause, MoreHorizontal, Heart } from 'lucide-react';
import { Song } from '../../lib/mock-data';
import { formatTime, timeAgo, cn } from '../../lib/utils';
import { usePlayer } from '../../../app/providers/context/PlayerContext';
import { TrackMenu } from '../menu/TrackMenu';
import { MusicWaves } from './MusicWaves';
import { graphqlRequest } from '../../services/graphql';
import { useAuth } from '../../../app/providers/context/AuthContext';

interface TrackListProps {
  songs: Song[];
  compact?: boolean;
}

function TrackRow({
  song,
  index,
  songs,
  compact,
  liked,
  onToggleLike,
}: {
  song: Song;
  index: number;
  songs: Song[];
  compact: boolean;
  liked: boolean;
  onToggleLike: (songId: string, currentlyLiked: boolean) => void;
}) {
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();
  const isCurrent = currentSong?.id === song.id;
  const [menuOpen, setMenuOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);

  return (
    <div
      className="grid grid-cols-[16px_1fr_minmax(120px,200px)_minmax(120px,200px)_80px] gap-4 px-4 py-2 rounded-md hover:bg-white/10 group text-sm text-text-subdued transition-colors cursor-default items-center"
      onDoubleClick={() => playSong(song, songs)}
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
          onClick={() => isCurrent ? togglePlay() : playSong(song, songs)}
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
        <img src={song.imageUrl} alt="" className="w-10 h-10 object-cover rounded shadow-sm shrink-0" />
        <div className="flex flex-col min-w-0">
          <span className={cn("truncate text-base", isCurrent ? "text-primary" : "text-white")}>
            {song.title}
          </span>
          <span className="truncate group-hover:text-white transition-colors">
            {song.artist}
          </span>
        </div>
      </div>

      {!compact && <div className="truncate group-hover:text-white transition-colors">{song.album}</div>}
      {!compact && <div className="truncate text-xs">{timeAgo(song.createdAt)}</div>}

      {/* Actions: like + duration + more */}
      <div className="flex items-center justify-end gap-2 relative">
        <button
          onClick={() => onToggleLike(song.id, liked)}
          className={cn(
            "transition-all",
            liked
              ? "opacity-100 text-primary"
              : "opacity-0 group-hover:opacity-100 text-text-subdued hover:text-white"
          )}
          title={liked ? "Descurtir" : "Curtir"}
          aria-label={liked ? "Descurtir" : "Curtir"}
        >
          <Heart className="w-4 h-4" fill={liked ? "currentColor" : "none"} />
        </button>
        <span className="tabular-nums min-w-[32px] text-right">{formatTime(song.duration)}</span>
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
            <TrackMenu
              song={song}
              onClose={() => setMenuOpen(false)}
              anchorRef={moreRef}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function TrackList({ songs, compact = false }: TrackListProps) {
  const { accessToken } = useAuth();
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  // Fetch liked song IDs on mount
  useEffect(() => {
    if (!accessToken) return;
    graphqlRequest<{ likedSongIds: string[] }>(
      `query { likedSongIds }`,
      {},
      accessToken,
    ).then(data => {
      if (data?.likedSongIds) {
        setLikedIds(new Set(data.likedSongIds));
      }
    }).catch(() => {});
  }, [accessToken]);

  const handleToggleLike = useCallback(async (songId: string, currentlyLiked: boolean) => {
    if (!accessToken) return;

    // Encontrar a música no array para obter dados extras
    const song = songs.find(s => s.id === songId);

    // Optimistic update
    setLikedIds(prev => {
      const next = new Set(prev);
      if (currentlyLiked) next.delete(songId);
      else next.add(songId);
      return next;
    });

    try {
      if (currentlyLiked) {
        await graphqlRequest(
          `mutation UnlikeSong($songId: String!) { unlikeSong(songId: $songId) }`,
          { songId },
          accessToken,
        );
      } else {
        // Se for uma música externa, passar dados adicionais
        if (song && (song as any).externalId) {
          await graphqlRequest(
            `mutation LikeSong(
              $songId: String!
              $externalId: String
              $externalSource: String
              $title: String
              $artist: String
              $album: String
              $imageUrl: String
              $duration_ms: Int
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
              songId,
              externalId: (song as any).externalId,
              externalSource: (song as any).externalSource || 'deezer',
              title: song?.title,
              artist: song?.artist,
              album: song?.album,
              imageUrl: song?.imageUrl,
              duration_ms: (song as any).duration_ms || 0,
            },
            accessToken,
          );
        } else {
          await graphqlRequest(
            `mutation LikeSong($songId: String!) { likeSong(songId: $songId) }`,
            { songId },
            accessToken,
          );
        }
      }
    } catch (error) {
      console.error('Erro ao dar like:', error);
      // Revert optimistic update on error
      setLikedIds(prev => {
        const next = new Set(prev);
        if (currentlyLiked) next.add(songId);
        else next.delete(songId);
        return next;
      });
    }
  }, [accessToken, songs]);

  return (
    <div className="w-full">
      {/* Header */}
      <div className="grid grid-cols-[16px_1fr_minmax(120px,200px)_minmax(120px,200px)_80px] gap-4 px-4 py-2 text-text-subdued text-sm font-medium border-b border-border/50 sticky top-16 bg-spotify-base/95 backdrop-blur-md z-10">
        <div className="text-right">#</div>
        <div>Title</div>
        {!compact && <div>Album</div>}
        {!compact && <div>Date added</div>}
        <div className="flex justify-end"><Clock className="w-4 h-4" /></div>
      </div>

      <div className="mt-2 flex flex-col pb-8">
        {songs.map((song, index) => (
          <TrackRow
            key={song.id}
            song={song}
            index={index}
            songs={songs}
            compact={compact}
            liked={likedIds.has(song.id)}
            onToggleLike={handleToggleLike}
          />
        ))}
      </div>
    </div>
  );
}

