import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation } from 'wouter';
import { TopBar } from '@ui/layout/TopBar';
import { searchDeezerTracks } from '@shared/services/deezer';
import { graphqlRequest } from '@shared/services/graphql';
import { useAuth } from '../../app/providers/context/AuthContext';
import { usePlayer } from '@providers/PlayerContext';
import { formatTime, cn } from '@lib/utils';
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
  Clock,
} from 'lucide-react';
import { COVER_COLORS } from '../../shared/ui/Playlist/PlaylistConstants';

import type { ExternalTrack } from '@shared/services/deezer';

interface PlaylistTrack extends ExternalTrack {
  addedAt?: Date;
}

export default function CreatePlaylist() {
  const [, navigate] = useLocation();
  const { user, accessToken } = useAuth();
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();

  const [name, setName] = useState('My Playlist #1');
  const [description, setDescription] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [coverColorIdx, setCoverColorIdx] = useState(0);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [selectedTracks, setSelectedTracks] = useState<PlaylistTrack[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ExternalTrack[]>([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const coverColor = COVER_COLORS[coverColorIdx];

  // Search tracks with debounce
  const handleSearch = useCallback(
    async (query: string) => {
      setSearchQuery(query);
      setError(null);

      if (!query.trim()) {
        setSearchResults([]);
        return;
      }

      setLoading(true);
      try {
        const results = await searchDeezerTracks(query, 20, accessToken ?? undefined);
        setSearchResults(results);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to search tracks');
        setSearchResults([]);
      } finally {
        setLoading(false);
      }
    },
    [accessToken]
  );

  const addTrack = useCallback((track: ExternalTrack) => {
    setSelectedTracks((prev) =>
      prev.some((t) => t.id === track.id)
        ? prev
        : [...prev, { ...track, addedAt: new Date() }]
    );
  }, []);

  const removeTrack = useCallback((trackId: string) => {
    setSelectedTracks((prev) => prev.filter((t) => t.id !== trackId));
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Store the file for later conversion to base64
    setSelectedImageFile(file);

    // Show preview with blob URL
    const url = URL.createObjectURL(file);
    setCoverImage(url);
    setShowColorPicker(false);
  };

  const convertImageToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSave = async () => {
    if (!name.trim()) return;

    setSaved(true);
    try {
      let imageBase64: string | undefined;

      // Convert selected image to base64 if available
      if (selectedImageFile) {
        imageBase64 = await convertImageToBase64(selectedImageFile);
        console.log('[CreatePlaylist] Image converted to base64, length:', imageBase64?.length);
      } else {
        console.log('[CreatePlaylist] No image file selected');
      }

      const mutation = `
        mutation CreatePlaylist($createPlaylistDto: CreatePlaylistDto!) {
          createPlaylist(createPlaylistDto: $createPlaylistDto) {
            id
            title
            description
            imageUrl
          }
        }
      `;

      const payload = {
        createPlaylistDto: {
          title: name,
          description: description,
          colorGradient: `${coverColor.from}`,
          imageUrl: imageBase64 || undefined,
          tracks: selectedTracks.map((t) => ({
            externalId: t.id,
            title: t.title,
            artist: t.artist,
            albumName: t.albumName,
            durationSeconds: t.durationSeconds,
            imageUrl: t.imageUrl,
            externalUrl: t.externalUrl,
            audioUrl: t.audioUrl,
            source: t.source,
          })),
        },
      };

      console.log('[CreatePlaylist] Sending payload with image:', !!payload.createPlaylistDto.imageUrl);

      const data = await graphqlRequest(
        mutation,
        payload,
        accessToken ?? undefined
      );

      if (data?.createPlaylist?.id) {
        setTimeout(() => navigate(`/playlist/${data.createPlaylist.id}`), 1200);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create playlist');
      setSaved(false);
    }
  };

  const totalDuration = selectedTracks.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);

  return (
    <div className="h-full flex flex-col overflow-hidden bg-spotify-base">
      <div
        className={cn(
          'relative shrink-0 bg-gradient-to-b to-spotify-base',
          coverColor.from
        )}
      >
        <TopBar backgroundOpacity={0} />

        <div className="px-6 pb-8 pt-2 flex items-end gap-6">
          <div className="relative group shrink-0">
            <div
              className={cn(
                'w-52 h-52 rounded shadow-2xl flex items-center justify-center cursor-pointer overflow-hidden',
                !coverImage && `bg-gradient-to-br ${coverColor.from} ${coverColor.to}`
              )}
              onClick={() => setShowColorPicker((prev) => !prev)}
            >
              {coverImage ? (
                <img
                  src={coverImage}
                  alt="cover"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Music2 className="w-20 h-20 text-white/30" />
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                <ImagePlus className="w-8 h-8 text-white" />
                <span className="text-white text-sm font-medium">Edit image</span>
              </div>
            </div>

            {showColorPicker && (
              <div className="absolute top-full left-0 mt-2 z-50 bg-[#282828] rounded-xl shadow-2xl p-4 w-64 border border-white/10">
                <p className="text-white text-xs font-bold mb-3 uppercase tracking-wider">
                  Choose colour
                </p>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {COVER_COLORS.map((c, i) => (
                    <button
                      key={c.label}
                      onClick={() => {
                        setCoverColorIdx(i);
                        setCoverImage(null);
                        setShowColorPicker(false);
                      }}
                      className={cn(
                        'w-12 h-12 rounded-md transition-all hover:scale-110 ring-2',
                        coverColorIdx === i && !coverImage
                          ? 'ring-white'
                          : 'ring-transparent'
                      )}
                      style={{ background: c.hex }}
                      title={c.label}
                    />
                  ))}
                </div>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md bg-spotify-tinted-base hover:bg-spotify-tinted-highlight text-white text-sm font-medium transition-colors"
                >
                  <ImagePlus className="w-4 h-4" />
                  Upload image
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

          <div className="flex flex-col gap-3 flex-1 min-w-0">
            <span className="text-white text-xs font-bold uppercase tracking-widest">
              Playlist
            </span>

            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  ref={nameRef}
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setEditingName(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setEditingName(false);
                  }}
                  className="text-5xl font-black text-white bg-white/10 border-b-2 border-white outline-none px-2 py-1 rounded-t w-full leading-tight"
                  maxLength={60}
                />
              </div>
            ) : (
              <button
                onClick={() => {
                  setEditingName(true);
                  setTimeout(() => nameRef.current?.focus(), 0);
                }}
                className="text-5xl font-black text-white leading-tight text-left hover:text-white/80 transition-colors flex items-center gap-3 group"
              >
                <span className="truncate">{name || 'My Playlist'}</span>
                <Pencil className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </button>
            )}

            {editingDesc ? (
              <textarea
                ref={descRef}
                autoFocus
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => setEditingDesc(false)}
                placeholder="Add an optional description"
                rows={2}
                className="text-sm text-white/70 bg-white/10 border border-white/20 outline-none px-3 py-2 rounded resize-none w-full placeholder:text-white/30"
                maxLength={200}
              />
            ) : (
              <button
                onClick={() => {
                  setEditingDesc(true);
                  setTimeout(() => descRef.current?.focus(), 0);
                }}
                className="text-sm text-white/60 text-left hover:text-white/80 transition-colors flex items-center gap-2 group"
              >
                <span className="italic">
                  {description || 'Add an optional description…'}
                </span>
                <Pencil className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            )}

            <p className="text-white/60 text-sm">
              You • {selectedTracks.length}{' '}
              {selectedTracks.length === 1 ? 'song' : 'songs'}
              {selectedTracks.length > 0 &&
                `, ${Math.floor(totalDuration / 60)} min`}
            </p>

            <div className="flex items-center gap-3 mt-1">
              <button
                onClick={handleSave}
                disabled={!name.trim()}
                className={cn(
                  'px-8 py-3 rounded-full font-bold text-sm transition-all',
                  saved
                    ? 'bg-primary text-black flex items-center gap-2'
                    : 'bg-white text-black hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed'
                )}
              >
                {saved ? (
                  <>
                    <Check className="w-4 h-4" /> Saved!
                  </>
                ) : (
                  'Save playlist'
                )}
              </button>
              <button
                onClick={() => navigate(-1 as any)}
                disabled={
                  selectedTracks.length === 0 &&
                  name === 'My Playlist #1' &&
                  !description
                }
                className={cn(
                  'px-6 py-3 rounded-full text-white text-sm font-bold transition-colors',
                  selectedTracks.length === 0 &&
                    name === 'My Playlist #1' &&
                    !description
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
        {error && (
          <div className="bg-red-500/20 text-red-400 p-4 rounded-lg border border-red-500/30">
            {error}
          </div>
        )}

        {selectedTracks.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-bold text-lg">Added songs</h3>
              <span className="text-text-subdued text-sm">{selectedTracks.length} songs</span>
            </div>

            <div className="grid grid-cols-[16px_1fr_1fr_64px_40px] gap-4 px-3 py-2 text-text-subdued text-xs font-semibold uppercase tracking-wider border-b border-white/10 mb-1">
              <span>#</span>
              <span>Title</span>
              <span>Album</span>
              <span className="flex justify-end">
                <Clock className="w-3.5 h-3.5" />
              </span>
              <span />
            </div>

            <div className="flex flex-col">
              {selectedTracks.map((track, i) => {
                const isCurrent = currentSong?.id === track.id;
                return (
                  <div
                    key={`${track.id}-${i}`}
                    className="grid grid-cols-[16px_1fr_1fr_64px_40px] gap-4 px-3 py-2 rounded-md hover:bg-white/5 group items-center cursor-default"
                    onDoubleClick={() =>
                      isCurrent
                        ? togglePlay()
                        : playSong(track as any, selectedTracks as any)
                    }
                  >
                    <div className="relative flex items-center justify-end w-4">
                      <span
                        className={cn(
                          'group-hover:hidden text-xs',
                          isCurrent ? 'text-primary' : 'text-text-subdued'
                        )}
                      >
                        {i + 1}
                      </span>
                      <button
                        onClick={() =>
                          isCurrent
                            ? togglePlay()
                            : playSong(track as any, selectedTracks as any)
                        }
                        className="hidden group-hover:flex text-white"
                      >
                        {isCurrent && isPlaying ? (
                          <Pause
                            className="w-3.5 h-3.5"
                            fill="currentColor"
                          />
                        ) : (
                          <Play className="w-3.5 h-3.5" fill="currentColor" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center gap-3 min-w-0">
                      {track.imageUrl && (
                        <img
                          src={track.imageUrl}
                          alt=""
                          className="w-9 h-9 rounded object-cover shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p
                          className={cn(
                            'text-sm font-medium truncate',
                            isCurrent ? 'text-primary' : 'text-white'
                          )}
                        >
                          {track.title}
                        </p>
                        <p className="text-xs text-text-subdued truncate">
                          {track.artist}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-text-subdued truncate">
                      {track.albumName}
                    </p>
                    <p className="text-sm text-text-subdued text-right tabular-nums">
                      {track.durationSeconds
                        ? formatTime(track.durationSeconds)
                        : '0:00'}
                    </p>
                    <button
                      onClick={() => removeTrack(track.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-text-subdued hover:text-red-400 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <h3 className="text-white font-bold text-lg mb-1">
            {selectedTracks.length === 0
              ? "Let's find something for your playlist"
              : 'Add more songs'}
          </h3>
          <p className="text-text-subdued text-sm mb-4">
            Search for songs from Deezer
          </p>

          <div className="flex items-center gap-3 bg-[#242424] rounded-md px-4 py-3 mb-5 max-w-md border border-white/10 focus-within:border-white/30 transition-colors">
            <Search className="w-4 h-4 text-text-subdued shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search for songs"
              className="bg-transparent text-white text-sm outline-none flex-1 placeholder:text-text-subdued"
              autoComplete="off"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                }}
                className="text-text-subdued hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1">
            {loading && (
              <p className="text-text-subdued text-sm py-4">Searching...</p>
            )}
            {!loading && searchResults.length === 0 && searchQuery && (
              <p className="text-text-subdued text-sm py-4">
                No songs found for "{searchQuery}"
              </p>
            )}
            {!loading &&
              searchResults.map((track) => {
                const isAdded = selectedTracks.some((t) => t.id === track.id);
                const isCurrent = currentSong?.id === track.id;
                return (
                  <div
                    key={track.id}
                    className="flex items-center gap-4 px-3 py-2.5 rounded-md hover:bg-white/5 group transition-colors"
                  >
                    <div className="relative shrink-0">
                      {track.imageUrl && (
                        <img
                          src={track.imageUrl}
                          alt=""
                          className="w-10 h-10 rounded object-cover"
                        />
                      )}
                      <button
                        onClick={() =>
                          isCurrent
                            ? togglePlay()
                            : playSong(track as any, searchResults as any)
                        }
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded"
                      >
                        {isCurrent && isPlaying ? (
                          <Pause
                            className="w-4 h-4 text-white"
                            fill="currentColor"
                          />
                        ) : (
                          <Play
                            className="w-4 h-4 text-white"
                            fill="currentColor"
                          />
                        )}
                      </button>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          'text-sm font-medium truncate',
                          isCurrent ? 'text-primary' : 'text-white'
                        )}
                      >
                        {track.title}
                      </p>
                      <p className="text-xs text-text-subdued truncate">
                        {track.artist} • {track.albumName}
                      </p>
                    </div>
                    <span className="text-xs text-text-subdued tabular-nums mr-2">
                      {track.durationSeconds
                        ? formatTime(track.durationSeconds)
                        : '0:00'}
                    </span>
                    <button
                      onClick={() =>
                        isAdded ? removeTrack(track.id) : addTrack(track)
                      }
                      className={cn(
                        'shrink-0 w-8 h-8 rounded-full border flex items-center justify-center transition-all text-sm font-bold',
                        isAdded
                          ? 'border-text-subdued text-text-subdued hover:border-red-400 hover:text-red-400'
                          : 'border-white text-white hover:scale-105 hover:border-primary hover:text-primary'
                      )}
                    >
                      {isAdded ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
