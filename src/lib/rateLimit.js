import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const memoryStores = new Map();
const upstashLimiters = new Map();

export function getClientIp(req) {
  return (
    req.headers.get("x-nf-client-connection-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

function getMemoryStore(prefix) {
  if (!memoryStores.has(prefix)) {
    memoryStores.set(prefix, new Map());
  }
  return memoryStores.get(prefix);
}

function cleanupMemoryStore(store, windowMs) {
  const now = Date.now();
  for (const [key, data] of store.entries()) {
    if (now - data.lastReset > windowMs) store.delete(key);
  }
}

function checkMemoryLimit(prefix, identifier, limit, windowMs) {
  const store = getMemoryStore(prefix);
  if (store.size > 5000) cleanupMemoryStore(store, windowMs);

  if (!store.has(identifier)) {
    store.set(identifier, { count: 0, lastReset: Date.now() });
  }

  const data = store.get(identifier);
  const now = Date.now();
  if (now - data.lastReset > windowMs) {
    data.count = 0;
    data.lastReset = now;
  }

  if (data.count >= limit) {
    return {
      limited: true,
      retryAfterSec: Math.max(1, Math.ceil((windowMs - (now - data.lastReset)) / 1000)),
    };
  }

  data.count += 1;
  return { limited: false };
}

function upstashConfigured() {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

function getUpstashLimiter(prefix, limit, windowMs) {
  if (!upstashConfigured()) return null;

  const key = `${prefix}:${limit}:${windowMs}`;
  if (!upstashLimiters.has(key)) {
    const windowSec = Math.max(1, Math.round(windowMs / 1000));
    upstashLimiters.set(
      key,
      new Ratelimit({
        redis: Redis.fromEnv(),
        limiter: Ratelimit.slidingWindow(limit, `${windowSec} s`),
        prefix: `rt:${prefix}`,
        analytics: false,
      })
    );
  }
  return upstashLimiters.get(key);
}

/**
 * Global (Upstash) when env is set; otherwise per-instance in-memory fallback.
 * @returns {Promise<{ limited: boolean, retryAfterSec?: number, backend: "upstash" | "memory" }>}
 */
export async function checkRateLimit(
  req,
  { prefix, limit, windowMs = 60_000, identifier } = {}
) {
  if (!prefix || !limit) {
    throw new Error("checkRateLimit requires prefix and limit");
  }

  const id = identifier || getClientIp(req);
  const limiter = getUpstashLimiter(prefix, limit, windowMs);

  if (limiter) {
    try {
      const result = await limiter.limit(id);
      if (result.success) {
        return { limited: false, backend: "upstash" };
      }
      return {
        limited: true,
        backend: "upstash",
        retryAfterSec: Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)),
      };
    } catch (err) {
      console.error("Upstash rate limit failed; using memory fallback:", err?.message || err);
    }
  }

  return { ...checkMemoryLimit(prefix, id, limit, windowMs), backend: "memory" };
}

export function rateLimitJsonResponse(retryAfterSec = 60) {
  return new Response(
    JSON.stringify({ error: "Too many requests. Please try again later." }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(retryAfterSec),
      },
    }
  );
}
