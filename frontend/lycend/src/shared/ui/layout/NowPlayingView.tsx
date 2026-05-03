import { X, Heart, MoreHorizontal, Share2 } from 'lucide-react';
import { usePlayer } from '../../../app/providers/context/PlayerContext';
import { formatTime } from '../../lib/utils';

export function NowPlayingView() {
  const { currentSong, isPlaying, progress, duration, toggleNowPlaying } = usePlayer();

  return (
    <div className="now-playing-view flex flex-col h-full bg-spotify-elevated-base rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
        <span className="text-sm font-bold" style={{ color: 'var(--color-text-base)' }}>A Tocar Agora</span>
        <button
          onClick={toggleNowPlaying}
          className="text-text-subdued hover:text-white transition-colors p-1 rounded-full hover:bg-spotify-tinted-highlight"
          title="Fechar"
          aria-label="Fechar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 flex flex-col gap-5">
        {currentSong ? (
          <>
            {/* Album Art */}
            <div className="w-full aspect-square mt-2">
              <img
                src={currentSong.imageUrl}
                alt={currentSong.title}
                className="w-full h-full object-cover rounded-md shadow-lg"
              />
            </div>

            {/* Song Info + Actions */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col overflow-hidden">
                <span className="font-bold text-base truncate" style={{ color: 'var(--color-text-base)' }}>
                  {currentSong.title}
                </span>
                <span className="text-text-subdued text-sm truncate">
                  {currentSong.artist}
                </span>
                <span className="text-text-subdued text-xs truncate mt-0.5">
                  {currentSong.album}
                </span>
              </div>
                <div className="flex items-center gap-2 mt-1 shrink-0">
                <button className="text-text-subdued hover:text-[var(--color-text-base)] transition-colors" title="Favoritar" aria-label="Favoritar">
                  <Heart className="w-5 h-5" style={{ color: 'currentColor' }} />
                </button>
                <button className="text-text-subdued hover:text-[var(--color-text-base)] transition-colors" title="Mais opções" aria-label="Mais opções">
                  <MoreHorizontal className="w-5 h-5" style={{ color: 'currentColor' }} />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="flex flex-col gap-1">
              <div className="relative w-full h-1 bg-spotify-tinted-highlight rounded-full group cursor-pointer">
                <div
                  className="absolute left-0 top-0 h-full bg-white group-hover:bg-primary rounded-full transition-colors"
                  style={{ width: `${duration > 0 ? (progress / duration) * 100 : 0}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-text-subdued font-medium">
                <span>{formatTime(progress)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center justify-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-primary animate-pulse' : 'bg-text-subdued'}`} />
              <span className="text-xs text-text-subdued">
                {isPlaying ? 'Reproduzindo' : 'Pausado'}
              </span>
            </div>
          </>
        ) : (
            <div className="flex flex-col items-center justify-center flex-1 gap-3 text-center py-12">
            <div className="w-20 h-20 rounded-full bg-spotify-tinted-highlight flex items-center justify-center">
              <Share2 className="w-8 h-8" style={{ color: 'var(--color-text-subdued)' }} />
            </div>
            <p className="font-semibold text-sm" style={{ color: 'var(--color-text-base)' }}>Nenhuma música a tocar</p>
            <p className="text-text-subdued text-xs">Escolhe uma música para começar</p>
          </div>
        )}
      </div>
    </div>
  );
}
