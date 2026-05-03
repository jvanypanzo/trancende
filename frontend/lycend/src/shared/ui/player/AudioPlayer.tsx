import { useEffect, useRef } from 'react';
import { usePlayer } from '@providers/PlayerContext';

export function AudioPlayer() {
  const { currentSong, isPlaying, volume, progress, seek, nextSong } = usePlayer();
  const audioRef = useRef<HTMLAudioElement>(null);
  const isSeeking = useRef<boolean>(false);

  // Sync isPlaying with audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying && currentSong?.audioUrl) {
      // Reset audio source if song changed
      if (audio.src !== currentSong.audioUrl) {
        console.debug('[AudioPlayer] Loading audio:', {
          title: currentSong.title,
          url: currentSong.audioUrl.substring(0, 100) + '...',
        });
        audio.src = currentSong.audioUrl;
        audio.currentTime = 0;
      }

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          console.error('[AudioPlayer] Playback failed:', {
            title: currentSong.title,
            error: err.name,
            message: err.message,
          });
          // Handle errors gracefully
          if (err.name === 'NotAllowedError') {
            console.warn('[AudioPlayer] Playback not allowed - possibly blocked by browser');
          } else if (err.name === 'NotSupportedError') {
            console.warn('[AudioPlayer] Audio format not supported or CORS issue');
          } else if (err.name === 'AbortError') {
            console.warn('[AudioPlayer] Playback was aborted');
          }
        });
      }
    } else if (isPlaying && !currentSong?.audioUrl) {
      console.warn('[AudioPlayer] Cannot play - no audioUrl available:', currentSong?.title);
      audio.pause();
    } else {
      audio.pause();
    }
  }, [isPlaying, currentSong?.audioUrl]);

  // Reset audio when song ID changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong?.audioUrl) return;

    // Reset progress when changing songs
    isSeeking.current = true;
    audio.currentTime = 0;
    isSeeking.current = false;
  }, [currentSong?.id]);

  // Sync volume - responsive update
  useEffect(() => {
    if (audioRef.current) {
      const clampedVolume = Math.max(0, Math.min(1, volume));
      audioRef.current.volume = clampedVolume;
    }
  }, [volume]);

  // Handle timeupdate event to sync progress back to context
  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (audio && !isNaN(audio.currentTime) && !isSeeking.current) {
      // Update progress based on actual audio time
      seek(Math.floor(audio.currentTime));
    }
  };

  // Handle when audio finishes - trigger next song
  const handleEnded = () => {
    console.debug('[AudioPlayer] Audio ended:', currentSong?.title);
    nextSong();
  };

  // Handle errors
  const handleError = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const error = audio.error;
    if (error) {
      let errorMsg = 'Unknown error';
      switch (error.code) {
        case 1:
          errorMsg = 'MEDIA_ERR_ABORTED - Playback was aborted';
          break;
        case 2:
          errorMsg = 'MEDIA_ERR_NETWORK - Network error';
          break;
        case 3:
          errorMsg = 'MEDIA_ERR_DECODE - Decoding error';
          break;
        case 4:
          errorMsg = 'MEDIA_ERR_SRC_NOT_SUPPORTED - Format not supported or CORS issue';
          break;
      }
      console.error('[AudioPlayer] Error playing audio:', {
        title: currentSong?.title,
        code: error.code,
        message: errorMsg,
        source: currentSong?.audioUrl?.substring(0, 80) + '...',
      });
    }
  };

  // Handle seeking to prevent conflicts
  const handleSeeking = () => {
    isSeeking.current = true;
  };

  const handleSeeked = () => {
    isSeeking.current = false;
  };

  return (
    <audio
      ref={audioRef}
      onTimeUpdate={handleTimeUpdate}
      onEnded={handleEnded}
      onError={handleError}
      onSeeking={handleSeeking}
      onSeeked={handleSeeked}
      crossOrigin="anonymous"
    />
  );
}
