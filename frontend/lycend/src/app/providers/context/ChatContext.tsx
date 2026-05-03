import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { useAuth } from './AuthContext';
import { io, Socket } from 'socket.io-client';

export interface ChatUser {
  id: string;
  name: string;
  avatarUrl: string;
  isOnline: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  roomId?: string;
  participants: string[];
  messages: ChatMessage[];
  lastMessage?: ChatMessage;
}

interface ChatContextType {
  isOpen: boolean;
  activeUserId: string | null;

  users: ChatUser[];
  conversations: Record<string, Conversation>;

  unreadCount: number;

  openChat: () => void;
  closeChat: () => void;

  openConversation: (userId: string) => void;
  backToList: () => void;

  sendMessage: (userId: string, text: string) => void;

  typingStatus: Record<string, boolean>;
  setTyping: (userId: string, typing: boolean) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);

  const [users, setUsers] = useState<ChatUser[]>([]);
  const [conversations, setConversations] = useState<Record<string, Conversation>>({});
  const [typingStatus, setTypingStatus] = useState<Record<string, boolean>>({});
  const [socket, setSocket] = useState<Socket | null>(null);
  const activeLoadRef = useRef(0);

  const conversationsRef = useRef(conversations);
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  const { accessToken, user: authUser } = useAuth();

  const unreadCount = Object.values(conversations).reduce((acc, conv) => {
    return acc + (conv.messages?.length || 0);
  }, 0);

  const graphqlRequest = useCallback(
    async (query: string, variables?: Record<string, any>) => {
      if (!accessToken) return null;
      const res = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/graphql`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ query, variables }),
        }
      );
      const json = await res.json();
      return json.data;
    },
    [accessToken]
  );

  // Initialize Socket.IO connection
  useEffect(() => {
    if (!accessToken || !authUser?.id) return;

    const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:3000', {
      withCredentials: true,
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [accessToken, authUser?.id]);

  // Load available users
  useEffect(() => {
    async function fetchUsers() {
      if (!accessToken) return;
      const data = await graphqlRequest(`query { users { id username avatar } }`);
      const mapped: ChatUser[] = (data?.users || [])
        .filter((u: any) => u.id !== authUser?.id)
        .map((u: any) => ({
          id: u.id,
          name: u.username,
          avatarUrl: u.avatar || '',
          isOnline: false,
        }));
      setUsers(mapped);
    }
    fetchUsers();
  }, [accessToken, authUser?.id, graphqlRequest]);

  // Handle incoming messages via Socket.IO
  useEffect(() => {
    if (!socket || !authUser?.id) return;

    const handleReceive = (data: { roomId: string; userId: string; message: string; timestamp: string }) => {
      // Ignore our own messages received from socket (we do optimistic updates)
      if (data.userId === authUser.id) return;

      setConversations((prev) => {
        let peerId = data.userId;
        
        // Try to map from existing rooms if possible
        for (const [key, conv] of Object.entries(prev)) {
          if (conv.roomId === data.roomId) {
            peerId = key;
            break;
          }
        }

        const msg: ChatMessage = {
          id: `msg-${Date.now()}-${Math.random()}`,
          senderId: data.userId,
          text: data.message,
          timestamp: data.timestamp,
        };

        const existing = prev[peerId];
        return {
          ...prev,
          [peerId]: {
            id: peerId,
            roomId: data.roomId,
            participants: existing ? existing.participants : [authUser.id, peerId],
            messages: existing ? [...existing.messages, msg] : [msg],
            lastMessage: msg,
          },
        };
      });
    };

    socket.on('receive-message', handleReceive);
    return () => {
      socket.off('receive-message', handleReceive);
    };
  }, [socket, authUser?.id]);

  // When a conversation is opened, load its room and messages
  useEffect(() => {
    if (!activeUserId || !authUser?.id || !socket) return;

    const loadId = ++activeLoadRef.current;

    async function loadRoomAndMessages() {
      // 1. Get all rooms for user
      const data = await graphqlRequest(`query { chatRooms { id name participantIds } }`);
      const rooms = data?.chatRooms || [];
      
      // 2. Find room with activeUserId
      let room = rooms.find((r: any) => r.participantIds.includes(activeUserId) && r.participantIds.includes(authUser!.id));

      if (!room) {
        // Create room
        const createData = await graphqlRequest(
          `mutation CreateRoom($dto: CreateChatRoomDto!) { createChatRoom(createChatRoomDto: $dto) { id } }`,
          { dto: { targetUserId: activeUserId } }
        );
        room = createData?.createChatRoom;
        
        if (room) {
           await graphqlRequest(
             `mutation AddParticipant($roomId: String!, $userId: String!) { addParticipantToRoom(roomId: $roomId, userId: $userId) { id } }`,
             { roomId: room.id, userId: activeUserId }
           );
        }
      }

      if (room) {
        // 3. Join Socket Room
        socket.emit('join-room', { roomId: room.id, userId: authUser!.id });

        // 4. Fetch messages
        const msgData = await graphqlRequest(
          `query Messages($roomId: String!) { messagesByRoom(roomId: $roomId) { id content userId createdAt } }`,
          { roomId: room.id }
        );
        
        const messages = (msgData?.messagesByRoom || []).reverse().map((m: any) => ({
          id: m.id,
          senderId: m.userId,
          text: m.content,
          timestamp: m.createdAt,
        }));

        if (loadId !== activeLoadRef.current) return;

        setConversations(prev => {
          const existing = prev[activeUserId];
          const mergedMessages = [...messages];

          if (existing?.messages?.length) {
            for (const message of existing.messages) {
              if (!mergedMessages.some((item) => item.id === message.id)) {
                mergedMessages.push(message);
              }
            }

            mergedMessages.sort(
              (a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp)
            );
          }

          return {
            ...prev,
            [activeUserId]: {
              id: activeUserId,
              roomId: room.id,
              participants: [authUser!.id, activeUserId],
              messages: mergedMessages,
              lastMessage: mergedMessages[mergedMessages.length - 1] || existing?.lastMessage,
            },
          };
        });
      }
    }

    loadRoomAndMessages();

    return () => {
      activeLoadRef.current += 1;
    };
  }, [activeUserId, authUser?.id, socket, graphqlRequest]);

  const openChat = () => setIsOpen(true);

  const closeChat = () => {
    setIsOpen(false);
    setActiveUserId(null);
  };

  const openConversation = (userId: string) => {
    setActiveUserId(userId);
    setIsOpen(true);
  };

  const backToList = () => setActiveUserId(null);

  const sendMessage = useCallback(
    async (userId: string, text: string) => {
      const clean = text.trim();
      if (!clean || !authUser?.id) return;

      const roomId = conversationsRef.current[userId]?.roomId;
      if (!roomId) {
         console.error('Room ID not found for user', userId);
         return;
      }

      // Optimistic update
      const msg: ChatMessage = {
        id: `msg-${Date.now()}`,
        senderId: authUser.id,
        text: clean,
        timestamp: new Date().toISOString(),
      };

      setConversations((prev) => {
        const existing = prev[userId];
        return {
          ...prev,
          [userId]: {
            ...(existing || { id: userId, roomId, participants: [authUser.id, userId], messages: [] }),
            messages: existing ? [...existing.messages, msg] : [msg],
            lastMessage: msg,
          },
        };
      });

      // Save to backend and broadcast
      try {
        await graphqlRequest(
          `mutation SendMsg($roomId: String!, $content: String!) {
             sendMessage(roomId: $roomId, createMessageDto: { content: $content }) { id }
           }`,
          { roomId, content: clean }
        );

        socket?.emit('send-message', { roomId, message: clean, userId: authUser.id });
      } catch (err) {
        console.error('Failed to send message:', err);
      }
    },
    [authUser?.id, graphqlRequest, socket]
  );

  const setTyping = (userId: string, typing: boolean) => {
    setTypingStatus((prev) => ({ ...prev, [userId]: typing }));
  };

  return (
    <ChatContext.Provider
      value={{
        isOpen,
        activeUserId,
        users,
        conversations,
        unreadCount,
        openChat,
        closeChat,
        openConversation,
        backToList,
        sendMessage,
        typingStatus,
        setTyping,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}