import { useEffect, useRef } from 'react';

type RefreshEvent = 'liked-songs' | 'playlists' | 'friends';

// Simple event emitter
class SidebarRefreshEmitter {
  private listeners: Map<RefreshEvent, Set<() => void>> = new Map();

  subscribe(event: RefreshEvent, callback: () => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  emit(event: RefreshEvent) {
    this.listeners.get(event)?.forEach(cb => cb());
  }
}

// Global instance
const sidebarRefreshEmitter = new SidebarRefreshEmitter();

export function useSidebarRefresh() {
  const notifyLikedSongsChanged = () => {
    sidebarRefreshEmitter.emit('liked-songs');
  };

  const notifyPlaylistsChanged = () => {
    sidebarRefreshEmitter.emit('playlists');
  };

  const notifyFriendsChanged = () => {
    sidebarRefreshEmitter.emit('friends');
  };

  return {
    notifyLikedSongsChanged,
    notifyPlaylistsChanged,
    notifyFriendsChanged,
  };
}

export function useOnSidebarRefresh(
  event: RefreshEvent | RefreshEvent[],
  callback: () => void
) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const events = Array.isArray(event) ? event : [event];
    const unsubscribers: Array<() => void> = [];

    events.forEach((e) => {
      const unsub = sidebarRefreshEmitter.subscribe(e, () => {
        callbackRef.current();
      });
      unsubscribers.push(unsub);
    });

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [event]);
}
