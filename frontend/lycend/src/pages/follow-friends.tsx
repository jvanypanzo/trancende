import { useEffect, useState, useCallback, useMemo } from 'react';
import { useLocation } from 'wouter';
import { graphqlRequest } from '@shared/services/graphql';
import { useAuth } from '@providers/AuthContext';
import { Search, Loader2, UserPlus, UserCheck } from 'lucide-react';
import { cn } from '@lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications } from '@providers/NotificationContext';
import { sidebarEmitter } from '@shared/hooks/sidebar-emitter';

interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  isFriend?: boolean;
  requestStatus?: 'none' | 'outgoing' | 'incoming';
}

export default function FollowFriends() {
  const [, navigate] = useLocation();
  const { accessToken, user: currentUser } = useAuth();
  const { sendNotificationToUser } = useNotifications();

  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    if (!accessToken || !currentUser?.id) return;

    try {
      setLoading(true);

      // Buscar todos os utilizadores
      const usersQuery = `
        query GetUsers {
          users {
            id
            email
            username
            avatar
          }
        }
      `;

      const data = await graphqlRequest<{ users: User[] }>(
        usersQuery,
        {},
        accessToken
      );

      // Buscar quem estou a seguir
      const followingQuery = `
        query Following {
          following {
            id
          }
        }
      `;

      const followingData = await graphqlRequest<{ following: User[] }>(
        followingQuery,
        {},
        accessToken
      );

      const followingIds = new Set((followingData?.following || []).map(u => u.id));

      const baseUsers: User[] = (data?.users || [])
        .filter(u => u.id !== currentUser?.id)
        .map(u => ({
          id: u.id,
          email: u.email,
          username: u.username,
          avatar: u.avatar,
          isFriend: followingIds.has(u.id),
          requestStatus: 'none',
        }));

      setUsers(baseUsers);
    } catch (error) {
      console.error('Erro ao carregar utilizadores:', error);
    } finally {
      setLoading(false);
    }
  }, [accessToken, currentUser?.id]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const toggleFollow = async (userId: string) => {
    const meId = currentUser?.id;
    if (!meId || !accessToken) return;

    const target = users.find(u => u.id === userId);
    if (!target) return;

    try {
      // Se já está a seguir, fazer unfollow
      if (target.isFriend) {
        setUsers(p =>
          p.map(u =>
            u.id === userId ? { ...u, requestStatus: 'outgoing' } : u
          )
        );

        const mutation = `
          mutation UnfollowUser($userId: String!) {
            unfollowUser(userId: $userId)
          }
        `;

        const result = await graphqlRequest<boolean>(
          mutation,
          { userId },
          accessToken
        );

        if (result) {
          setUsers(p =>
            p.map(u =>
              u.id === userId ? { ...u, isFriend: false, requestStatus: 'none' } : u
            )
          );

          // Notificar o sidebar
          sidebarEmitter.emit('friends');

          sendNotificationToUser?.(userId, {
            id: `notif-${Date.now()}`,
            type: 'user_unfollowed',
            title: 'Deixaste de seguir',
            body: `Deixaste de seguir ${target.username}`,
            timestamp: new Date().toISOString(),
            read: false,
          });
        } else {
          setUsers(p =>
            p.map(u =>
              u.id === userId ? { ...u, isFriend: true, requestStatus: 'none' } : u
            )
          );
        }
        return;
      }

      // Fazer follow
      setUsers(p =>
        p.map(u =>
          u.id === userId ? { ...u, requestStatus: 'outgoing' } : u
        )
      );

      const mutation = `
        mutation FollowUser($userId: String!) {
          followUser(userId: $userId)
        }
      `;

      const result = await graphqlRequest<boolean>(
        mutation,
        { userId },
        accessToken
      );

      if (result) {
        setUsers(p =>
          p.map(u =>
            u.id === userId ? { ...u, isFriend: true, requestStatus: 'none' } : u
          )
        );

        // Notificar o sidebar
        sidebarEmitter.emit('friends');

        sendNotificationToUser?.(userId, {
          id: `notif-${Date.now()}`,
          type: 'user_followed',
          title: 'Novo seguidor',
          body: `${currentUser?.username} começou a seguir-te`,
          timestamp: new Date().toISOString(),
          read: false,
        });
      } else {
        setUsers(p =>
          p.map(u =>
            u.id === userId ? { ...u, requestStatus: 'none' } : u
          )
        );
      }
    } catch (error) {
      console.error('Erro ao atualizar seguimento:', error);
      setUsers(p =>
        p.map(u =>
          u.id === userId ? { ...u, requestStatus: 'none' } : u
        )
      );
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter(u =>
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text-base)] flex flex-col">

      {/* HEADER FIXO */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-background)]/90 backdrop-blur">

        <div className="flex flex-col">
          <h1 className="text-xl font-bold">LYCEND</h1>
          <span className="text-xs text-[var(--color-text-subdued)]">
            encontra uma voz que ressoe
          </span>
        </div>

        <div className="relative w-[320px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-subdued)]" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Pesquisar uma voz que ressoe..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] outline-none text-sm"
          />
        </div>

      </header>

      {/* CONTENT SCROLLÁVEL */}
      <main className="flex-1 overflow-y-auto p-6">

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary)]" />
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-[var(--color-text-subdued)] gap-4">
            <p className="text-sm">Não foi possível carregar os utilizadores.</p>
            <button
              onClick={fetchUsers}
              className="px-4 py-2 rounded-full bg-[var(--color-primary)] text-black text-sm font-bold"
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="
              grid gap-5
              grid-cols-2
              md:grid-cols-3
              lg:grid-cols-4
              xl:grid-cols-5
            "
          >
            <AnimatePresence>
              {filteredUsers.map(user => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                  className="bg-transparent rounded-2xl p-4 text-center group"
                >
                  <div
                    onClick={() => navigate(`/profile/${user.username}`)}
                    className="flex flex-col items-center gap-4 cursor-pointer"
                  >
                    <img
                      src={user.avatar || `https://ui-avatars.com/api/?name=${user.username}&background=random`}
                      className="w-24 h-24 rounded-full object-cover border-2 border-transparent group-hover:border-[var(--color-primary)] transition-all"
                      alt={`Avatar de ${user.username}`}
                    />

                    <div>
                      <p className="font-bold text-md">{user.username}</p>
                      <p className="text-sm text-[var(--color-text-subdued)]">
                        @{user.email.split('@')[0]}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFollow(user.id);
                    }}
                    className={cn(
                      "w-full mt-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors",
                      user.isFriend
                        ? "bg-green-500/20 text-green-400 hover:bg-red-500/20 hover:text-red-400"
                        : user.requestStatus === 'outgoing'
                        ? "bg-yellow-500/20 text-yellow-400 cursor-not-allowed"
                        : "bg-[var(--color-primary)] text-black hover:bg-opacity-80"
                    )}
                    disabled={user.requestStatus === 'outgoing'}
                  >
                    {user.isFriend ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        Seguindo
                      </>
                    ) : user.requestStatus === 'outgoing' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Seguindo...
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        Seguir
                      </>
                    )}
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

      </main>
    </div>
  );
}