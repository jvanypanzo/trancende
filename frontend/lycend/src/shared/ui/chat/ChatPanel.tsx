import {
  X,
  ArrowLeft,
  Search,
  Send,
  MessageCircle,
  User,
} from 'lucide-react';

import { cn, getAvatarUrl } from '@lib/utils';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useChat } from '@providers/ChatContext';
import { useAuth } from '@providers/AuthContext';
import { useTheme } from '@shared/providers/ThemeContext';

/* =========================
   FORMAT DATE
========================= */

function formatTime(date: string | number) {
  const d = typeof date === 'string' ? Date.parse(date) : date;
  return new Date(isNaN(d) ? Date.now() : d).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/* =========================
   ONLINE DOT
========================= */

function OnlineDot({ isOnline, theme }: { isOnline: boolean; theme: string }) {
  return (
    <span
      className={cn(
        'absolute bottom-0 right-0 w-3 h-3 rounded-full border-2',
        theme === 'dark' ? 'border-[#121212]' : 'border-white',
        isOnline ? 'bg-green-500' : 'bg-red-500'
      )}
    />
  );
}

/* =========================
   USER LIST
========================= */

function UserListView() {
  const { users, openConversation, closeChat, conversations } = useChat();
  const [search, setSearch] = useState('');
  const { theme } = useTheme();

  const textBase = theme === 'dark' ? 'text-white' : 'text-black';
  const textMuted = theme === 'dark' ? 'text-white/60' : 'text-black/60';
  const hoverBg = theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/10';
  const inputBg = theme === 'dark' ? 'bg-white/5' : 'bg-black/5';
  const borderCol = theme === 'dark' ? 'border-white/10' : 'border-black/10';

  const filtered = useMemo(() => {
    return users.filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [users, search]);

  function getPreview(userId: string) {
    const conv = conversations[userId];
    if (!conv?.messages?.length) return 'Diz olá...';

    const last = conv.messages.at(-1);
    return last?.text || 'Diz olá...';
  }

  return (
    <div className="flex flex-col h-full w-full">

      {/* HEADER */}
      <div className={cn("flex justify-between items-center px-4 py-3 border-b", borderCol)}>
        <div className="flex items-center gap-2">
          <MessageCircle className={cn("w-5 h-5", textBase)} />
          <span className={cn("font-bold text-sm", textBase)}>Chats</span>
        </div>
        <button
          onClick={closeChat}
          className={cn("p-1.5 rounded-full transition-colors", hoverBg)}
        >
          <X className={cn("w-5 h-5", textMuted)} />
        </button>
      </div>

      {/* SEARCH */}
      <div className="p-3">
        <div className={cn("flex items-center gap-2 rounded-md px-3 py-2", inputBg)}>
          <Search className={cn("w-4 h-4", textMuted)} />
          <input
            className={cn("bg-transparent w-full outline-none text-sm placeholder:opacity-50", textBase)}
            placeholder="Search friends..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* USERS */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 flex flex-col gap-1">
        {filtered.map((user) => (
          <button
            key={user.id}
            onClick={() => openConversation(user.id)}
            className={cn("w-full flex items-center gap-3 p-2 rounded-md transition-colors", hoverBg)}
          >
            <div className="relative shrink-0">
              {user.avatarUrl ? (
                <img
                  src={getAvatarUrl(user)}
                  className="w-12 h-12 object-cover rounded-full"
                />
              ) : (
                <div className={cn("w-12 h-12 flex items-center justify-center rounded-full", inputBg)}>
                  <User className={cn("w-6 h-6", textMuted)} />
                </div>
              )}
              <OnlineDot isOnline={user.isOnline} theme={theme} />
            </div>

            <div className="flex flex-col min-w-0 text-left">
              <span className={cn("text-sm font-bold truncate", textBase)}>{user.name}</span>
              <span className={cn("text-xs truncate", textMuted)}>
                {getPreview(user.id)}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* =========================
   CONVERSATION
========================= */

function ConversationView({ userId }: { userId: string }) {
  const { users, conversations, sendMessage, backToList, setTyping } =
    useChat();

  const { user: authUser } = useAuth();
  const { theme } = useTheme();

  const user = users.find((u) => u.id === userId);
  const messages = conversations[userId]?.messages || [];

  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const textBase = theme === 'dark' ? 'text-white' : 'text-black';
  const textMuted = theme === 'dark' ? 'text-white/60' : 'text-black/60';
  const hoverBg = theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/10';
  const inputBg = theme === 'dark' ? 'bg-white/5' : 'bg-black/5';
  const borderCol = theme === 'dark' ? 'border-white/10' : 'border-black/10';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!user) return null;

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;

    sendMessage(userId, text);
    setInput('');
    setTyping(userId, false);
  };

  return (
    <div className="flex flex-col h-full w-full">

      {/* HEADER */}
      <div className={cn("flex items-center gap-3 p-3 border-b", borderCol)}>
        <button
          onClick={backToList}
          className={cn("p-1.5 rounded-full transition-colors", hoverBg)}
        >
          <ArrowLeft className={cn("w-5 h-5", textMuted)} />
        </button>

        {user.avatarUrl ? (
          <img
            src={getAvatarUrl(user)}
            className="w-9 h-9 object-cover rounded-full"
          />
        ) : (
          <div className={cn("w-9 h-9 flex items-center justify-center rounded-full", inputBg)}>
            <User className={cn("w-5 h-5", textMuted)} />
          </div>
        )}

        <div className="flex flex-col min-w-0">
          <span className={cn("text-sm font-bold truncate", textBase)}>{user.name}</span>
          <span className={cn("text-[10px] uppercase tracking-wider font-bold", user.isOnline ? "text-green-500" : textMuted)}>
            {user.isOnline ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>

      {/* MESSAGES */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {messages.map((m) => {
          const senderId = (m as any).senderId || (m as any).sender || 'me';
          const isMine = senderId === (authUser?.id || 'me');

          return (
            <div
              key={m.id}
              className={cn(
                'max-w-[80%] px-3 py-2 rounded-xl text-sm break-words whitespace-pre-wrap',
                isMine
                  ? 'ml-auto bg-indigo-600 text-white rounded-br-sm shadow-md'
                  : cn(
                    'mr-auto rounded-bl-sm',
                    theme === 'dark' ? 'bg-[#282828] text-white shadow-md' : 'bg-gray-100 text-black shadow-sm'
                  )
              )}
              style={{
                wordBreak: 'break-word',
                overflowWrap: 'anywhere',
              }}
            >
              <p>{m.text}</p>
              <span className={cn(
                "text-[10px] block mt-1",
                isMine ? "text-indigo-200 text-right" : "opacity-60 text-right"
              )}>
                {formatTime((m as any).timestamp || Date.now())}
              </span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* INPUT */}
      <div className={cn("p-3 border-t flex gap-2 items-center", borderCol)}>
        <input
          className={cn("flex-1 rounded-full px-4 py-2 outline-none text-sm placeholder:opacity-50 transition-colors focus:ring-2 focus:ring-indigo-500/50", inputBg, textBase)}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setTyping(userId, true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
          placeholder="Diz qualquer coisa..."
        />

        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className={cn(
            "p-2 rounded-full transition-colors flex items-center justify-center",
            input.trim()
              ? "bg-indigo-600 hover:bg-indigo-500 text-white"
              : cn(inputBg, textMuted, "cursor-not-allowed")
          )}
        >
          <Send className="w-4 h-4" style={{ transform: 'translateX(1px) translateY(-1px)' }} />
        </button>
      </div>
    </div>
  );
}

/* =========================
   MAIN EXPORT
========================= */

export default function ChatPanel() {
  const { isOpen, activeUserId } = useChat();
  const { theme } = useTheme();

  if (!isOpen) return null;

  const bgCard = theme === 'dark' ? 'bg-[#121212]' : 'bg-white';
  const borderCol = theme === 'dark' ? 'border-white/10' : 'border-black/10';

  return (
    <div className={cn(
      "fixed top-24 right-6 w-[350px] h-[550px] rounded-lg overflow-hidden shadow-2xl border flex flex-col z-50",
      bgCard,
      borderCol
    )}>
      {activeUserId ? (
        <ConversationView userId={activeUserId} />
      ) : (
        <UserListView />
      )}
    </div>
  );
}