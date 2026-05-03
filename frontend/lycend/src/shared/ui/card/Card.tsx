import { Play } from 'lucide-react';
import { usePlayer } from '@providers/PlayerContext';
import { Link } from 'wouter';

import type { Playlist } from '@shared/types/music';

interface CardProps {
  item: Playlist;
}

export function Card({ item }: CardProps) {
  const { playSong } = usePlayer();

  const handlePlayClick = (e: React.MouseEvent) => {
    e.preventDefault();

    if (item.songs && item.songs.length > 0) {
      playSong(item.songs[0], item.songs);
    }
  };

  return (
    <Link
      href={item.isExternal ? `/external-playlist/${item.id}` : `/playlist/${item.id}`}
      className="bg-spotify-base hover:bg-spotify-elevated-base transition-all duration-300 p-4 rounded-md cursor-pointer group flex flex-col gap-4"
    >
      <div className="relative aspect-square w-full shadow-[0_8px_24px_rgba(0,0,0,0.5)] rounded-md overflow-hidden">
        <img
          src={item.imageUrl || ''}
          alt={item.title}
          className="w-full h-full object-cover"
        />

        <button
          onClick={handlePlayClick}
          className="absolute bottom-2 right-2 w-12 h-12 bg-primary rounded-full flex items-center justify-center text-black opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-xl hover:scale-105 hover:bg-primary-highlight"
          title={`Tocar playlist ${item.title}`}
          aria-label={`Tocar playlist ${item.title}`}
        >
          <Play className="w-6 h-6 ml-1" fill="currentColor" />
        </button>
      </div>

      <div className="flex flex-col gap-1 min-h-[60px]">
        <h3 className="text-white font-bold truncate">
          {item.title}
        </h3>

        <p className="text-sm text-text-subdued line-clamp-2 leading-tight">
          {item.description || 'Sem descrição'}
        </p>
      </div>
    </Link>
  );
}