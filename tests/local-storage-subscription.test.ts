import { afterEach, describe, expect, it } from "vitest";
import {
  EMPTY_IDS,
  createLocalStorageSubscription,
} from "@/lib/storage/local-storage-subscription";

function mockWindow(localStorage: Storage) {
  const previous = globalThis.window;
  globalThis.window = { localStorage } as Window & typeof globalThis;
  return () => {
    if (previous === undefined) {
      // @ts-expect-error restore node test environment
      delete globalThis.window;
    } else {
      globalThis.window = previous;
    }
  };
}

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe("createLocalStorageSubscription", () => {
  afterEach(() => {
    if (globalThis.window) {
      // @ts-expect-error restore node test environment
      delete globalThis.window;
    }
  });

  it("returns the same reference from getServerSnapshot on every call", () => {
    const store = createLocalStorageSubscription("test-snapshot-key");
    expect(store.getServerSnapshot()).toBe(EMPTY_IDS);
    expect(store.getServerSnapshot()).toBe(store.getServerSnapshot());
  });

  it("returns EMPTY_IDS from getSnapshot when window is unavailable", () => {
    const store = createLocalStorageSubscription("test-empty-ids-ssr");
    expect(store.getSnapshot()).toBe(EMPTY_IDS);
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it("returns EMPTY_IDS from getSnapshot when localStorage is empty", () => {
    const restore = mockWindow(createMemoryStorage());
    try {
      const key = `test-empty-ids-${Date.now()}`;
      const store = createLocalStorageSubscription(key);
      expect(store.getSnapshot()).toBe(EMPTY_IDS);
      expect(store.getSnapshot()).toBe(store.getSnapshot());
    } finally {
      restore();
    }
  });

  it("reuses the cached array when localStorage contents are unchanged", () => {
    const storage = createMemoryStorage();
    const restore = mockWindow(storage);
    try {
      const key = `test-cache-ids-${Date.now()}`;
      const store = createLocalStorageSubscription(key);
      storage.setItem(key, JSON.stringify(["a", "b"]));
      const first = store.getSnapshot();
      const second = store.getSnapshot();
      expect(first).toBe(second);
      expect(first).toEqual(["a", "b"]);
    } finally {
      restore();
    }
  });
});