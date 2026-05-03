import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Song, MOCK_SONGS, MOCK_PLAYLISTS } from '@lib/mock-data';

interface PlayerContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  queue: Song[];
  recentPlaylistIds: string[];
  showNowPlaying: boolean;
  showQueue: boolean;
  toggleNowPlaying: () => void;
  toggleQueue: () => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (id: string) => void;
  addRecentPlaylist: (id: string) => void;
  playSong: (song: Song, queue?: Song[]) => void;
  togglePlay: () => void;
  nextSong: () => void;
  prevSong: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [queue, setQueue] = useState<Song[]>([]);
  const [recentPlaylistIds, setRecentPlaylistIds] = useState<string[]>([]);
  const [showNowPlaying, setShowNowPlaying] = useState(false);
  const [showQueue, setShowQueue] = useState(false);

  const toggleNowPlaying = () => setShowNowPlaying(prev => !prev);
  const toggleQueue = () => setShowQueue(prev => !prev);

  const addToQueue = (song: Song) => {
    setQueue(prev => {
      if (prev.find(s => s.id === song.id)) return prev;
      return [...prev, song];
    });
  };

  const removeFromQueue = (id: string) => {
    setQueue(prev => prev.filter(s => s.id !== id));
  };

  const addRecentPlaylist = (id: string) => {
    setRecentPlaylistIds(prev => [id, ...prev.filter(x => x !== id)].slice(0, 20));
  };

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isPlaying && currentSong) {
      timerRef.current = window.setInterval(() => {
        setProgress((p) => {
          if (p >= currentSong.duration) {
            nextSong();
            return 0;
          }
          return p + 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentSong]);

  const playSong = (song: Song, newQueue?: Song[]) => {
    setCurrentSong(song);
    setIsPlaying(true);
    setProgress(0);
    if (newQueue) {
      setQueue(newQueue);
      const matched = MOCK_PLAYLISTS.find(pl =>
        newQueue.length > 0 && pl.songs.some(s => s.id === newQueue[0].id) &&
        pl.songs.some(s => s.id === song.id)
      );
      if (matched) {
        setRecentPlaylistIds(prev => [matched.id, ...prev.filter(x => x !== matched.id)].slice(0, 20));
      }
    } else if (queue.length === 0) {
      setQueue(MOCK_SONGS);
    }
  };

  const togglePlay = () => {
    if (!currentSong && queue.length > 0) {
      playSong(queue[0]);
    } else if (currentSong) {
      setIsPlaying(!isPlaying);
    }
  };

  const nextSong = () => {
    if (!currentSong || queue.length === 0) return;
    const currentIndex = queue.findIndex(s => s.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % queue.length;
    playSong(queue[nextIndex], queue);
  };

  const prevSong = () => {
    if (!currentSong || queue.length === 0) return;
    if (progress > 3) {
      setProgress(0);
      return;
    }
    const currentIndex = queue.findIndex(s => s.id === currentSong.id);
    const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
    playSong(queue[prevIndex], queue);
  };

  const seek = (time: number) => {
    if (currentSong) {
      setProgress(Math.min(time, currentSong.duration));
    }
  };

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        progress,
        duration: currentSong?.duration || 0,
        volume,
        queue,
        recentPlaylistIds,
        showNowPlaying,
        showQueue,
        toggleNowPlaying,
        toggleQueue,
        addToQueue,
        removeFromQueue,
        addRecentPlaylist,
        playSong,
        togglePlay,
        nextSong,
        prevSong,
        seek,
        setVolume,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() 
{
  const context = useContext(PlayerContext);
  if (context === undefined) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
