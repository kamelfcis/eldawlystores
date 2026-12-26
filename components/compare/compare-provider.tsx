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

export const MAX_COMPARE = 3;
const STORAGE_KEY = "doly-compare-ids";

export type CompareAddResult = "added" | "exists" | "limit";

type CompareContextValue = {
  ids: string[];
  ready: boolean;
  has: (productId: string) => boolean;
  add: (productId: string) => CompareAddResult;
  remove: (productId: string) => void;
  clear: () => void;
  setIds: (ids: string[]) => void;
};

const CompareContext = createContext<CompareContextValue | null>(null);

function normalizeIds(ids: string[]): string[] {
  return [...new Set(ids.filter((id) => typeof id === "string" && id.length > 0))].slice(0, MAX_COMPARE);
}

const compareStore = createLocalStorageSubscription(STORAGE_KEY);

function writeStoredIds(ids: string[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeIds(ids)));
  compareStore.notify();
}

function useCompareStoredIds(): string[] {
  const raw = useSyncExternalStore(
    compareStore.subscribe,
    compareStore.getSnapshot,
    compareStore.getServerSnapshot
  );
  return normalizeIds(raw);
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const storedIds = useCompareStoredIds();
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const ids = ready ? storedIds : EMPTY_IDS;

  const setIds = useCallback((next: string[]) => {
    writeStoredIds(next);
  }, []);

  const add = useCallback(
    (productId: string): CompareAddResult => {
      const current = normalizeIds(compareStore.getSnapshot());
      if (current.includes(productId)) return "exists";
      if (current.length >= MAX_COMPARE) return "limit";
      writeStoredIds([...current, productId]);
      return "added";
    },
    []
  );

  const remove = useCallback((productId: string) => {
    writeStoredIds(compareStore.getSnapshot().filter((id) => id !== productId));
  }, []);

  const clear = useCallback(() => {
    writeStoredIds([]);
  }, []);

  const has = useCallback((productId: string) => ids.includes(productId), [ids]);

  const value = useMemo<CompareContextValue>(
    () => ({
      ids,
      ready,
      has,
      add,
      remove,
      clear,
      setIds,
    }),
    [ready, ids, has, add, remove, clear, setIds]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used within CompareProvider");
  return ctx;
}

export function comparePageHref(ids: string[]): string {
  if (ids.length === 0) return "/compare";
  return `/compare?ids=${encodeURIComponent(ids.join(","))}`;
}
