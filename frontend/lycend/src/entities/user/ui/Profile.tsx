import { useState, useEffect } from 'react';
import { Music2, UserCheck, Users } from 'lucide-react';

import { useAuth } from '@providers/AuthContext';
import { usePlayer } from '@providers/PlayerContext';
import { Link } from 'wouter';
import { cn } from '@lib/utils';
import * as friends from '@shared/lib/friends';
import { graphqlRequest } from '@shared/services/graphql';

type Tab = 'overview' | 'followers' | 'following' | 'friends';

function formatFollowers(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(0) + 'K';
  return String(n);
}

export default function Profile() {
  const { user, accessToken } = useAuth();

  // local stubs for follow/unfollow to avoid static module resolution errors
  async function followUser(userId: string) {
    console.debug('followUser stub', userId);
    return true;
  }

  async function unfollowUser(userId: string) {
    console.debug('unfollowUser stub', userId);
    return true;
  }
  const [tab, setTab] = useState<Tab>('overview');
  const { playSong } = usePlayer();
  // TODO: Integrar com backend
  const [userPlaylists, setUserPlaylists] = useState([]); // Playlists do usuário
  const [allPlaylists, setAllPlaylists] = useState([]); // Todas playlists públicas
  const [followers, setFollowers] = useState([]); // Seguidores
  const [following, setFollowing] = useState([]); // Seguidos
  const [followingIds, setFollowingIds] = useState<string[]>([]); // IDs dos seguidos
  const [loadingFollow, setLoadingFollow] = useState<string | null>(null);
  const [loading, setLoading] = useState(false); // Feedback de carregamento
  const [friendUsers, setFriendUsers] = useState<any[]>([]);
  const [friendsLoading, setFriendsLoading] = useState(false);

  // guarda de autenticacao
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-full" style={{ color: 'var(--color-text-base)' }}>
        <p>voce precisa estar logado para ver o perfil.</p>
      </div>
    );
  }

  const u: any = user as any;
  const displayName =
    u.name ?? u.display_name ?? u.displayName ?? u.username ?? u.email ?? 'usuario';

  const avatarCandidates = [
    u.avatarUrl,
    u.avatar,
    u.profileImage,
    u.imageUrl,
    u.picture,
    u.photo,
  ];

  const avatar = avatarCandidates.find((s: any) => typeof s === 'string' && s.length > 0 && (s.startsWith('http') || s.startsWith('data:')));

  // TODO: Buscar dados reais do backend
  const publicPlaylistsCount = userPlaylists.length;
  const followersCount = followers.length;
  const followingCount = following.length;
  const friendsCount = user ? friends.getFriendsFor(user.id).length : 0;

  // configuracao das abas de navegacao
  const tabs: { key: Tab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'followers', label: `Followers` },
    { key: 'following', label: `Following` },
    { key: 'friends', label: `Friends` },
  ];

  useEffect(() => {
    async function loadFriends() {
      if (!user) return;
      const ids = friends.getFriendsFor(user.id || '');
      if (!ids || ids.length === 0) {
        setFriendUsers([]);
        return;
      }

      setFriendsLoading(true);
      try {
        // reuse the existing users query and filter client-side
        const query = `
          query GetUsers {
            users {
              id
              email
              username
              avatar
            }
          }
        `;

  const data = await graphqlRequest<{ users: any[] }>(query, {}, accessToken ?? undefined);
        const mapped = (data?.users || []).filter(u => ids.includes(u.id));
        setFriendUsers(mapped);
      } catch (err) {
        console.error('Failed to load friend profiles', err);
        // fallback to IDs only
        setFriendUsers(ids.map((id: string) => ({ id })));
      } finally {
        setFriendsLoading(false);
      }
    }

    loadFriends();
  }, [user?.id, accessToken]);

  return (
    <div className="h-full overflow-y-auto">
      <div className="relative h-64 bg-gradient-to-b from-indigo-700 via-indigo-900 to-spotify-base flex items-end px-8 pb-6">
        <div className="absolute inset-0 bg-gradient-to-t from-spotify-base/60 to-transparent z-0" />
        <div className="relative z-10 flex items-end gap-6">
          <div className="w-40 h-40 rounded-full shadow-2xl border-4 border-spotify-base overflow-hidden bg-spotify-elevated-base">
            {avatar ? (
              <img src={avatar} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-indigo-600">
                <Users className="w-20 h-20" style={{ color: 'var(--color-text-subdued)' }} />
              </div>
            )}
          </div>
          <div className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--color-text-subdued)' }}>Profile</p>
            <h1 className="text-5xl font-black tracking-tight leading-none mb-3" style={{ color: 'var(--color-text-base)' }}>
              {displayName}
            </h1>
            <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--color-text-subdued)' }}>
              <span>
                <span className="font-bold" style={{ color: 'var(--color-text-base)' }}>{publicPlaylistsCount}</span> Public Playlists
              </span>
              <span style={{ color: 'var(--color-text-subdued)' }}>•</span>
              <button onClick={() => setTab('followers')} className="hover:underline">
                <span className="font-bold" style={{ color: 'var(--color-text-base)' }}>{followersCount}</span> Followers
              </button>
              <span style={{ color: 'var(--color-text-subdued)' }}>•</span>
              <button onClick={() => setTab('following')} className="hover:underline">
                <span className="font-bold" style={{ color: 'var(--color-text-base)' }}>{followingCount}</span> Following
              </button>
              <span style={{ color: 'var(--color-text-subdued)' }}>•</span>
              <button onClick={() => setTab('friends')} className="hover:underline">
                <span className="font-bold" style={{ color: 'var(--color-text-base)' }}>{friendsCount}</span> Friends
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="px-8 mt-4 flex items-center gap-1 border-b" style={{ borderColor: 'var(--color-border)' }}>
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            aria-label={`Go to ${t.label} tab`}
            tabIndex={0}
            className={cn(
              'px-4 py-3 text-sm font-bold transition-colors border-b-2 -mb-[1px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
              tab === t.key
                ? 'border-primary'
                : 'border-transparent hover:text-[var(--color-text-base)]'
            )}
            style={{ color: tab === t.key ? 'var(--color-text-base)' : 'var(--color-text-subdued)' }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-8 py-6">
        {tab === 'overview' && (
          <div className="flex flex-col gap-10">
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold" style={{ color: 'var(--color-text-base)' }}>Public Playlists</h2>
                <span className="text-sm font-semibold hover:underline cursor-pointer" style={{ color: 'var(--color-text-subdued)' }}>Show all</span>
              </div>
              {loading ? (
                <div className="text-center py-8" style={{ color: 'var(--color-text-subdued)' }}>Loading playlists...</div>
              ) : allPlaylists.length === 0 ? (
                <div className="text-center py-8" style={{ color: 'var(--color-text-subdued)' }}>No public playlists found.</div>
              ) : (
                <div className="grid grid-cols-3 gap-4 xl:grid-cols-4">
                  {allPlaylists.map((playlist: any) => (
                    <Link key={playlist.id} href={`/playlist/${playlist.id}`}>
                      <div className="bg-spotify-elevated-base hover:bg-spotify-elevated-highlight rounded-md p-4 transition-colors cursor-pointer group">
                        <div className="relative mb-4">
                          <img src={playlist.imageUrl} alt={playlist.title} className="w-full aspect-square object-cover rounded shadow-lg" />
                          <button
                            onClick={e => { e.preventDefault(); playSong(playlist.songs?.[0], playlist.songs); }}
                            className="absolute bottom-2 right-2 w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200"
                            aria-label={`Play ${playlist.title}`}
                          >
                            <Music2 className="w-4 h-4 text-black" fill="black" />
                          </button>
                        </div>
                        <p className="font-semibold text-sm truncate" style={{ color: 'var(--color-text-base)' }}>{playlist.title}</p>
                        <p className="text-xs mt-1 truncate" style={{ color: 'var(--color-text-subdued)' }}>By {playlist.owner}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
        {tab === 'followers' && (
          <div>
            <h2 className="text-xl font-bold mb-6" style={{ color: 'var(--color-text-base)' }}>{followersCount} Followers</h2>
            {loading ? (
              <div className="text-center py-8" style={{ color: 'var(--color-text-subdued)' }}>Loading followers...</div>
            ) : followers.length === 0 ? (
              <div className="text-center py-8" style={{ color: 'var(--color-text-subdued)' }}>No followers yet.</div>
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {followers.map((f: any) => (
                  <div key={f.id} className="flex items-center gap-4 bg-spotify-elevated-base hover:bg-spotify-elevated-highlight rounded-md p-4 transition-colors cursor-pointer">
                    <img src={f.avatar || f.avatarUrl || '/default-avatar.png'} alt={f.name} className="w-14 h-14 rounded-full object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate" style={{ color: 'var(--color-text-base)' }}>{f.name}</p>
                      <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: 'var(--color-text-subdued)' }}><Users className="w-3 h-3" style={{ color: 'currentColor' }} /> Profile</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {tab === 'following' && (
          <div className="flex flex-col gap-10">
            <section>
              <h2 className="text-xl font-bold mb-6" style={{ color: 'var(--color-text-base)' }}>Profiles</h2>
              {loading ? (
                <div className="text-center py-8" style={{ color: 'var(--color-text-subdued)' }}>Loading following...</div>
              ) : following.length === 0 ? (
                <div className="text-center py-8" style={{ color: 'var(--color-text-subdued)' }}>Not following anyone yet.</div>
              ) : (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {following.map((u: any) => {
                    const isFollowing = followingIds.includes(u.id);
                    return (
                      <div key={u.id} className="flex items-center gap-4 bg-spotify-elevated-base hover:bg-spotify-elevated-highlight rounded-md p-4 transition-colors cursor-pointer group">
                        <img src={u.avatar || u.avatarUrl || '/default-avatar.png'} alt={u.name} className="w-14 h-14 rounded-full object-cover shrink-0" />
                        <div className="min-w-0">
                          <p className="font-semibold text-sm truncate" style={{ color: 'var(--color-text-base)' }}>{u.name}</p>
                          <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: 'var(--color-text-subdued)' }}><Users className="w-3 h-3" style={{ color: 'currentColor' }} /> Profile</p>
                        </div>
                        <button
                          className={cn(
                            "ml-auto shrink-0 flex items-center gap-1 px-3 py-1 border rounded-full text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          )}
                          style={isFollowing ? { borderColor: 'var(--color-primary)', color: 'var(--color-primary)' } : { borderColor: 'var(--color-border)', color: 'var(--color-text-base)' }}
                          title={isFollowing ? 'Deixar de seguir' : 'Seguir'}
                          aria-label={isFollowing ? 'Deixar de seguir' : 'Seguir'}
                          tabIndex={0}
                          disabled={loadingFollow === u.id}
                        >
                          <UserCheck className="w-3 h-3" /> {loadingFollow === u.id ? '...' : isFollowing ? 'Following' : 'Follow'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}