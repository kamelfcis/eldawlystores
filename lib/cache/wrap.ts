import { unstable_cache } from "next/cache";
import { cache } from "react";
import { STORE_PUBLIC_CACHE_TAG } from "@/lib/cache/public";

export function publicCached<T>(
  keyParts: string[],
  fn: () => Promise<T>
): () => Promise<T> {
  const cachedFn = unstable_cache(fn, keyParts, {
    tags: [STORE_PUBLIC_CACHE_TAG],
    revalidate: 300,
  });
  return cache(async () => cachedFn());
}