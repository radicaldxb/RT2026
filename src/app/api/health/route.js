import { probeRedis, probeSupabase } from "@/lib/rtbot/health";

export const dynamic = "force-dynamic";

/**
 * Uptime monitor endpoint.
 * GET /api/health → 200 when Supabase is reachable, 503 when not.
 * Redis is reported but optional (rate limits fall back to memory).
 */
export async function GET() {
  const [supabase, redis] = await Promise.all([probeSupabase(), probeRedis()]);
  const body = {
    ok: supabase.ok,
    service: "rt2026-chat",
    checks: {
      supabase,
      redis,
      anthropic_key: Boolean(process.env.ANTHROPIC_API_KEY),
      verify_secret: Boolean(process.env.RT_VERIFY_SECRET),
    },
    checked_at: new Date().toISOString(),
  };

  return Response.json(body, {
    status: supabase.ok ? 200 : 503,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
