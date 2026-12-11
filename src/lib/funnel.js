import { getRedis, isRedisConfigured } from "@/lib/redis";

const DAY_SEC = 86_400;
const FUNNEL_TTL_SEC = 400 * DAY_SEC;

/** Display order on the ops page. */
export const FUNNEL_STEPS = [
  { id: "site_session", label: "Site visits (browser sessions)" },
  { id: "chat_open", label: "Opened /chat" },
  { id: "chat_start", label: "Sent a first message" },
  { id: "verified", label: "Passed bot check" },
  { id: "first_reply", label: "Got a first answer" },
  { id: "name_given", label: "Shared their name" },
  { id: "engaged_3", label: "Reached 3 messages" },
  { id: "email_given", label: "Shared their email" },
  { id: "summary", label: "Confirmed summary / lead sent" },
  { id: "session_cap_hit", label: "Hit per-conversation cap" },
  { id: "ip_cap_hit", label: "Hit per-visitor daily cap" },
  { id: "budget_hit", label: "Hit site-wide daily budget" },
  { id: "gap_scan_run", label: "Gap scan: started" },
  { id: "gap_scan_done", label: "Gap scan: result shown" },
  { id: "gap_scan_unreadable", label: "Gap scan: site could not be read" },
];

const STEP_IDS = new Set(FUNNEL_STEPS.map((s) => s.id));

/** Steps the browser may report; the rest are recorded server-side only. */
export const CLIENT_FUNNEL_STEPS = new Set(["site_session", "chat_open", "chat_start"]);

/** Calendar day in Dubai time, e.g. "2026-12-09". */
export function dayKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dubai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Best-effort counter; never throws into the request path. */
export async function trackFunnel(...steps) {
  const valid = steps.filter((s) => STEP_IDS.has(s));
  if (!valid.length || !isRedisConfigured()) return;
  try {
    const key = `rt:funnel:${dayKey()}`;
    const pipeline = getRedis().pipeline();
    for (const step of valid) pipeline.hincrby(key, step, 1);
    pipeline.expire(key, FUNNEL_TTL_SEC);
    await pipeline.exec();
  } catch (err) {
    console.error("Funnel tracking failed:", err?.message || err);
  }
}

/** @returns {Promise<Array<{ day: string, counts: Record<string, number> }>>} newest first */
export async function readFunnel(days = 14) {
  if (!isRedisConfigured()) return [];
  const keys = Array.from({ length: days }, (_, i) =>
    dayKey(new Date(Date.now() - i * DAY_SEC * 1000))
  );
  const pipeline = getRedis().pipeline();
  for (const day of keys) pipeline.hgetall(`rt:funnel:${day}`);
  const results = await pipeline.exec();
  return keys.map((day, i) => {
    const raw = results[i] || {};
    const counts = {};
    for (const [step, value] of Object.entries(raw)) counts[step] = Number(value) || 0;
    return { day, counts };
  });
}
