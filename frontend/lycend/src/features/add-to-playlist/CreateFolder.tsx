import { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { TopBar } from '@ui/layout/TopBar';
// import { MOCK_PLAYLISTS } from '@lib/mock-data';
import { cn } from '@lib/utils';
import { FolderOpen, Pencil, Check, Search, X } from 'lucide-react';
import { FOLDER_COLORS } from '../../shared/ui/cores';
import { PlaylistItem, ColorPicker } from './FolderComponents';

export default function CreateFolder() {
  const [, navigate] = useLocation();
  const [folderName, setFolderName] = useState('My Folder');
  const [editingName, setEditingName] = useState(false);
  const [colorIdx, setColorIdx] = useState(0);

  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [playlists, setPlaylists] = useState<any[]>([]); // TODO: tipar corretamente após integração

  const nameInputRef = useRef<HTMLInputElement>(null);
  const color = FOLDER_COLORS[colorIdx];

  // TODO: Buscar playlists do backend ao montar o componente
  // useEffect(() => {
  //   fetchPlaylistsFromAPI().then(setPlaylists);
  // }, []);

  // filtragem baseada no input de busca
  const filtered = playlists.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    p.owner?.toLowerCase().includes(search.toLowerCase())
  );

  const selectedPlaylists = playlists.filter(p => selectedIds.includes(p.id));

  // gerencia adicao e remocao de playlists no estado local
  const toggle = (id: string) =>
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );

  const handleSave = () => {
    if (!folderName.trim()) return;
    setSaved(true);
    setTimeout(() => navigate('/library'), 1000);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-spotify-base">
      <div
        className={cn(
          "relative shrink-0 bg-gradient-to-b",
          color.hex === '#16a34a' && 'from-green-600/30',
          color.hex === '#2563eb' && 'from-blue-600/30',
          color.hex === '#9333ea' && 'from-purple-600/30',
          color.hex === '#ec4899' && 'from-pink-500/30',
          color.hex === '#f97316' && 'from-orange-500/30',
          color.hex === '#dc2626' && 'from-red-600/30',
          color.hex === '#6366f1' && 'from-indigo-400/30',
          color.hex === '#14b8a6' && 'from-teal-400/30',
          color.hex === '#ca8a04' && 'from-yellow-600/30',
          color.hex === '#a7a7a7' && 'from-white/30',
          'to-[#121212]'
        )}
      >
        <TopBar backgroundOpacity={0} />

        <div className="px-6 pb-8 pt-2 flex items-end gap-6">
          <div className="relative group shrink-0">
            <div
              className={cn(
                "w-48 h-48 rounded-xl shadow-2xl flex items-center justify-center cursor-pointer transition-transform hover:scale-105 bg-gradient-to-br",
                color.hex === '#16a34a' && 'from-green-600/80 to-green-600/20',
                color.hex === '#2563eb' && 'from-blue-600/80 to-blue-600/20',
                color.hex === '#9333ea' && 'from-purple-600/80 to-purple-600/20',
                color.hex === '#ec4899' && 'from-pink-500/80 to-pink-500/20',
                color.hex === '#f97316' && 'from-orange-500/80 to-orange-500/20',
                color.hex === '#dc2626' && 'from-red-600/80 to-red-600/20',
                color.hex === '#6366f1' && 'from-indigo-400/80 to-indigo-400/20',
                color.hex === '#14b8a6' && 'from-teal-400/80 to-teal-400/20',
                color.hex === '#ca8a04' && 'from-yellow-600/80 to-yellow-600/20',
                color.hex === '#a7a7a7' && 'from-white/80 to-white/20'
              )}
              onClick={() => setEditingName(false)}
            >
              <FolderOpen className="w-24 h-24 text-white/80" strokeWidth={1.5} />
            </div>
            <ColorPicker currentIdx={colorIdx} onSelect={setColorIdx} />
          </div>

          <div className="flex flex-col gap-3 flex-1 min-w-0">
            <span className="text-white/60 text-xs font-bold uppercase tracking-widest">Playlist folder</span>

            {editingName ? (
              <input
                ref={nameInputRef}
                autoFocus
                value={folderName}
                onChange={e => setFolderName(e.target.value)}
                onBlur={() => setEditingName(false)}
                onKeyDown={e => e.key === 'Enter' && setEditingName(false)}
                className="text-5xl font-black text-white bg-white/10 border-b-2 border-white outline-none px-2 py-1 rounded-t w-full"
                placeholder="Folder name"
                aria-label="Folder name"
                title="Folder name"
              />
            ) : (
              <button
                onClick={() => { setEditingName(true); setTimeout(() => nameInputRef.current?.focus(), 0); }}
                className="text-5xl font-black text-white leading-tight text-left flex items-center gap-3 group hover:text-white/80 transition-colors"
              >
                <span className="truncate">{folderName || 'My Folder'}</span>
                <Pencil className="w-5 h-5 opacity-0 group-hover:opacity-100 shrink-0" />
              </button>
            )}

            <p className="text-white/50 text-sm">
              {selectedIds.length === 0 ? 'No playlists added yet' : `${selectedIds.length} playlists`}
            </p>

            <div className="flex items-center gap-3 mt-1">
              <button
                onClick={handleSave}
                disabled={!folderName.trim()}
                className={cn(
                  'px-8 py-3 rounded-full font-bold text-sm transition-all',
                  saved ? 'bg-primary text-black' : 'bg-white text-black hover:scale-105 disabled:opacity-40'
                )}
              >
                {saved ? 'Saved!' : 'Create folder'}
              </button>
              <button
                onClick={() => {
                  // Só permite cancelar se houver playlists selecionadas ou nome diferente do padrão
                  if (selectedIds.length > 0 || folderName !== 'My Folder') {
                    navigate(-1 as any);
                  }
                }}
                disabled={selectedIds.length === 0 && folderName === 'My Folder'}
                className={cn(
                  "px-6 py-3 rounded-full text-white text-sm font-bold transition-colors",
                  (selectedIds.length === 0 && folderName === 'My Folder')
                    ? 'opacity-40 cursor-not-allowed'
                    : 'hover:bg-white/10'
                )}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-8">
        {selectedPlaylists.length > 0 && (
          <div>
            <h3 className="text-white font-bold text-lg mb-3">In this folder</h3>
            <div className="grid grid-cols-1 gap-1">
              {selectedPlaylists.map(pl => (
                <PlaylistItem key={pl.id} playlist={pl} onToggle={toggle} variant="remove" />
              ))}
            </div>
          </div>
        )}
        <div>
          <h3 className="text-white font-bold text-lg mb-1">Add playlists</h3>
          <div className="flex items-center gap-3 bg-[#242424] rounded-md px-4 py-3 mb-5 max-w-md border border-white/10 focus-within:border-white/30">
            <Search className="w-4 h-4 text-text-subdued" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search your playlists"
              className="bg-transparent text-white text-sm outline-none flex-1"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="text-text-subdued hover:text-white transition-colors"
                title="Limpar busca"
                aria-label="Limpar busca"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Exemplo de item fixo para "Liked Songs" (opcional) */}
          {/* {!search && <PlaylistItem playlist={{}} onToggle={toggle} isSelected={selectedIds.includes('liked')} variant="liked" />} */}

          <div className="flex flex-col gap-1">
            {filtered.length === 0 ? (
              <span className="text-white/40 text-sm">No playlists found.</span>
            ) : (
              filtered.map(pl => (
                <PlaylistItem key={pl.id} playlist={pl} onToggle={toggle} isSelected={selectedIds.includes(pl.id)} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}