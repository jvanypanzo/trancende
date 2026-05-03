import { FolderOpen, Pencil, Check, Plus, Trash2, Heart } from 'lucide-react';
import { cn } from '@lib/utils';
import { FOLDER_COLORS } from '../../shared/ui/Folder/FolderConstants';

// componente de linha de playlist para selecao ou remocao
export function PlaylistItem({ 
  playlist, 
  isSelected, 
  onToggle, 
  variant = 'add' 
}: { 
  playlist: any; 
  isSelected?: boolean; 
  onToggle: (id: string) => void;
  variant?: 'add' | 'remove' | 'liked';
}) {
  const isLiked = variant === 'liked';
  
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 group transition-colors">
      {isLiked ? (
        <div className="w-10 h-10 rounded bg-gradient-to-br from-indigo-600 to-indigo-300 flex items-center justify-center shrink-0">
          <Heart className="w-5 h-5 text-white" fill="white" />
        </div>
      ) : (
        <img src={playlist.imageUrl} alt={playlist.title} className="w-10 h-10 rounded object-cover shrink-0" />
      )}
      
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-medium truncate">{isLiked ? 'Liked Songs' : playlist.title}</p>
        <p className="text-text-subdued text-xs truncate">
          Playlist • {isLiked ? '254 songs' : `${playlist.owner} ${playlist.songs ? `• ${playlist.songs.length} songs` : ''}`}
        </p>
      </div>

      {variant === 'remove' ? (
        <button onClick={() => onToggle(playlist.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-text-subdued hover:text-red-400">
          <Trash2 className="w-4 h-4" />
        </button>
      ) : (
        <button
          onClick={() => onToggle(isLiked ? 'liked' : playlist.id)}
          className={cn(
            'w-8 h-8 rounded-full border flex items-center justify-center transition-all shrink-0',
            isSelected
              ? 'border-text-subdued text-text-subdued hover:border-red-400 hover:text-red-400'
              : 'border-white text-white hover:scale-105 hover:border-primary hover:text-primary'
          )}
        >
          {isSelected ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </button>
      )}
    </div>
  );
}

// seletor de cores simplificado
export function ColorPicker({ currentIdx, onSelect }: { currentIdx: number; onSelect: (i: number) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5 max-w-[192px]">
      {FOLDER_COLORS.map((c, i) => (
        <button
          key={c.label}
          onClick={() => onSelect(i)}
          className={cn(
            'w-6 h-6 rounded-full border-2 transition-all hover:scale-110',
            currentIdx === i ? 'border-white scale-110' : 'border-transparent'
          )}
          style={{ background: c.hex }}
        />
      ))}
    </div>
  );
}