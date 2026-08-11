import { getCache, setCache } from "@/lib/cache/redis";

const WINDOW_SECONDS = 60;
const MAX_REQUESTS = 30;

interface RateLimitState {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

function getRateLimitKey(ip: string): string {
  return `rate-limit:profile:${ip}`;
}

export async function checkProfileRateLimit(
  ip: string,
): Promise<RateLimitResult> {
  const key = getRateLimitKey(ip);
  const now = Date.now();

  const cached = await getCache<RateLimitState>(key);

  if (!cached || cached.resetAt <= now) {
    const resetAt = now + WINDOW_SECONDS * 1000;

    await setCache(
      key,
      {
        count: 1,
        resetAt,
      },
      WINDOW_SECONDS,
    );

    return {
      allowed: true,
      limit: MAX_REQUESTS,
      remaining: MAX_REQUESTS - 1,
      resetAt,
    };
  }

  const nextCount = cached.count + 1;

  if (nextCount > MAX_REQUESTS) {
    return {
      allowed: false,
      limit: MAX_REQUESTS,
      remaining: 0,
      resetAt: cached.resetAt,
    };
  }

  await setCache(
    key,
    {
      count: nextCount,
      resetAt: cached.resetAt,
    },
    Math.max(1, Math.ceil((cached.resetAt - now) / 1000)),
  );

  return {
    allowed: true,
    limit: MAX_REQUESTS,
    remaining: MAX_REQUESTS - nextCount,
    resetAt: cached.resetAt,
  };
}