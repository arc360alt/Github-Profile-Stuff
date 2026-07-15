/**
 * Tiny in-memory TTL cache. Widgets are embedded as <img> tags in READMEs and
 * personal sites that can be fetched by many visitors, so we keep a short-lived
 * cache in front of the GitHub API to stay well under rate limits.
 *
 * This is per-process memory, not a distributed cache. That's fine for a single
 * server instance; swap in Redis/Upstash if you deploy multiple instances.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();

export async function cached<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>,
): Promise<T> {
  const hit = store.get(key);
  if (hit && hit.expiresAt > Date.now()) {
    return hit.value as T;
  }

  const value = await fetcher();
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

export const TTL = {
  CONTRIBUTIONS: 30 * 60 * 1000,
  ALL_TIME_STATS: 60 * 60 * 1000,
  PROFILE: 60 * 60 * 1000,
  STATIC: 24 * 60 * 60 * 1000,
  REPO: 30 * 60 * 1000,
} as const;
