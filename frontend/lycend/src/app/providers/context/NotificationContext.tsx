import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  imageUrl?: string;
  timestamp: string;
  read: boolean;
  meta?: any;
}

interface NotificationContextType {
  isOpen: boolean;
  notifications: AppNotification[];
  unreadCount: number;
  openPanel: () => void;
  closePanel: () => void;
  togglePanel: () => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  initialPos?: { x: number; y: number } | null;
  setInitialPos: (pos: { x: number; y: number } | null) => void;
  sendLocalNotification?: (n: AppNotification) => void;
  sendNotificationToUser?: (userId: string, n: AppNotification) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialPos, setInitialPos] = useState<{ x: number; y: number } | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const { accessToken } = useAuth();
  const { user } = useAuth();

  // Busca notificações reais do backend
  useEffect(() => {
    async function fetchNotifications() {
      if (!accessToken) return;
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/graphql`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ query: `query { myNotifications { id type title body imageUrl timestamp read } }` }),
        });
        const data = await res.json();
        const backend = data.data?.myNotifications || [];

        // also load localStorage notifications for this user
        const localKey = `lycend_notifications_${user?.id || 'anon'}`;
        let local: AppNotification[] = [];
        try {
          const raw = localStorage.getItem(localKey);
          local = raw ? JSON.parse(raw) : [];
        } catch {}

        setNotifications([...local, ...backend]);
      } catch (e) {
        // Silencioso para fallback
      }
    }
    fetchNotifications();
  }, [accessToken]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const openPanel = useCallback(() => setIsOpen(true), []);
  const closePanel = useCallback(() => setIsOpen(false), []);
  const togglePanel = useCallback(() => setIsOpen(p => !p), []);

  const markRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    // TODO: Chamar mutation no backend
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    // TODO: Chamar mutation no backend
  }, []);

  const handleSetInitialPos = useCallback((pos: { x: number; y: number } | null) => {
    setInitialPos(pos);
  }, []);

  // Create a local notification (frontend-only) and add to list
  const sendLocalNotification = useCallback((n: AppNotification) => {
    setNotifications(prev => [n, ...prev]);
  }, []);

  // write a notification into another user's localStorage bucket
  const sendNotificationToUser = useCallback((userId: string, n: AppNotification) => {
    try {
      const key = `lycend_notifications_${userId}`;
      const raw = localStorage.getItem(key);
      const arr: AppNotification[] = raw ? JSON.parse(raw) : [];
      const next = [n, ...arr];
      localStorage.setItem(key, JSON.stringify(next));

      // if the target user is the currently logged user, also show immediately
      if (user && user.id === userId) {
        setNotifications(prev => [n, ...prev]);
      }
    } catch (err) {
      // ignore
    }
  }, [user]);

  return (
    <NotificationContext.Provider value={{
      isOpen,
      notifications,
      unreadCount,
      openPanel,
      closePanel,
      togglePanel,
      markAllRead,
      markRead,
      initialPos,
      setInitialPos: handleSetInitialPos,
      sendLocalNotification,
      sendNotificationToUser,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within a NotificationProvider');
  return ctx;
}
