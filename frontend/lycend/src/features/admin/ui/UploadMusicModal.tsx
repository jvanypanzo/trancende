import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, X, Music, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../../../app/providers/context/AuthContext';
import Swal from 'sweetalert2';

export function UploadMusicModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { accessToken } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    album: '',
    genre: '',
    year: new Date().getFullYear().toString(),
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const Toast = Swal.mixin({
    toast: true,
    position: 'bottom-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.onmouseenter = Swal.stopTimer;
      toast.onmouseleave = Swal.resumeTimer;
    }
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type.includes('audio/')) {
        setFile(droppedFile);
        // Auto-fill title with filename without extension if empty
        if (!formData.title) {
          setFormData((prev) => ({
            ...prev,
            title: droppedFile.name.replace(/\.[^/.]+$/, ''),
          }));
        }
      } else {
        Toast.fire({ icon: 'error', title: 'Please upload a valid audio file (.mp3, .wav, etc.)' });
      }
    }
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      setCover(selectedFile);
      setCoverPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      if (!formData.title) {
        setFormData((prev) => ({
          ...prev,
          title: selectedFile.name.replace(/\.[^/.]+$/, ''),
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      Toast.fire({ icon: 'warning', title: 'Please select an audio file to upload.' });
      return;
    }
    if (!formData.title || !formData.artist) {
      Toast.fire({ icon: 'warning', title: 'Title and Artist are required fields.' });
      return;
    }

    setIsUploading(true);

    try {
      const data = new FormData();
      data.append('file', file);
      if (cover) {
        data.append('cover', cover);
      }
      data.append('title', formData.title);
      data.append('artist', formData.artist);
      data.append('album', formData.album);
      data.append('genre', formData.genre);
      data.append('year', formData.year);
      
      // Calculate audio duration
      const getDuration = (audioFile: File): Promise<number> => {
        return new Promise((resolve) => {
          const audio = new Audio();
          const objectUrl = URL.createObjectURL(audioFile);
          audio.onloadedmetadata = () => {
            resolve(Math.round(audio.duration * 1000));
            URL.revokeObjectURL(objectUrl);
          };
          audio.onerror = () => {
            resolve(0);
            URL.revokeObjectURL(objectUrl);
          };
          audio.src = objectUrl;
        });
      };
      
      const durationMs = await getDuration(file);
      if (durationMs > 0) {
        data.append('duration_ms', durationMs.toString());
      }
      
      const API_URL = import.meta.env.VITE_API_URL || '';
      
      const res = await fetch(`${API_URL}/songs/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: data,
      });

      if (!res.ok) {
        let errText = 'Upload failed';
        try {
          const errJson = await res.json();
          errText = errJson.message || errJson.error || JSON.stringify(errJson);
        } catch {
          errText = await res.text();
        }
        throw new Error(errText);
      }

      Toast.fire({ icon: 'success', title: 'Music uploaded successfully!' });
      
      // Reset state
      setFile(null);
      setCover(null);
      if (coverPreview) URL.revokeObjectURL(coverPreview);
      setCoverPreview(null);
      setFormData({
        title: '',
        artist: '',
        album: '',
        genre: '',
        year: new Date().getFullYear().toString(),
      });
      onClose();
    } catch (error: any) {
      console.error('Error uploading:', error);
      Toast.fire({ icon: 'error', title: `Upload failed: ${error.message}` });
    } finally {
      setIsUploading(false);
    }
  };

  // Cleanup object urls
  useEffect(() => {
    return () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    };
  }, [coverPreview]);

  // Use an empty state for hydration if needed, but portal directly to body
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
          />

          <span className="hidden sm:inline-block sm:h-screen sm:align-middle" aria-hidden="true">
            &#8203;
          </span>

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="inline-block w-full max-w-lg transform overflow-hidden rounded-2xl surface text-left align-middle shadow-2xl transition-all border border-white/10 relative z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 surface-2">
              <h3 className="text-xl font-black italic tracking-tight text-[var(--color-text-base)]">
                Upload Music
              </h3>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-[var(--color-text-subdued)] hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
              {/* Drag & Drop Area */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 ${
                  isDragging
                    ? 'border-purple-500 bg-purple-500/10'
                    : file
                    ? 'border-green-500/50 bg-green-500/5'
                    : 'border-white/10 hover:border-white/30 hover:bg-white/5'
                }`}
              >
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                />
                
                {file ? (
                  <div className="flex flex-col items-center text-center space-y-2">
                    <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white truncate max-w-[200px]">{file.name}</p>
                      <p className="text-xs text-[var(--color-text-subdued)]">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-[var(--color-text-subdued)]">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Click or drag audio file here</p>
                      <p className="text-xs text-[var(--color-text-subdued)] mt-1">MP3, WAV, FLAC (Max 50MB)</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Cover Image Upload */}
              <div className="flex items-center space-x-4">
                <div
                  onClick={() => coverInputRef.current?.click()}
                  className="flex-shrink-0 w-24 h-24 rounded-lg border-2 border-dashed border-white/10 hover:border-white/30 hover:bg-white/5 cursor-pointer flex items-center justify-center overflow-hidden transition-all bg-black/20"
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={coverInputRef}
                    onChange={handleCoverSelect}
                  />
                  {coverPreview ? (
                    <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center text-[var(--color-text-subdued)]">
                      <ImageIcon className="w-6 h-6 mb-1" />
                      <span className="text-[10px] uppercase font-bold tracking-wider">Cover</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-bold text-white">Song Cover (Optional)</p>
                  <p className="text-xs text-[var(--color-text-subdued)] leading-relaxed">
                    Upload an image to represent this song. Square aspect ratio recommended.
                  </p>
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-[var(--color-text-subdued)] uppercase tracking-wider">Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full surface-2 border border-white/5 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="Song title"
                  />
                </div>
                
                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-[var(--color-text-subdued)] uppercase tracking-wider">Artist *</label>
                  <input
                    type="text"
                    required
                    value={formData.artist}
                    onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                    className="w-full surface-2 border border-white/5 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="Artist name"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--color-text-subdued)] uppercase tracking-wider">Album</label>
                  <input
                    type="text"
                    value={formData.album}
                    onChange={(e) => setFormData({ ...formData, album: e.target.value })}
                    className="w-full surface-2 border border-white/5 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="Album name"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[var(--color-text-subdued)] uppercase tracking-wider">Genre</label>
                  <input
                    type="text"
                    value={formData.genre}
                    onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                    className="w-full surface-2 border border-white/5 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="E.g. Pop, Rock"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-white/5">
                <button
                  type="submit"
                  disabled={isUploading || !file}
                  className={`w-full py-3 rounded-full font-bold text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-2 ${
                    isUploading || !file
                      ? 'bg-white/5 text-[var(--color-text-subdued)] cursor-not-allowed'
                      : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:opacity-90 shadow-lg hover:shadow-purple-500/25'
                  }`}
                >
                  {isUploading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Music className="w-4 h-4" />
                      Upload Track
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
