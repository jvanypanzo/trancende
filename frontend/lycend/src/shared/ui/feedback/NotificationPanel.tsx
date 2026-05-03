import { useEffect, useRef, useState, useMemo } from 'react';
import {
  Bell,
  Music,
  Users,
  ListMusic,
  UserPlus,
  Check,
  Loader2,
} from 'lucide-react';

import { cn } from '@lib/utils';
import { useNotifications } from '@providers/NotificationContext';
import * as friends from '@shared/lib/friends';
import { useAuth } from '@providers/AuthContext';

function notificationIcon(type: string) {
  switch (type) {
    case 'new_release':
      return <Music className="w-3.5 h-3.5 text-[var(--color-primary)]" />;
    case 'friend_activity':
      return <Users className="w-3.5 h-3.5 text-blue-400" />;
    case 'playlist_update':
      return <ListMusic className="w-3.5 h-3.5 text-yellow-400" />;
    case 'follow':
      return <UserPlus className="w-3.5 h-3.5 text-pink-400" />;
    default:
      return <Bell className="w-3.5 h-3.5 text-[var(--color-text-subdued)]" />;
  }
}

function NotificationItem({
  notification,
  onRead,
}: {
  notification: any;
  onRead: (id: string) => void;
}) {
  return (
    <button
      onClick={() => onRead(notification.id)}
      className={cn(
        'w-full flex items-start gap-3 px-4 py-3 text-left transition-colors border-l-2 border-transparent',
        'hover:bg-[var(--color-spotify-highlight)]',
        !notification.read && 'bg-white/5 border-l-[var(--color-primary)]'
      )}
    >
      <div className="relative shrink-0">
        {notification.imageUrl ? (
          <img
            src={notification.imageUrl}
            className={cn(
              'w-11 h-11 object-cover shadow-lg',
              notification.type === 'follow' ||
                notification.type === 'friend_activity'
                ? 'rounded-full'
                : 'rounded-md'
            )}
          />
        ) : (
          <div className="w-11 h-11 rounded-md flex items-center justify-center bg-[var(--color-spotify-elevated-base)]">
            <Bell className="w-5 h-5 text-[var(--color-text-subdued)]" />
          </div>
        )}

        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[var(--color-spotify-base)] flex items-center justify-center ring-2 ring-[var(--color-background)]">
          {notificationIcon(notification.type)}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <p
          className={cn(
            'text-sm leading-snug truncate',
            notification.read
              ? 'text-[var(--color-text-subdued)]'
              : 'text-[var(--color-text-base)] font-medium'
          )}
        >
          {notification.title}
        </p>

        <p className="text-xs text-[var(--color-text-subdued)] mt-0.5 line-clamp-2">
          {notification.body}
        </p>

        <p className="text-[10px] text-[var(--color-text-subdued)] mt-1 uppercase font-semibold tracking-wider">
          {notification.timestamp}
        </p>
      </div>

      {!notification.read && (
        <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] shrink-0 mt-1.5 animate-pulse" />
      )}
    </button>
  );
}

export function NotificationPanel() {
  const {
    isOpen,
    notifications,
    unreadCount,
    closePanel,
    markRead,
    markAllRead,
    initialPos,
  } = useNotifications();

  const { user } = useAuth();

  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [visibleCount, setVisibleCount] = useState(8);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const visibleNotifications = useMemo(
    () => notifications.slice(0, visibleCount),
    [notifications, visibleCount]
  );

  const handleScroll = () => {
    if (!scrollRef.current || isLoadingMore) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;

    if (
      scrollTop + clientHeight >= scrollHeight - 10 &&
      visibleCount < notifications.length
    ) {
      setIsLoadingMore(true);

      setTimeout(() => {
        setVisibleCount((p) => p + 4);
        setIsLoadingMore(false);
      }, 400);
    }
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        closePanel();
      }
    }

    if (isOpen) document.addEventListener('mousedown', handleClickOutside);

    return () =>
      document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, closePanel]);

  if (!isOpen) return null;

  return (
    <div
      ref={panelRef}
      style={{
        position: 'fixed',
        left: initialPos
          ? Math.min(initialPos.x - 340, window.innerWidth - 400)
          : 'auto',
        right: initialPos ? 'auto' : '24px',
        top: initialPos ? initialPos.y + 12 : '70px',
      }}
      className="z-50 w-[380px] rounded-xl overflow-hidden flex flex-col border border-[var(--color-border)] shadow-2xl"
      data-theme="panel"
    >
      {/* HEADER */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--color-border)] bg-[var(--color-spotify-elevated-base)]">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-[var(--color-text-base)]">
            Notificações
          </h3>

          {unreadCount > 0 && (
            <span className="bg-[var(--color-primary)] text-black text-[10px] px-1.5 py-0.5 rounded-full font-bold">
              {unreadCount}
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1 text-[11px] text-[var(--color-primary)] hover:underline uppercase font-bold"
          >
            <Check className="w-3.5 h-3.5" />
            Lidas
          </button>
        )}
      </div>

      {/* BODY */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto bg-[var(--color-spotify-base)]"
        style={{ maxHeight: '420px' }}
      >
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-[var(--color-text-subdued)]">
            <Bell className="w-12 h-12 opacity-20" />
            <p className="text-sm">Tudo limpo por aqui</p>
          </div>
        ) : (
          <>
            {visibleNotifications.map((n) => (
              <div key={n.id} className="px-4 py-2">
                <NotificationItem notification={n} onRead={markRead} />

                {/* Friend request actions */}
                {n.type === 'friend_request' && (
                  <div className="flex items-center gap-2 mt-2 px-1">
                    <button
                      onClick={() => {
                        // accept
                        try {
                          const fromId = n.meta?.from;
                          const toId = user?.id;
                          if (fromId && toId) {
                            friends.acceptFriendRequest(toId, fromId);
                            // mark read
                            markRead(n.id);
                            // send acceptance notification back
                            const { sendNotificationToUser } = useNotifications();
                            sendNotificationToUser && sendNotificationToUser(fromId, {
                              id: `notif-${Date.now()}`,
                              type: 'friend_request_accepted',
                              title: 'Pedido aceite',
                              body: `${user?.username || 'Alguém'} aceitou o teu pedido de amizade`,
                              timestamp: new Date().toISOString(),
                              read: false,
                            });
                          }
                        } catch (err) {
                          // ignore
                        }
                      }}
                      className="px-3 py-1 bg-[var(--color-primary)] text-black rounded-md text-xs font-bold"
                    >
                      Aceitar
                    </button>

                    <button
                      onClick={() => {
                        try {
                          const fromId = n.meta?.from;
                          const toId = user?.id;
                          if (fromId && toId) {
                            friends.rejectFriendRequest(toId, fromId);
                            markRead(n.id);
                          }
                        } catch (err) {}
                      }}
                      className="px-3 py-1 bg-[var(--color-surface-2)] text-[var(--color-text-subdued)] rounded-md text-xs font-bold border border-[var(--color-border)]"
                    >
                      Recusar
                    </button>
                  </div>
                )}
              </div>
            ))}

            {isLoadingMore && (
              <div className="flex justify-center py-4">
                <Loader2 className="w-5 h-5 text-[var(--color-primary)] animate-spin" />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}