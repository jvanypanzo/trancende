import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Volume2, Mic2, ListMusic, MonitorSpeaker, Maximize2, Heart } from 'lucide-react';
import { usePlayer } from '../../../app/providers/context/PlayerContext';
import { formatTime } from '../../lib/utils';
import { Slider } from '../slider/Slider';
import { MusicWaves } from './MusicWaves';

export function Player() {
  const { currentSong, isPlaying, progress, duration, volume, showNowPlaying, showQueue, toggleNowPlaying, toggleQueue, togglePlay, nextSong, prevSong, seek, setVolume } = usePlayer();

  if (!currentSong) 
    {
    return (
      <div className="h-full px-4 flex items-center justify-between opacity-50">
        <div className="w-[30%]"></div>
        <div className="flex flex-col items-center justify-center max-w-[722px] w-full gap-2">
           <div className="flex items-center gap-4">
              <SkipBack className="w-5 h-5 text-text-subdued" />
              <button className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black" title="Tocar" aria-label="Tocar">
                <Play className="w-4 h-4 ml-1" fill="currentColor" />
              </button>
              <SkipForward className="w-5 h-5 text-text-subdued" />
           </div>
           <div className="w-full h-1 bg-spotify-tinted-highlight rounded-full"></div>
        </div>
        <div className="w-[30%]"></div>
      </div>
    );
  }

  return (
    <div className="h-full px-4 flex items-center justify-between">
      {/* Left: Song Info */}
      <div className="flex items-center gap-3 w-[30%] min-w-[180px]">
        <img 
          src={currentSong.imageUrl} 
          alt={currentSong.title} 
          className="w-14 h-14 rounded shadow-md object-cover" 
        />
        <div className="flex flex-col justify-center overflow-hidden">
          <div className="flex items-center gap-2">
            <span className="text-sm text-white truncate font-medium">
              {currentSong.title}
            </span>
            <MusicWaves isPlaying={isPlaying} className="h-4 shrink-0" />
          </div>
          <span className="text-xs text-text-subdued truncate">
            {currentSong.artist}
          </span>
        </div>
        <button className="ml-2 text-text-subdued hover:text-white transition-colors" title="Favoritar" aria-label="Favoritar">
          <Heart className="w-4 h-4" />
        </button>
      </div>

      {/* Center: Controls */}
      <div className="flex flex-col items-center justify-center max-w-[722px] w-full px-4">
        <div className="flex items-center gap-6 mb-2">
          <button className="text-text-subdued hover:text-white transition-colors" title="Aleatório" aria-label="Aleatório">
            <Shuffle className="w-4 h-4" />
          </button>
          <button onClick={prevSong} className="text-text-subdued hover:text-white transition-colors" title="Anterior" aria-label="Anterior">
            <SkipBack className="w-5 h-5" fill="currentColor" />
          </button>
          <button 
            onClick={togglePlay} 
            className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black hover:scale-105 transition-transform"
            title={isPlaying ? "Pausar" : "Tocar"}
            aria-label={isPlaying ? "Pausar" : "Tocar"}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" fill="currentColor" />
            ) : (
              <Play className="w-4 h-4 ml-1" fill="currentColor" />
            )}
          </button>
          <button onClick={nextSong} className="text-text-subdued hover:text-white transition-colors" title="Próxima" aria-label="Próxima">
            <SkipForward className="w-5 h-5" fill="currentColor" />
          </button>
          <button className="text-text-subdued hover:text-white transition-colors" title="Repetir" aria-label="Repetir">
            <Repeat className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center w-full gap-2 text-xs text-text-subdued font-medium">
          <span className="min-w-[40px] text-right">{formatTime(progress)}</span>
          <Slider 
            value={progress} 
            max={duration} 
            onChange={seek}
            className="max-w-md"
          />
          <span className="min-w-[40px]">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Extra Controls */}
      <div className="flex items-center justify-end gap-3 w-[30%] min-w-[180px] text-text-subdued">
        <button className="hover:text-white transition-colors" title="Microfone" aria-label="Microfone"><Mic2 className="w-4 h-4" /></button>
        <button
          onClick={toggleQueue}
          title="Fila"
          aria-label="Fila"
          className={`hover:text-white transition-colors ${showQueue ? 'text-primary' : ''}`}
        >
          <ListMusic className="w-4 h-4" />
        </button>
        <button className="hover:text-white transition-colors" title="Saída de áudio" aria-label="Saída de áudio"><MonitorSpeaker className="w-4 h-4" /></button>
        <div className="flex items-center gap-2 w-24">
          <Volume2 className="w-4 h-4 shrink-0" />
          <Slider 
            value={volume} 
            max={1} 
            onChange={setVolume}
          />
        </div>
        <button
          onClick={toggleNowPlaying}
          title="Vista a tocar agora"
          aria-label="Vista a tocar agora"
          className={`hover:text-white transition-colors ${showNowPlaying ? 'text-primary' : ''}`}
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
