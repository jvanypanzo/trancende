import { useState, useRef, useEffect } from 'react';
import {
  ListPlus, Share2, Heart, X, Check, Link2, PlusCircle
} from 'lucide-react';
import { usePlayer } from '@providers/PlayerContext';
import { cn } from '@lib/utils';

interface ExternalTrack {
  id: string;
  title: string;
  artist: string;
  imageUrl?: string;
  audioUrl?: string;
  externalUrl?: string;
  artistId?: string;
  artistImage?: string;
}

type Platform = {
  label: string;
  color: string;
  icon: React.FC<{ className?: string }>;
  getUrl: (track: ExternalTrack) => string;
};

const PLATFORMS: Platform[] = [
  {
    label: 'WhatsApp',
    color: 'hover:bg-[#25D366]/20 hover:text-[#25D366]',
    icon: (props) => (
      <svg {...props} fill="currentColor" viewBox="0 0 24 24">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967..." />
      </svg>
    ),
    getUrl: (track) =>
      `https://wa.me/?text=${encodeURIComponent(`🎵 "${track.title}" - ${track.artist}`)}`,
  },
  {
    label: 'X (Twitter)',
    color: 'hover:bg-white/10 hover:text-white',
    icon: (props) => (
      <svg {...props} fill="currentColor" viewBox="0 0 24 24">
        <path d="M18.244 2.25h3.308l-7.227 8.26..." />
      </svg>
    ),
    getUrl: (track) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(`🎵 ${track.title} - ${track.artist}`)}`,
  },
  {
    label: 'Facebook',
    color: 'hover:bg-[#1877F2]/20 hover:text-[#1877F2]',
    icon: (props) => (
      <svg {...props} fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12..." />
      </svg>
    ),
    getUrl: () =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://lycend.app')}`,
  },
  {
    label: 'Telegram',
    color: 'hover:bg-[#26A5E4]/20 hover:text-[#26A5E4]',
    icon: (props) => (
      <svg {...props} fill="currentColor" viewBox="0 0 24 24">
        <path d="M11.944 0A12 12 0 0 0 0 12..." />
      </svg>
    ),
    getUrl: (track) =>
      `https://t.me/share/url?url=${encodeURIComponent('https://lycend.app')}&text=${encodeURIComponent(`${track.title} - ${track.artist}`)}`,
  },
];

interface Props {
  track: ExternalTrack;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
}

export function ExternalTrackMenu({ track, onClose, anchorRef }: Props) {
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
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose, anchorRef]);

  const handleAddToQueue = () => {
    addToQueue(track as any);
    setQueued(true);

    setTimeout(() => setQueued(false), 1500);
  };

  const handleCopy = () => {
    const link = `https://lycend.app/external-playlist/track/${track.id}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      ref={menuRef}
      className="absolute z-50 right-0 mt-1 w-56 bg-[#282828] rounded-lg shadow-2xl overflow-hidden border border-white/5 top-full"
    >
      {/* HEADER */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
        <img
          src={track.imageUrl || ''}
          className="w-9 h-9 rounded object-cover"
        />

        <div className="min-w-0 flex-1">
          <p className="text-white text-sm font-semibold truncate">
            {track.title}
          </p>
          <p className="text-text-subdued text-xs truncate">
            {track.artist}
          </p>
        </div>

        <button onClick={onClose}>
          <X className="w-4 h-4 text-text-subdued" />
        </button>
      </div>

      {!showShare ? (
        <div className="py-1">
          <button
            onClick={handleAddToQueue}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-2.5 text-sm',
              queued ? 'text-primary' : 'text-white hover:bg-white/10'
            )}
          >
            {queued ? (
              <Check className="w-4 h-4" />
            ) : (
              <ListPlus className="w-4 h-4 text-text-subdued" />
            )}
            {queued ? 'Adicionado' : 'Adicionar à fila'}
          </button>

          <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white hover:bg-white/10">
            <Heart className="w-4 h-4 text-text-subdued" />
            Gostar
          </button>

          <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white hover:bg-white/10">
            <PlusCircle className="w-4 h-4 text-text-subdued" />
            Adicionar à playlist
          </button>

          <button
            onClick={() => setShowShare(true)}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white hover:bg-white/10 border-t border-white/10"
          >
            <Share2 className="w-4 h-4 text-text-subdued" />
            Partilhar
          </button>
        </div>
      ) : (
        <div className="py-1">
          <button
            onClick={() => setShowShare(false)}
            className="w-full px-4 py-2 text-sm text-text-subdued hover:bg-white/10"
          >
            ← Voltar
          </button>

          <button
            onClick={handleCopy}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white hover:bg-white/10"
          >
            {copied ? (
              <Check className="w-4 h-4 text-primary" />
            ) : (
              <Link2 className="w-4 h-4 text-text-subdued" />
            )}
            {copied ? 'Copiado!' : 'Copiar link'}
          </button>

          <div className="px-4 py-2 text-xs text-text-subdued">
            lycend.app/track/{track.id}
          </div>

          {PLATFORMS.map((p) => (
            <a
              key={p.label}
              href={p.getUrl(track)}
              target="_blank"
              className={cn(
                'flex items-center gap-3 px-4 py-2 text-sm text-text-subdued',
                p.color
              )}
            >
              <p.icon className="w-4 h-4" />
              {p.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}