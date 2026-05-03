import { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { TopBar } from '@ui/layout/TopBar';
import { cn } from '@lib/utils';
import { ALBUM_COLORS } from '../../shared/ui/albumColors';
import { Pencil, ImagePlus, Check } from 'lucide-react';

export default function AddAlbum() {
  const [, navigate] = useLocation();

  const [albumName, setAlbumName] = useState('My Album');
  const [editingName, setEditingName] = useState(false);

  const [description, setDescription] = useState('');
  const [editingDesc, setEditingDesc] = useState(false);

  const [colorIdx, setColorIdx] = useState(0);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const color = ALBUM_COLORS[colorIdx];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverImage(URL.createObjectURL(file));
  };

  const handleSave = () => {
    if (!albumName.trim()) return;
    setSaved(true);
    setTimeout(() => navigate('/library'), 1000);
  };

  return (
    <div className="h-full flex flex-col overflow-y-auto overflow-x-hidden bg-[var(--color-background)] text-[var(--color-text-base)]">

      <div
        className={cn(
          "relative shrink-0 bg-gradient-to-b pb-12 transition-colors duration-500",
          color.bg,
          "to-[var(--color-background)]"
        )}
      >
        <TopBar backgroundOpacity={0} />

        {/* CONTENT */}
        <div className="px-6 md:px-8 pt-4 flex flex-col md:flex-row items-center md:items-end gap-6 md:gap-8">

          {/* LEFT */}
          <div className="flex flex-col items-center gap-6 shrink-0">

            {/* COVER */}
            <div
              className={cn(
                "w-56 h-56 md:w-60 md:h-60 rounded shadow-2xl flex items-center justify-center cursor-pointer overflow-hidden transition-all hover:scale-[1.02] relative group",
                !coverImage &&
                  `bg-gradient-to-br ${color.card}`
              )}
              onClick={() => fileRef.current?.click()}
            >
              {coverImage ? (
                <img src={coverImage} className="w-full h-full object-cover" />
              ) : (
                <ImagePlus className="w-20 h-20 text-[var(--color-text-subdued)]" />
              )}

              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 text-white">
                <ImagePlus className="w-8 h-8" />
                <span className="text-[10px] font-bold uppercase tracking-tighter">
                  Editar imagem
                </span>
              </div>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />

            {/* COLORS */}
            <div className="flex gap-2 p-2 bg-[var(--color-spotify-base)] rounded-full backdrop-blur-md shadow-inner border border-[var(--color-border)]">

              {ALBUM_COLORS.map((c, i) => (
                <button
                  key={c.label}
                  onClick={() => setColorIdx(i)}
                  className={cn(
                    "w-6 h-6 rounded-full border-2 transition-all hover:scale-125",
                    colorIdx === i
                      ? "border-[var(--color-text-base)] scale-110 shadow-lg"
                      : "border-transparent opacity-70 hover:opacity-100"
                  )}
                  style={{ background: c.hex }}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          {/* RIGHT */}
          <div className="flex flex-col gap-3 flex-1 w-full text-center md:text-left">

            <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-text-subdued)]">
              Álbum
            </span>

            {/* NAME */}
            {editingName ? (
              <input
                ref={nameInputRef}
                autoFocus
                value={albumName}
                onChange={(e) => setAlbumName(e.target.value)}
                onBlur={() => setEditingName(false)}
                onKeyDown={(e) => e.key === 'Enter' && setEditingName(false)}
                className="text-4xl sm:text-5xl md:text-7xl font-black bg-transparent text-[var(--color-text-base)] border-b border-[var(--color-border)] outline-none px-2 py-1 w-full"
              />
            ) : (
              <button
                onClick={() => {
                  setEditingName(true);
                  setTimeout(() => nameInputRef.current?.focus(), 0);
                }}
                className="group flex items-center justify-center md:justify-start gap-4 w-full"
              >
                <h1 className="text-4xl sm:text-5xl md:text-7xl font-black truncate text-[var(--color-text-base)]">
                  {albumName}
                </h1>

                <Pencil className="w-6 h-6 text-[var(--color-text-subdued)] opacity-0 group-hover:opacity-100 hidden md:block" />
              </button>
            )}

            {/* DESCRIPTION */}
            {editingDesc ? (
              <textarea
                ref={descRef}
                autoFocus
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => setEditingDesc(false)}
                rows={2}
                className="text-sm bg-transparent border border-[var(--color-border)] text-[var(--color-text-base)] px-3 py-2 rounded w-full outline-none"
                placeholder="Adicione uma descrição..."
              />
            ) : (
              <button
                onClick={() => {
                  setEditingDesc(true);
                  setTimeout(() => descRef.current?.focus(), 0);
                }}
                className="text-sm text-[var(--color-text-subdued)] hover:text-[var(--color-text-base)] transition flex items-center gap-2"
              >
                <span className="italic truncate">
                  {description || 'Adicionar descrição...'}
                </span>
                <Pencil className="w-3.5 h-3.5 hidden md:block" />
              </button>
            )}

            {/* ACTIONS */}
            <div className="flex flex-col sm:flex-row items-center gap-4 mt-6">

              <button
                onClick={handleSave}
                disabled={!albumName.trim() || saved}
                className={cn(
                  "w-full sm:w-auto px-12 py-3.5 rounded-full font-bold text-sm transition-all active:scale-95",
                  saved
                    ? "bg-green-500 text-black flex items-center gap-2"
                    : "bg-[var(--color-text-base)] text-[var(--color-background)] hover:scale-105 disabled:opacity-50"
                )}
              >
                {saved ? (
                  <>
                    <Check className="w-5 h-5" />
                    Salvo!
                  </>
                ) : (
                  "Salvar álbum"
                )}
              </button>

              <button
                onClick={() => navigate(-1 as any)}
                className="w-full sm:w-auto px-10 py-3.5 rounded-full border border-[var(--color-border)] text-[var(--color-text-base)] hover:bg-[var(--color-spotify-base)]"
              >
                Cancelar
              </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}