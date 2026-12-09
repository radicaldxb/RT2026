import {
  findConversationByUnsubscribeToken,
  recordUnsubscribe,
} from "@/lib/rtbot/conversations";
import { checkRateLimit, rateLimitJsonResponse } from "@/lib/rateLimit";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const UNSUBSCRIBE_RATE_LIMIT = 10;
const UNSUBSCRIBE_RATE_WINDOW_MS = 60_000;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

async function enforceRateLimit(req) {
  const rate = await checkRateLimit(req, {
    prefix: "unsubscribe",
    limit: UNSUBSCRIBE_RATE_LIMIT,
    windowMs: UNSUBSCRIBE_RATE_WINDOW_MS,
  });
  return rate.limited ? rateLimitJsonResponse(rate.retryAfterSec || 60) : null;
}

async function lookup(token) {
  if (!UUID_RE.test(token)) return null;
  return findConversationByUnsubscribeToken(token);
}

/**
 * Read-only status check. Never unsubscribes: email link scanners and
 * prefetchers issue GETs, so the change itself requires the POST below.
 * Browsers that open this URL directly are sent to the confirm page.
 */
export async function GET(req) {
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get("token")?.trim() || "";

    if (req.headers.get("accept")?.includes("text/html")) {
      const target = new URL("/unsubscribe", url.origin);
      if (token) target.searchParams.set("token", token);
      return Response.redirect(target, 302);
    }

    const limited = await enforceRateLimit(req);
    if (limited) return limited;

    const conversation = await lookup(token);
    if (!conversation) return jsonResponse({ valid: false }, 404);

    return jsonResponse({
      valid: true,
      already_unsubscribed: conversation.meta?.no_contact === true,
    });
  } catch (err) {
    console.error("Unsubscribe lookup failed:", err);
    return jsonResponse({ valid: false }, 500);
  }
}

export async function POST(req) {
  try {
    const limited = await enforceRateLimit(req);
    if (limited) return limited;

    let body;
    try {
      body = await req.json();
    } catch {
      return jsonResponse({ success: false }, 400);
    }

    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const conversation = await lookup(token);
    if (!conversation) return jsonResponse({ success: false }, 404);

    if (conversation.meta?.no_contact === true) {
      return jsonResponse({ success: true, already_unsubscribed: true });
    }

    await recordUnsubscribe({
      token,
      sessionId: conversation.session_id,
      meta: conversation.meta || {},
    });

    return jsonResponse({ success: true });
  } catch (err) {
    console.error("Unsubscribe failed:", err);
    return jsonResponse({ success: false }, 500);
  }
}
