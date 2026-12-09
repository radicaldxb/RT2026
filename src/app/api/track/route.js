import { checkRateLimit } from "@/lib/rateLimit";
import { CLIENT_FUNNEL_STEPS, trackFunnel } from "@/lib/funnel";

const TRACK_LIMIT = 30;
const TRACK_WINDOW_MS = 60_000;

/** Anonymous funnel counters from the browser (no personal data stored). */
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }

  const step = typeof body?.step === "string" ? body.step : "";
  if (!CLIENT_FUNNEL_STEPS.has(step)) {
    return new Response(null, { status: 400 });
  }

  const rate = await checkRateLimit(req, {
    prefix: "track",
    limit: TRACK_LIMIT,
    windowMs: TRACK_WINDOW_MS,
  });
  if (!rate.limited) await trackFunnel(step);

  return new Response(null, { status: 204 });
}
