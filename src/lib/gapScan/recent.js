import { getRedis, isRedisConfigured } from "@/lib/redis";

const RECENT_KEY = "rt:gapscan:recent";
const RECENT_KEEP = 100;
const RECENT_TTL_SEC = 90 * 86_400;

/** Keeps the last 100 scans for review on /ops. Best-effort. */
export async function rememberScan(entry) {
  if (!isRedisConfigured()) return;
  try {
    await getRedis()
      .pipeline()
      .lpush(RECENT_KEY, JSON.stringify({ at: new Date().toISOString(), ...entry }))
      .ltrim(RECENT_KEY, 0, RECENT_KEEP - 1)
      .expire(RECENT_KEY, RECENT_TTL_SEC)
      .exec();
  } catch (err) {
    console.error("Gap scan log failed:", err?.message || err);
  }
}

export async function readRecentScans(limit = 20) {
  if (!isRedisConfigured()) return [];
  try {
    const rows = await getRedis().lrange(RECENT_KEY, 0, limit - 1);
    return rows.map((r) => (typeof r === "string" ? JSON.parse(r) : r));
  } catch {
    return [];
  }
}
