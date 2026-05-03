// Shared event emitter instance for sidebar refresh notifications
class SidebarRefreshEmitter {
  private listeners: Map<string, Set<() => void>> = new Map();

  subscribe(event: string, callback: () => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  emit(event: string) {
    this.listeners.get(event)?.forEach(cb => cb());
  }
}

// Single global instance shared across all components
export const sidebarEmitter = new SidebarRefreshEmitter();
