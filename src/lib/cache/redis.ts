/**
 * Server-side cache abstraction.
 *
 * Production:
 *   Uses Upstash Redis when both required environment variables exist.
 *
 * Local development:
 *   Falls back to an in-memory cache when Redis is not configured.
 *
 * The rest of the application can use getCache/setCache/deleteCache
 * without knowing which backend is active.
 */

import { Redis } from "@upstash/redis";

interface MemoryCacheEntry {
  value: unknown;
  expiresAt: number | null;
}

const memoryCache = new Map<string, MemoryCacheEntry>();

const DEFAULT_TTL_SECONDS = 300;

function hasRedisConfig(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL &&
      process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}

function getRedisClient(): Redis | null {
  if (!hasRedisConfig()) {
    return null;
  }

  return new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

const redis = getRedisClient();

/**
 * Returns a cached value.
 *
 * Redis is preferred when configured. Otherwise the local in-memory
 * cache is used.
 */
export async function getCache<T>(
  key: string,
): Promise<T | null> {
  if (redis) {
    try {
      const value = await redis.get<T>(key);
      return value ?? null;
    } catch {
      // Redis failure should not break the application.
      // Fall through to the local cache.
    }
  }

  const entry = memoryCache.get(key);

  if (!entry) {
    return null;
  }

  if (
    entry.expiresAt !== null &&
    entry.expiresAt <= Date.now()
  ) {
    memoryCache.delete(key);
    return null;
  }

  return entry.value as T;
}

/**
 * Stores a value in the cache with a TTL.
 *
 * `ttlSeconds` defaults to five minutes.
 */
export async function setCache<T>(
  key: string,
  value: T,
  ttlSeconds = DEFAULT_TTL_SECONDS,
): Promise<void> {
  const ttl = Math.max(1, Math.floor(ttlSeconds));

  if (redis) {
    try {
      await redis.set(key, value, {
        ex: ttl,
      });

      return;
    } catch {
      // Fall back to memory if Redis is temporarily unavailable.
    }
  }

  memoryCache.set(key, {
    value,
    expiresAt: Date.now() + ttl * 1000,
  });
}

/**
 * Deletes a cached value.
 */
export async function deleteCache(
  key: string,
): Promise<void> {
  if (redis) {
    try {
      await redis.del(key);
    } catch {
      // Continue and clear local fallback as well.
    }
  }

  memoryCache.delete(key);
}

/**
 * Removes expired entries from the local development cache.
 *
 * This is intentionally lightweight and can be called periodically
 * or manually by tests.
 */
export function cleanupMemoryCache(): void {
  const now = Date.now();

  for (const [key, entry] of memoryCache.entries()) {
    if (
      entry.expiresAt !== null &&
      entry.expiresAt <= now
    ) {
      memoryCache.delete(key);
    }
  }
}

/**
 * Returns whether the application is currently configured to use
 * Upstash Redis.
 */
export function isRedisConfigured(): boolean {
  return redis !== null;
}