import { useRef, useEffect } from 'react';
import { X, ListMusic, Music2, GripVertical } from 'lucide-react';
import { usePlayer } from '../../../app/providers/context/PlayerContext';
import { formatTime, cn } from '../../lib/utils';

export function QueuePanel() {
  const { currentSong, queue, isPlaying, showQueue, toggleQueue, playSong, removeFromQueue } = usePlayer();

  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && showQueue) toggleQueue();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showQueue, toggleQueue]);

  if (!showQueue) return null;

  const upNext = currentSong
    ? queue.filter(s => {
        const idx = queue.findIndex(q => q.id === currentSong.id);
        const myIdx = queue.findIndex(q => q.id === s.id);
        return myIdx > idx;
      })
    : queue;

  return (
    <div
      ref={panelRef}
      className="fixed z-40 right-4 bottom-[90px] w-[340px] rounded-xl bg-[#282828] shadow-2xl border border-white/10 flex flex-col overflow-hidden"
      style={{ maxHeight: 'calc(100vh - 120px)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2">
          <ListMusic className="w-5 h-5 text-primary" />
          <span className="text-white font-bold text-base">Queue</span>
        </div>
        <button
          onClick={toggleQueue}
          className="text-text-subdued hover:text-white transition-colors p-1 rounded hover:bg-white/10"
          title="Fechar fila"
          aria-label="Fechar fila"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">

        {/* Now Playing */}
        {currentSong && (
          <div className="px-4 pt-4 pb-2">
            <p className="text-xs font-bold text-text-subdued uppercase tracking-widest mb-2">Now playing</p>
            <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-white/5 border border-primary/30">
              <img
                src={currentSong.imageUrl}
                alt={currentSong.title}
                className="w-10 h-10 rounded object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-primary text-sm font-medium truncate">{currentSong.title}</p>
                <p className="text-text-subdued text-xs truncate">{currentSong.artist}</p>
              </div>
              <span className="text-text-subdued text-xs tabular-nums">{formatTime(currentSong.duration)}</span>
            </div>
          </div>
        )}

        {/* Up Next */}
        <div className="px-4 pt-3 pb-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold text-text-subdued uppercase tracking-widest">
              Next in queue
            </p>
            {upNext.length > 0 && (
              <span className="text-xs text-text-subdued">{upNext.length} songs</span>
            )}
          </div>

          {upNext.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <Music2 className="w-10 h-10 text-text-subdued/40" />
              <div>
                <p className="text-white text-sm font-medium">No songs up next</p>
                <p className="text-text-subdued text-xs mt-1">
                  Add songs to your queue from any track list
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {upNext.map((song, i) => (
                <div
                  key={`${song.id}-${i}`}
                  className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-white/10 group transition-colors cursor-default"
                >
                  <GripVertical className="w-4 h-4 text-white/20 group-hover:text-white/40 transition-colors shrink-0" />
                  <img
                    src={song.imageUrl}
                    alt={song.title}
                    className="w-9 h-9 rounded object-cover shrink-0"
                  />
                  <div
                    className="flex-1 min-w-0 cursor-pointer"
                    onDoubleClick={() => playSong(song, queue)}
                  >
                    <p className="text-white text-sm truncate">{song.title}</p>
                    <p className="text-text-subdued text-xs truncate">{song.artist}</p>
                  </div>
                  <span className="text-text-subdued text-xs tabular-nums group-hover:hidden">
                    {formatTime(song.duration)}
                  </span>
                  <button
                    onClick={() => removeFromQueue(song.id)}
                    title="Remove from queue"
                    className="hidden group-hover:flex items-center justify-center w-6 h-6 rounded text-text-subdued hover:text-white hover:bg-white/10 transition-colors shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Full queue (songs from context before current) */}
        {currentSong && queue.length > upNext.length + 1 && (
          <div className="px-4 pb-4 border-t border-white/10 pt-3">
            <p className="text-xs font-bold text-text-subdued uppercase tracking-widest mb-2">
              From current context
            </p>
            <div className="flex flex-col gap-0.5">
              {queue
                .filter(s => {
                  const idx = queue.findIndex(q => q.id === currentSong.id);
                  const myIdx = queue.findIndex(q => q.id === s.id);
                  return myIdx < idx;
                })
                .map((song, i) => (
                  <div
                    key={`prev-${song.id}-${i}`}
                    className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-white/10 group transition-colors cursor-default opacity-50"
                  >
                    <img
                      src={song.imageUrl}
                      alt={song.title}
                      className="w-9 h-9 rounded object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm truncate">{song.title}</p>
                      <p className="text-text-subdued text-xs truncate">{song.artist}</p>
                    </div>
                    <span className="text-text-subdued text-xs tabular-nums">
                      {formatTime(song.duration)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
