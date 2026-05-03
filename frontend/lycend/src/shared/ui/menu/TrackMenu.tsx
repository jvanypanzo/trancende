import { useState, useRef, useEffect } from 'react';
import {
  ListPlus,
  Share2,
  Heart,
  X,
  Check,
  Link2,
  PlusCircle,
} from 'lucide-react';

import { Song } from '@lib/mock-data';
import { usePlayer } from '@providers/PlayerContext';
import { cn } from '@lib/utils';

interface TrackMenuProps {
  song: Song;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement>;
}

const PLATFORMS = [
  {
    label: 'WhatsApp',
    color: 'hover:bg-[#25D366]/20 hover:text-[#25D366]',
    icon: () => (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347" />
      </svg>
    ),
    getUrl: (song: Song) =>
      `https://wa.me/?text=${encodeURIComponent(
        `🎵 Listen to "${song.title}" by ${song.artist} on Lycend!`
      )}`,
  },
  {
    label: 'X (Twitter)',
    color: 'hover:bg-white/10 hover:text-white',
    icon: () => (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.748l7.73-8.835L1.254 2.25H8.08l4.713 5.943zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
    getUrl: (song: Song) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        `🎵 "${song.title}" by ${song.artist} — now playing on Lycend!`
      )}`,
  },
  {
    label: 'Facebook',
    color: 'hover:bg-[#1877F2]/20 hover:text-[#1877F2]',
    icon: () => (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
    getUrl: (song: Song) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        'https://lycend.app'
      )}&quote=${encodeURIComponent(`"${song.title}" by ${song.artist}`)}`,
  },
  {
    label: 'Telegram',
    color: 'hover:bg-[#26A5E4]/20 hover:text-[#26A5E4]',
    icon: () => (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0z" />
      </svg>
    ),
    getUrl: (song: Song) =>
      `https://t.me/share/url?url=${encodeURIComponent(
        'https://lycend.app'
      )}&text=${encodeURIComponent(
        `🎵 "${song.title}" by ${song.artist} on Lycend!`
      )}`,
  },
];

export function TrackMenu({ song, onClose, anchorRef }: TrackMenuProps) {
  const { addToQueue } = usePlayer();
  const menuRef = useRef<HTMLDivElement>(null);

  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [queued, setQueued] = useState(false);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        !(anchorRef.current && anchorRef.current.contains(e.target as Node))
      ) {
        onClose();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () =>
      document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose, anchorRef]);

  const handleAddToQueue = () => {
    addToQueue(song);
    setQueued(true);

    setTimeout(() => {
      setQueued(false);
      onClose();
    }, 800);
  };

  const handleCopy = () => {
    const link = `https://lycend.app/track/${song.id}`;
    navigator.clipboard.writeText(link).catch(() => {});
    setCopied(true);

    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      ref={menuRef}
      className="absolute z-50 right-0 mt-1 w-56 bg-[#282828] rounded-lg shadow-2xl overflow-hidden border border-white/5"
    >
      {/* HEADER */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
        <img
          src={song.imageUrl || ''}
          alt={song.title}
          className="w-9 h-9 rounded object-cover"
        />

        <div className="min-w-0 flex-1">
          <p className="text-white text-sm font-semibold truncate">
            {song.title}
          </p>
          <p className="text-text-subdued text-xs truncate">
            {song.artist}
          </p>
        </div>

        <button onClick={onClose}>
          <X className="w-4 h-4 text-text-subdued hover:text-white" />
        </button>
      </div>

      {!showShare ? (
        <div className="py-1">

          <button
            onClick={handleAddToQueue}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white hover:bg-white/10"
          >
            {queued ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <ListPlus className="w-4 h-4 text-text-subdued" />
            )}
            {queued ? 'Added!' : 'Add to queue'}
          </button>

          <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white hover:bg-white/10">
            <Heart className="w-4 h-4 text-text-subdued" />
            Save to Liked Songs
          </button>

          <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white hover:bg-white/10">
            <PlusCircle className="w-4 h-4 text-text-subdued" />
            Add to playlist
          </button>

          <button
            onClick={() => setShowShare(true)}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white hover:bg-white/10 border-t border-white/10"
          >
            <Share2 className="w-4 h-4 text-text-subdued" />
            Share
          </button>
        </div>
      ) : (
        <div className="py-1">

          <button
            onClick={() => setShowShare(false)}
            className="w-full px-4 py-2 text-sm text-text-subdued hover:text-white"
          >
            ← Back
          </button>

          <button
            onClick={handleCopy}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white hover:bg-white/10"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Link2 className="w-4 h-4 text-text-subdued" />
            )}
            {copied ? 'Copied!' : 'Copy link'}
          </button>

          <div className="px-4 py-2 text-xs text-text-subdued">
            lycend.app/track/{song.id}
          </div>

          {PLATFORMS.map(({ label, icon: Icon, color, getUrl }) => (
            <a
              key={label}
              href={getUrl(song)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'flex items-center gap-3 px-4 py-2 text-sm text-text-subdued',
                color
              )}
            >
              <Icon />
              {label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}