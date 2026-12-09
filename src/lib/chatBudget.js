import { getRedis, isRedisConfigured } from "@/lib/redis";
import { dayKey } from "@/lib/funnel";
import { fireOpsAlert } from "@/lib/rtbot/alerts";

const DAY_SEC = 86_400;
const DEFAULT_DAILY_MODEL_CALLS = 1500;

export function dailyModelCallLimit() {
  const configured = Number(process.env.CHAT_DAILY_MODEL_CALLS);
  return Number.isFinite(configured) && configured > 0
    ? Math.floor(configured)
    : DEFAULT_DAILY_MODEL_CALLS;
}

/**
 * Claims one Claude call from today's site-wide budget. Fails open when Redis
 * is unavailable; the per-IP and per-conversation caps still apply then.
 * @returns {Promise<{ allowed: boolean, count?: number, limit: number }>}
 */
export async function reserveModelCall() {
  const limit = dailyModelCallLimit();
  if (!isRedisConfigured()) return { allowed: true, limit };

  const day = dayKey();
  try {
    const redis = getRedis();
    const key = `rt:budget:${day}`;
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, 2 * DAY_SEC);
    if (count <= limit) return { allowed: true, count, limit };

    const firstOverrun = await redis.set(`rt:budget-alert:${day}`, "1", {
      nx: true,
      ex: 2 * DAY_SEC,
    });
    if (firstOverrun) {
      fireOpsAlert({
        code: "chat_daily_budget_reached",
        message: `Chat reached its daily limit of ${limit} AI replies (${day}, Dubai time). Visitors now see an email fallback until midnight.`,
        key: `chat_daily_budget_reached:${day}`,
      }).catch(() => {});
    }
    return { allowed: false, count, limit };
  } catch (err) {
    console.error("Chat budget check failed; allowing call:", err?.message || err);
    return { allowed: true, limit };
  }
}

export async function readModelCallsToday() {
  if (!isRedisConfigured()) return null;
  try {
    return Number(await getRedis().get(`rt:budget:${dayKey()}`)) || 0;
  } catch {
    return null;
  }
}
