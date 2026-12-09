import { Redis } from "@upstash/redis";

let client: Redis | undefined;

export function isRedisConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

/**
 * Shared Upstash Redis client (lazy).
 * Reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.
 */
export function getRedis(): Redis {
  if (!client) {
    client = Redis.fromEnv();
  }
  return client;
}

/** Convenience export — same client as getRedis(). */
export const redis = new Proxy({} as Redis, {
  get(_target, prop, receiver) {
    const value = Reflect.get(getRedis(), prop, receiver);
    return typeof value === "function" ? value.bind(getRedis()) : value;
  },
});

export default redis;
