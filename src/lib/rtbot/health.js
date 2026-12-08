import { getSupabase } from "@/lib/rtbot/conversations";

const DEFAULT_TIMEOUT_MS = 4_000;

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
