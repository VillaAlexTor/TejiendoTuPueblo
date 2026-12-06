export type SaveStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function createCampaignStorage(open: () => SaveStorage) {
  const memory = new Map<string, string | null>();
  const listeners = new Set<() => void>();
  let persistent = true;
  let disk: SaveStorage | undefined;
  function switchToMemory() {
    if (!persistent) return;
    persistent = false;
    queueMicrotask(() => listeners.forEach((notify) => notify()));
  }
  try {
    disk = open();
  } catch {
    switchToMemory();
  }
  return {
    getItem(key: string): string | null {
      if (!persistent && memory.has(key)) return memory.get(key) ?? null;
      try {
        const value = disk?.getItem(key) ?? null;
        memory.set(key, value);
        return value;
      } catch {
        switchToMemory();
        return memory.get(key) ?? null;
      }
    },
    setItem(key: string, value: string) {
      memory.set(key, value);
      if (persistent) {
        try {
          disk?.setItem(key, value);
        } catch {
          switchToMemory();
        }
      }
    },
    removeItem(key: string) {
      memory.set(key, null);
      if (persistent) {
        try {
          disk?.removeItem(key);
        } catch {
          switchToMemory();
        }
      }
    },
    isPersistent: () => persistent,
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
      };
    },
  };
}
