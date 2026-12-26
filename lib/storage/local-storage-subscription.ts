export const EMPTY_IDS: string[] = [];

function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function readJsonIds(storageKey: string): string[] {
  if (typeof window === "undefined") return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return EMPTY_IDS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return EMPTY_IDS;
    const ids = parsed.filter((id): id is string => typeof id === "string" && id.length > 0);
    return ids.length === 0 ? EMPTY_IDS : ids;
  } catch {
    return EMPTY_IDS;
  }
}

export function createLocalStorageSubscription(storageKey: string) {
  const listeners = new Set<() => void>();
  let cachedSnapshot: string[] = EMPTY_IDS;

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  function getSnapshot() {
    const next = readJsonIds(storageKey);
    if (arraysEqual(next, cachedSnapshot)) {
      return cachedSnapshot;
    }
    cachedSnapshot = next;
    return cachedSnapshot;
  }

  function getServerSnapshot() {
    return EMPTY_IDS;
  }

  function notify() {
    listeners.forEach((listener) => listener());
  }

  return { subscribe, getSnapshot, getServerSnapshot, notify };
}