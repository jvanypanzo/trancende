import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import {
  Home,
  Search,
  Library,
  Plus,
  Heart,
  ListMusic,
  Folder,
  UserPlus,
  Album,
} from 'lucide-react';

import { cn } from '@lib/utils';
import { usePlayer } from '@providers/PlayerContext';

type Tab = 'playlists' | 'artists';

interface SidebarData {
  id: string;
  title?: string;
  name?: string;
  imageUrl: string;
  owner?: string;
  followers?: number;
}

export function Sidebar() {
  const [location, navigate] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('playlists');

  const [dbPlaylists, setDbPlaylists] = useState<SidebarData[]>([]);
  const [dbArtists, setDbArtists] = useState<SidebarData[]>([]);

  const menuRef = useRef<HTMLDivElement>(null);
  const { addRecentPlaylist } = usePlayer();

  useEffect(() => {
    setDbPlaylists([]);
    // load followed artists from localStorage
    const raw = localStorage.getItem('lycend_following_artists');
    const arr = raw ? JSON.parse(raw) : [];
    setDbArtists(arr.map((a: any, idx: number) => ({ id: a.name || String(idx), name: a.name, imageUrl: a.imageUrl || '', followers: 0 })));
  }, []);

  useEffect(() => {
    function onFollowingChange() {
      const raw = localStorage.getItem('lycend_following_artists');
      const arr = raw ? JSON.parse(raw) : [];
      setDbArtists(arr.map((a: any, idx: number) => ({ id: a.name || String(idx), name: a.name, imageUrl: a.imageUrl || '', followers: 0 })));
    }

    window.addEventListener('lycend:following_artists_changed', onFollowingChange);
    return () => window.removeEventListener('lycend:following_artists_changed', onFollowingChange);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }

    if (menuOpen) document.addEventListener('mousedown', handleClickOutside);

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const menuItems = [
    { icon: ListMusic, label: 'Create playlist', href: '/create-playlist' },
    { icon: Folder, label: 'Create folder', href: '/create-folder' },
    { icon: Album, label: 'Add album', href: '/create-album' },
    { icon: UserPlus, label: 'Follow friends', href: '/follow-friends' },
  ];

  return (
    <nav className="h-full flex flex-col gap-2">

      {/* HOME / SEARCH */}
      <div className="rounded-lg p-3 flex flex-col gap-1 bg-[var(--color-surface)]">

        <NavItem href="/" icon={Home} label="Home" currentPath={location} />
        <NavItem href="/search" icon={Search} label="Search" currentPath={location} />

      </div>

      {/* LIBRARY */}
      <div className="bg-[var(--color-surface)] rounded-lg flex-1 flex flex-col min-h-0">

        {/* HEADER */}
        <div className="p-3 flex items-center justify-between">

          <div className="flex items-center gap-3 text-[var(--color-text-base)]">
            <Library className="w-5 h-5 text-current" />
            <span className="text-sm font-bold">Library</span>
          </div>

          <div className="relative" ref={menuRef}>

            <button
              onClick={() => setMenuOpen(p => !p)}
              className="p-2 rounded-full hover:bg-[rgba(0,0,0,0.05)] text-[var(--color-text-subdued)] hover:text-[var(--color-text-base)]"
            >
              <Plus className="w-5 h-5 text-current" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-10 w-56 rounded-md shadow-xl border z-50 bg-[var(--color-surface)] border-[var(--color-border)]">

                {menuItems.map(({ icon: Icon, label, href }) => (
                  <button
                    key={label}
                    onClick={() => {
                      setMenuOpen(false);
                      navigate(href);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[var(--color-text-base)] hover:bg-[var(--color-surface-2)]"
                  >
                    <Icon className="w-4 h-4 text-[var(--color-text-subdued)]" />
                    <span className="truncate">{label}</span>
                  </button>
                ))}

              </div>
            )}

          </div>
        </div>

        {/* TABS */}
        <div className="px-3 flex gap-2">

          {(['playlists', 'artists'] as Tab[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-3 py-1 text-xs font-bold rounded-full transition',
                activeTab === tab
                  ? 'bg-[var(--color-surface-2)] text-[var(--color-text-base)]'
                  : 'text-[var(--color-text-subdued)] hover:text-[var(--color-text-base)]'
              )}
            >
              {tab === 'playlists' ? 'Playlists' : 'Artists'}
            </button>
          ))}

        </div>

        {/* LIST */}
        <div className="flex-1 overflow-y-auto px-2">

          {/* PLAYLISTS */}
          {activeTab === 'playlists' && (
            <div className="flex flex-col gap-1 py-2">

              <Link
                href="/library"
                className="flex items-center gap-3 p-2 rounded-md hover:bg-[var(--color-surface-2)]"
              >
                <div className="w-12 h-12 bg-indigo-600 flex items-center justify-center rounded">
                  <Heart className="w-5 h-5 text-white" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--color-text-base)] truncate">
                    Liked Songs
                  </p>
                  <p className="text-xs text-[var(--color-text-subdued)]">
                    Playlist
                  </p>
                </div>
              </Link>

              {dbPlaylists.map(p => (
                <Link
                  key={p.id}
                  href={`/playlist/${p.id}`}
                  onClick={() => addRecentPlaylist(p.id)}
                  className="flex items-center gap-3 p-2 rounded-md hover:bg-[var(--color-surface-2)]"
                >
                  <img
                    src={p.imageUrl}
                    className="w-12 h-12 rounded object-cover"
                  />

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--color-text-base)] truncate">
                      {p.title}
                    </p>
                    <p className="text-xs text-[var(--color-text-subdued)] truncate">
                      {p.owner}
                    </p>
                  </div>
                </Link>
              ))}

            </div>
          )}

          {/* ARTISTS */}
          {activeTab === 'artists' && (
            <div className="flex flex-col gap-1 py-2">

              {dbArtists.map(a => (
                <div
                  key={a.id}
                  className="flex items-center gap-3 p-2 rounded-md hover:bg-[var(--color-surface-2)]"
                >
                  <img
                    src={a.imageUrl}
                    className="w-12 h-12 rounded-full object-cover"
                  />

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--color-text-base)] truncate">
                      {a.name}
                    </p>
                    <p className="text-xs text-[var(--color-text-subdued)]">
                      {a.followers || 0} followers
                    </p>
                  </div>
                </div>
              ))}

            </div>
          )}

        </div>
      </div>
    </nav>
  );
}


function NavItem({
  href,
  icon: Icon,
  label,
  currentPath,
}: {
  href: string;
  icon: any;
  label: string;
  currentPath: string;
}) {
  const isActive = currentPath === href;

  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-bold transition',
        isActive
          ? 'bg-[var(--color-surface-2)] text-[var(--color-text-base)]'
          : 'text-[var(--color-text-subdued)] hover:text-[var(--color-text-base)] hover:bg-[rgba(255,255,255,0.04)]'
      )}
    >
      <Icon className="w-4 h-4 text-current" />
      <span className="truncate">{label}</span>
    </Link>
  );
}