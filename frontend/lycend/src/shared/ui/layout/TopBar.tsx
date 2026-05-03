import {
  ChevronLeft,
  ChevronRight,
  Bell,
  User,
  Settings,
  LogOut,
  ExternalLink,
  MessageCircle,
  Upload,
} from 'lucide-react';

import { cn, getAvatarUrl } from '../../lib/utils';
import { Link, useLocation } from 'wouter';
import { useState, useRef, useEffect } from 'react';

import { useChat } from '../../../app/providers/context/ChatContext';
import { useAuth } from '@providers/AuthContext';
import { useNotifications } from '@providers/NotificationContext';
import { useTheme } from '@shared/providers/ThemeContext';

import { NotificationPanel } from '../feedback/NotificationPanel';
import { UploadMusicModal } from '../../../features/admin/ui/UploadMusicModal';

const iconSize = 'w-4 h-4';

export function TopBar({
  className,
  backgroundOpacity = 0,
}: {
  className?: string;
  backgroundOpacity?: number;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const { isOpen, openChat, closeChat } = useChat();
  const { user, logout, isAdmin } = useAuth();
  const { theme } = useTheme();

  const {
    isOpen: notifOpen,
    togglePanel: toggleNotif,
    setInitialPos,
    closePanel: closeNotif,
  } = useNotifications();

  const [, navigate] = useLocation();

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  /* FECHAR MENU FORA */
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
    { icon: User, label: 'Profile', href: '/profile' },
    { icon: ExternalLink, label: 'Account', href: '/account' },
    { icon: Settings, label: 'Settings', href: '/settings' },
  ];

  /* =========================
     CHAT CLICK (EXCLUSIVE)
  ========================= */
  const handleChatClick = () => {
    if (notifOpen) closeNotif();

    if (isOpen) {
      closeChat();
    } else {
      openChat();
    }
  };

  /* =========================
     NOTIFICATIONS CLICK
  ========================= */
  const handleNotifClick = () => {
    if (isOpen) closeChat();

    const rect = notifRef.current?.getBoundingClientRect();

    if (rect) {
      setInitialPos({ x: rect.right, y: rect.top });
    }

    toggleNotif();
  };

  return (
    <div
      className={cn(
        'sticky top-0 z-40 flex items-center justify-between px-6 py-4',
        className
      )}
      data-bg-opacity={backgroundOpacity}
    >
      {/* LEFT */}
      <div className="flex items-center gap-2">
        <button className="w-8 h-8 rounded-full flex items-center justify-center bg-black/40">
          <ChevronLeft className={iconSize} />
        </button>

        <button className="w-8 h-8 rounded-full flex items-center justify-center bg-black/40">
          <ChevronRight className={iconSize} />
        </button>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-2">

        {/* UPLOAD (ADMIN ONLY) */}
        {isAdmin && (
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="w-8 h-8 rounded-full flex items-center justify-center transition"
            style={{
              background: isUploadModalOpen ? 'var(--color-surface)' : 'rgba(0,0,0,0.45)',
              color: isUploadModalOpen ? 'var(--color-text-base)' : 'var(--color-text-subdued)',
            }}
          >
            <Upload className={iconSize} />
          </button>
        )}

        {/* CHAT */}
        <button
          onClick={handleChatClick}
          className="w-8 h-8 rounded-full flex items-center justify-center transition"
          style={{
            background: isOpen ? 'var(--color-surface)' : 'rgba(0,0,0,0.45)',
            color: isOpen
              ? 'var(--color-text-base)'
              : 'var(--color-text-subdued)',
          }}
        >
          <MessageCircle className={iconSize} />
        </button>

        {/* NOTIFICATIONS */}
        <div ref={notifRef}>
          <button
            onClick={handleNotifClick}
            className="w-8 h-8 rounded-full flex items-center justify-center transition"
            style={{
              background: notifOpen
                ? 'var(--color-surface)'
                : 'rgba(0,0,0,0.45)',
              color: notifOpen
                ? 'var(--color-text-base)'
                : 'var(--color-text-subdued)',
            }}
          >
            <Bell className={iconSize} />
          </button>

          <NotificationPanel />
        </div>

        {/* USER */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((p) => !p)}
            className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-[var(--color-surface-2)]"
          >
            {getAvatarUrl(user) ? (
              <img
                src={getAvatarUrl(user)}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className={iconSize} />
            )}
          </button>

          {menuOpen && (
            <div
              className={cn(
                'absolute top-10 right-0 w-52 rounded-md shadow-2xl py-1 z-50 border',
                theme === 'dark'
                  ? 'bg-[#282828] border-white/10'
                  : 'bg-white border-black/10'
              )}
            >
              {menuItems.map(({ icon: Icon, label, href }) => (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                >
                  <div
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 text-sm',
                      theme === 'dark'
                        ? 'text-white hover:bg-white/10'
                        : 'text-black hover:bg-black/10'
                    )}
                  >
                    <Icon className="w-4 h-4 opacity-70" />
                    {label}
                  </div>
                </Link>
              ))}

              <button
                onClick={handleLogout}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 text-sm border-t',
                  theme === 'dark'
                    ? 'text-white hover:bg-white/10 border-white/10'
                    : 'text-black hover:bg-black/10 border-black/10'
                )}
              >
                <LogOut className="w-4 h-4 opacity-70" />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>

      {/* UPLOAD MODAL */}
      <UploadMusicModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
      />
    </div>
  );
}