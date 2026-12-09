import { getSupabase } from "@/lib/rtbot/conversations";
import { getRedis } from "@/lib/redis";

const DEFAULT_TIMEOUT_MS = 4_000;

function withTimeout(promise, timeoutMs, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => {
        const err = new Error(`${label} timed out after ${timeoutMs}ms`);
        err.name = "AbortError";
        reject(err);
      }, timeoutMs);
    }),
  ]);
}

/**
 * Upstash Redis check for global rate limits. Optional: when it fails, the
 * rate limiter falls back to per-instance memory, so it never fails health.
 */
export async function probeRedis(timeoutMs = DEFAULT_TIMEOUT_MS) {
  const urlSet = Boolean(process.env.UPSTASH_REDIS_REST_URL?.trim());
  const tokenSet = Boolean(process.env.UPSTASH_REDIS_REST_TOKEN?.trim());

  if (!urlSet || !tokenSet) {
    return {
      ok: false,
      code: "not_configured",
      rate_limit_backend: "memory",
      url_set: urlSet,
      token_set: tokenSet,
    };
  }

  const started = Date.now();
  try {
    await withTimeout(getRedis().ping(), timeoutMs, "Redis");
    return {
      ok: true,
      code: "ok",
      rate_limit_backend: "upstash",
      latency_ms: Date.now() - started,
    };
  } catch (err) {
    return {
      ok: false,
      code: err?.name === "AbortError" ? "redis_timeout" : "redis_unreachable",
      rate_limit_backend: "memory",
      latency_ms: Date.now() - started,
    };
  }
}

/**
 * Cheap Supabase reachability check for uptime monitors.
 * Does not call Anthropic.
 */
export async function probeSupabase(timeoutMs = DEFAULT_TIMEOUT_MS) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return {
      ok: false,
      code: "missing_supabase_config",
      error: "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
    };
  }

  const started = Date.now();

  try {
    const supabase = getSupabase();
    const query = supabase.from("conversations").select("session_id").limit(1);
    const timeout = new Promise((_, reject) => {
      setTimeout(() => {
        const err = new Error(`Supabase timed out after ${timeoutMs}ms`);
        err.name = "AbortError";
        reject(err);
      }, timeoutMs);
    });

    const { error } = await Promise.race([query, timeout]);

    if (error) {
      return {
        ok: false,
        code: "supabase_query_failed",
        error: error.message || "Supabase query failed",
        latency_ms: Date.now() - started,
      };
    }

    return {
      ok: true,
      code: "ok",
      latency_ms: Date.now() - started,
    };
  } catch (err) {
    const aborted = err?.name === "AbortError";
    return {
      ok: false,
      code: aborted ? "supabase_timeout" : "supabase_unreachable",
      error: aborted
        ? `Supabase timed out after ${timeoutMs}ms`
        : err?.message || "Supabase unreachable",
      latency_ms: Date.now() - started,
    };
  }
}
