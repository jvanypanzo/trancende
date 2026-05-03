import { useState, useRef, useCallback } from 'react';
import { useLocation } from 'wouter';
import { TopBar } from '@ui/layout/TopBar';
import { Song } from '@lib/mock-data';
import { formatTime, cn } from '@lib/utils';
import { usePlayer } from '@providers/PlayerContext';

import {
  Music2,
  Search,
  X,
  Plus,
  Trash2,
  Pencil,
  Check,
  Play,
  Pause,
  ImagePlus,
  Clock
} from 'lucide-react';

import { COVER_COLORS } from '../../shared/ui/Playlist/PlaylistConstants';

export default function CreatePlaylist() {
  const [, navigate] = useLocation();
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();

  const [name, setName] = useState('My Playlist #1');
  const [description, setDescription] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [coverColorIdx, setCoverColorIdx] = useState(0);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [saved, setSaved] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const coverColor = COVER_COLORS[coverColorIdx];

  const [allSongs] = useState<Song[]>([]);

  const filteredSongs = searchQuery.trim()
    ? allSongs.filter(s =>
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.album.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allSongs.slice(0, 8);

  const addSong = useCallback((song: Song) => {
    setSongs(prev =>
      prev.some(s => s.id === song.id) ? prev : [...prev, song]
    );
  }, []);

  const removeSong = useCallback((id: string) => {
    setSongs(prev => prev.filter(s => s.id !== id));
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverImage(URL.createObjectURL(file));
    setShowColorPicker(false);
  };

  const handleSave = () => {
    if (!name.trim()) return;
    setSaved(true);
    setTimeout(() => navigate('/library'), 1000);
  };

  const totalDuration = songs.reduce((acc, s) => acc + s.duration, 0);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-spotify-base text-white">

      {/* TOP BAR */}
      <TopBar backgroundOpacity={0} />

      {/* HEADER */}
      <div className={cn(
        "relative shrink-0 bg-gradient-to-b to-spotify-base",
        coverColor.from
      )}>

        <div className="px-6 pb-8 pt-4 flex items-end gap-6">

          {/* COVER */}
          <div className="relative shrink-0 group">

            <div
              className={cn(
                "w-52 h-52 rounded shadow-2xl flex items-center justify-center cursor-pointer overflow-hidden transition",
                !coverImage && `bg-gradient-to-br ${coverColor.from} ${coverColor.to}`
              )}
              onClick={() => setShowColorPicker(v => !v)}
            >
              {coverImage ? (
                <img
                  src={coverImage}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Music2 className="w-20 h-20 text-white/30" />
              )}
            </div>

            {showColorPicker && (
              <div className="absolute top-full left-0 mt-3 bg-[#181818] border border-white/10 rounded-xl p-3 z-50 w-64">
                <p className="text-xs text-white/60 mb-2 uppercase">
                  Escolher cor
                </p>

                <div className="grid grid-cols-4 gap-2">
                  {COVER_COLORS.map((c, i) => (
                    <button
                      key={c.label}
                      onClick={() => {
                        setCoverColorIdx(i);
                        setCoverImage(null);
                        setShowColorPicker(false);
                      }}
                      className={cn(
                        "w-10 h-10 rounded-md transition hover:scale-110",
                        coverColorIdx === i && !coverImage
                          ? "ring-2 ring-white"
                          : ""
                      )}
                      style={{ background: c.hex }}
                    />
                  ))}
                </div>

                <button
                  onClick={() => fileRef.current?.click()}
                  className="mt-3 w-full flex items-center justify-center gap-2 py-2 bg-white/10 hover:bg-white/20 rounded-md text-sm"
                >
                  <ImagePlus className="w-4 h-4" />
                  Upload imagem
                </button>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </div>
            )}
          </div>

          {/* INFO */}
          <div className="flex flex-col gap-3 flex-1">

            <span className="text-white/60 text-xs uppercase tracking-widest">
              Playlist
            </span>

            <h1 className="text-5xl font-black">
              {name}
            </h1>

            <p className="text-white/50 text-sm">
              {songs.length} músicas • {Math.floor(totalDuration / 60)} min
            </p>

            <div className="flex gap-3 mt-3">

              <button
                onClick={handleSave}
                disabled={!name.trim()}
                className={cn(
                  "px-6 py-3 rounded-full font-bold text-sm transition",
                  saved
                    ? "bg-primary text-black flex items-center gap-2"
                    : "bg-white text-black hover:scale-105"
                )}
              >
                {saved ? <><Check className="w-4 h-4" /> Salvo</> : 'Salvar'}
              </button>

              <button
                onClick={() => navigate(-1 as any)}
                className="px-6 py-3 rounded-full text-sm text-white/70 hover:bg-white/10"
              >
                Cancelar
              </button>

            </div>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div className="flex-1 overflow-y-auto bg-spotify-base px-6 py-6">

        <div className="flex flex-col gap-2">

          {filteredSongs.length === 0 ? (
            <p className="text-white/40 text-sm">
              Nenhuma música encontrada
            </p>
          ) : (
            filteredSongs.map(song => (
              <div
                key={song.id}
                className="flex items-center gap-4 p-2 rounded-md hover:bg-white/5"
              >
                <img src={song.imageUrl} className="w-10 h-10 rounded" />

                <div className="flex-1">
                  <p className="text-sm">{song.title}</p>
                  <p className="text-xs text-white/50">{song.artist}</p>
                </div>

                <span className="text-xs text-white/40">
                  {formatTime(song.duration)}
                </span>
              </div>
            ))
          )}

        </div>
      </div>
    </div>
  );
}