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
  Pin,
  UserPlus,
  Album,
  BarChart2,
} from 'lucide-react';

import { cn } from '@lib/utils';
import { useTheme } from '@shared/providers/ThemeContext';
import { useAuth } from '../../../app/providers/context/AuthContext';
import { graphqlRequest } from '../../services/graphql';
import { sidebarEmitter } from '../../hooks/sidebar-emitter';

type Tab = 'playlists' | 'friends';

export function Sidebar() {
  const { theme } = useTheme();
  const { accessToken, isAdmin } = useAuth();

  const [location, navigate] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('playlists');
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [likedCount, setLikedCount] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  // Função para refetch todos os dados
  const fetchAllSidebarData = async (token: string) => {
    if (!token) return;

    try {
      // Fetch playlists
      const playlistsData = await graphqlRequest<{ playlists: any[] }>(`
        query {
          playlists {
            id
            title
            imageUrl
          }
        }
      `, {}, token);
      if (playlistsData?.playlists) {
        setPlaylists(playlistsData.playlists);
      }

      // Fetch followed users (friends)
      graphqlRequest<{ following: any[] }>(`
        query {
          following {
            id
            username
            avatar
          }
        }
      `, {}, token).then(d => {
        if (d?.following) {
          setFriends(d.following);
        }
      }).catch(() => { });

      // Fetch liked songs count
      graphqlRequest<{ likedSongIds: string[] }>(
        'query { likedSongIds }',
        {},
        token
      ).then(d => setLikedCount(d?.likedSongIds?.length || 0)).catch(() => { });
    } catch (err) {
      console.error('Failed to fetch sidebar data', err);
    }
  };

  // Initial fetch on mount or when accessToken changes
  useEffect(() => {
    if (accessToken) {
      fetchAllSidebarData(accessToken);
    }
  }, [accessToken]);

  // Listen for refresh events
  useEffect(() => {
    const events = ['liked-songs', 'playlists', 'friends'];
    const unsubscribers = events.map(event =>
      sidebarEmitter.subscribe(event, () => {
        if (accessToken) {
          fetchAllSidebarData(accessToken);
        }
      })
    );
    return () => unsubscribers.forEach(unsub => unsub());
  }, [accessToken]);

  // Close menu when clicking outside
  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const textBase = theme === 'dark' ? 'text-white' : 'text-black';
  const textMuted = theme === 'dark' ? 'text-white/60' : 'text-black/60';

  const bgCard = theme === 'dark' ? 'bg-[#121212]' : 'bg-white';
  const hoverBg = theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/10';

  const menuItems = [
    { icon: ListMusic, label: 'Create playlist', href: '/create-playlist' },
    { icon: Folder, label: 'Create folder', href: '/create-folder' },
    { icon: Album, label: 'Add album', href: '/create-album' },
    { icon: UserPlus, label: 'Follow friends', href: '/follow-friends' },
  ];

  return (
    <nav className="h-full flex flex-col gap-2">

      {/* HOME / SEARCH */}
      <div className={cn(bgCard, "rounded-lg p-3 flex flex-col gap-1")}>
        <NavItem href="/" icon={Home} label="Home" currentPath={location} theme={theme} />
        <NavItem href="/search" icon={Search} label="Search" currentPath={location} theme={theme} />
      </div>

      {/* ADMIN — Analytics (only visible to admins) */}
      {isAdmin && (
        <div className={cn(bgCard, "rounded-lg p-3")}>
          <Link
            href="/analytics"
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-bold transition group',
              location === '/analytics'
                ? 'bg-gradient-to-r from-purple-600/40 to-pink-600/20 text-white'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            )}
          >
            <BarChart2
              className={cn(
                'w-5 h-5 transition-colors',
                location === '/analytics' ? 'text-purple-400' : 'text-white/60 group-hover:text-purple-400'
              )}
            />
            <span>Analytics</span>
            <span className="ml-auto text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Admin
            </span>
          </Link>
        </div>
      )}

      {/* LIBRARY */}
      <div className={cn(bgCard, "rounded-lg flex-1 flex flex-col min-h-0")}>

        {/* HEADER */}
        <div className="p-3 flex items-center justify-between">

          <Link href="/library" className={cn("flex items-center gap-3 transition-colors", textMuted, hoverBg, "px-2 py-1 rounded")}>
            <Library className={cn("w-6 h-6", textBase)} />
            <span className={cn("font-bold text-sm", textBase)}>
              Sua Biblioteca
            </span>
          </Link>

          {/* MENU */}
          <div ref={menuRef} className="relative">
            <button
              onClick={() => setMenuOpen(p => !p)}
              className={cn("p-2 rounded-full transition-colors", textMuted, hoverBg)}
              title={menuOpen ? 'Fechar' : 'Adicionar'}
              aria-label={menuOpen ? 'Fechar' : 'Adicionar'}
            >
              <Plus className={cn("w-5 h-5 transition-transform duration-200", textBase, menuOpen && 'rotate-45')} />
            </button>

            {menuOpen && (
              <div className={cn(
                "absolute left-0 top-full mt-1 w-56 rounded-md shadow-xl border z-50",
                theme === 'dark'
                  ? "bg-[#282828] border-white/10"
                  : "bg-white border-black/10"
              )}>
                {menuItems.map(({ icon: Icon, label, href }) => (
                  <button
                    key={label}
                    onClick={() => {
                      setMenuOpen(false);
                      navigate(href);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 text-sm",
                      textBase,
                      hoverBg
                    )}
                  >
                    <Icon className={cn("w-4 h-4", textMuted)} />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* TABS */}
        <div className="px-3 pb-2 flex gap-2">
          <button
            onClick={() => setActiveTab('playlists')}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-bold transition-colors",
              activeTab === 'playlists'
                ? (theme === 'dark' ? "bg-white/10 text-white" : "bg-black/10 text-black")
                : cn(textMuted, hoverBg)
            )}
          >
            Playlists
          </button>
          <button
            onClick={() => setActiveTab('friends')}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-bold transition-colors",
              activeTab === 'friends'
                ? (theme === 'dark' ? "bg-white/10 text-white" : "bg-black/10 text-black")
                : cn(textMuted, hoverBg)
            )}
          >
            Friends
          </button>
        </div>

        {/* LIST */}
        <div className="flex-1 overflow-y-auto px-2">

          {activeTab === 'playlists' && (
            <div className="flex flex-col gap-1">
              <Link
                href="/liked-songs"
                className={cn("flex items-center gap-3 p-2 rounded-md", hoverBg)}
              >
                <div className="w-12 h-12 bg-indigo-600 flex items-center justify-center rounded shrink-0">
                  <Heart className="w-5 h-5 text-white" />
                </div>

                <div className="flex flex-col min-w-0">
                  <span className="text-white text-base font-medium truncate">Liked Songs</span>
                  <div className="flex items-center gap-1 text-sm text-text-subdued">
                    <Pin className="w-3 h-3 text-primary rotate-45" fill="currentColor" />
                    <span>Playlist • {likedCount} song{likedCount !== 1 && 's'}</span>
                  </div>
                </div>
              </Link>

              {playlists.map((playlist) => (
                <Link
                  key={playlist.id}
                  href={`/playlist/${playlist.id}`}
                  className={cn("flex items-center gap-3 p-2 rounded-md", hoverBg)}
                >
                  {playlist.imageUrl ? (
                    <img
                      src={playlist.imageUrl}
                      alt={playlist.title}
                      className="w-12 h-12 object-cover rounded shrink-0"
                    />
                  ) : (
                    <div
                      className={cn(
                        "w-12 h-12 flex items-center justify-center rounded shrink-0",
                        theme === 'dark' ? "bg-white/5" : "bg-black/5"
                      )}
                    >
                      <ListMusic className={cn("w-6 h-6", textMuted)} />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className={cn("text-sm font-bold truncate", textBase)}>
                      {playlist.title}
                    </p>
                    <p className={cn("text-xs", textMuted)}>
                      Playlist
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {activeTab === 'friends' && (
            <div className="flex flex-col gap-1">
              {friends.length === 0 ? (
                <p className={cn("text-xs p-2", textMuted)}>You don't follow anyone yet.</p>
              ) : (
                friends.map((friend) => (
                  <Link
                    key={friend.id}
                    href={`/profile/${friend.id}`}
                    className={cn("flex items-center gap-3 p-2 rounded-md", hoverBg)}
                  >
                    {friend.avatar ? (
                      <img
                        src={friend.avatar}
                        alt={friend.username}
                        className="w-12 h-12 object-cover rounded-full shrink-0"
                      />
                    ) : (
                      <div
                        className={cn(
                          "w-12 h-12 flex items-center justify-center rounded-full shrink-0",
                          theme === 'dark' ? "bg-white/5" : "bg-black/5"
                        )}
                      >
                        <UserPlus className={cn("w-6 h-6", textMuted)} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className={cn("text-sm font-bold truncate", textBase)}>
                        {friend.username || 'Utilizador'}
                      </p>
                      <p className={cn("text-xs", textMuted)}>
                        Friend
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}

        </div>
      </div>
    </nav>
  );
}

/* NAV ITEM */
function NavItem({ href, icon: Icon, label, currentPath, theme }: any) {
  const isActive = currentPath === href;

  const textBase = theme === 'dark' ? 'text-white' : 'text-black';
  const textMuted = theme === 'dark' ? 'text-white/60' : 'text-black/60';
  const hoverBg = theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/10';

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-bold transition",
        isActive
          ? theme === 'dark'
            ? 'text-white bg-white/10'
            : 'text-black bg-black/10'
          : cn(textMuted, hoverBg)
      )}
    >
      <Icon className={cn("w-5 h-5", isActive ? textBase : textMuted)} />
      {label}
    </Link>
  );
}