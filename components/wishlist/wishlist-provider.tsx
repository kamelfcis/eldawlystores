"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  EMPTY_IDS,
  createLocalStorageSubscription,
} from "@/lib/storage/local-storage-subscription";

const STORAGE_KEY = "doly-wishlist-ids";

type WishlistContextValue = {
  ids: string[];
  has: (productId: string) => boolean;
  toggle: (productId: string) => void;
  list: () => string[];
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

const wishlistStore = createLocalStorageSubscription(STORAGE_KEY);

function writeStoredIds(ids: string[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  wishlistStore.notify();
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const storedIds = useSyncExternalStore(
    wishlistStore.subscribe,
    wishlistStore.getSnapshot,
    wishlistStore.getServerSnapshot
  );
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const ids = ready ? storedIds : EMPTY_IDS;

  const toggle = useCallback((productId: string) => {
    const current = wishlistStore.getSnapshot();
    const next = current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId];
    writeStoredIds(next);
  }, []);

  const has = useCallback((productId: string) => ids.includes(productId), [ids]);

  const list = useCallback(() => ids, [ids]);

  const value = useMemo<WishlistContextValue>(
    () => ({
      ids,
      has,
      toggle,
      list,
    }),
    [ready, ids, has, toggle, list]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
