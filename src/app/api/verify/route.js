import { cookies } from "next/headers";
import {
  buildVerifiedPayload,
  COOKIE,
  cookieOptions,
  getVerifySecret,
  signPayload,
  TTL,
} from "@/lib/verifyToken";
import { checkRateLimit, getClientIp, rateLimitJsonResponse } from "@/lib/rateLimit";
import { isTurnstileEnabled, verifyTurnstileToken } from "@/lib/turnstile";
import { trackFunnel } from "@/lib/funnel";

const VERIFY_LIMIT = 20;
const VERIFY_WINDOW_MS = 60 * 1000;
const VERIFY_DAILY_LIMIT = 30;
const DAY_MS = 86_400_000;
const SESSION_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;

function jsonResponse(body, status = 200, headers = {}) {
  return Response.json(body, { status, headers });
}

async function enforceVerifyRateLimit(req) {
  const ip = getClientIp(req);
  const rate = await checkRateLimit(req, {
    prefix: "verify",
    limit: VERIFY_LIMIT,
    windowMs: VERIFY_WINDOW_MS,
    identifier: ip,
  });
  if (rate.limited) return rateLimitJsonResponse(rate.retryAfterSec || 60);

  // Each new conversation needs a fresh verification, so this caps new chats per visitor per day.
  const daily = await checkRateLimit(req, {
    prefix: "verify-day",
    limit: VERIFY_DAILY_LIMIT,
    windowMs: DAY_MS,
    identifier: ip,
  });
  if (daily.limited) return rateLimitJsonResponse(daily.retryAfterSec || 3600);
  return null;
}

/** Bot check (Cloudflare Turnstile when configured) and verified-session cookie. */
export async function POST(req) {
  const limited = await enforceVerifyRateLimit(req);
  if (limited) return limited;

  const secret = getVerifySecret();
  if (!secret) {
    return jsonResponse({ error: "Server configuration error" }, 500);
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  const sessionId =
    typeof body?.sessionId === "string" ? body.sessionId.trim() : "";
  if (!SESSION_ID_RE.test(sessionId)) {
    return jsonResponse({ error: "sessionId is required" }, 400);
  }

  if (isTurnstileEnabled()) {
    const human = await verifyTurnstileToken(body?.turnstileToken, getClientIp(req));
    if (!human) {
      return jsonResponse({ error: "Verification failed", code: "turnstile_failed" }, 403);
    }
  }

  const cookieStore = await cookies();
  cookieStore.set(
    COOKIE.verified,
    signPayload(buildVerifiedPayload(sessionId), secret),
    cookieOptions(TTL.verifySec)
  );

  await trackFunnel("verified");
  return jsonResponse({ ok: true });
}

/** Clear the verification cookie (e.g. when user clears chat). */
export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE.verified);
  return jsonResponse({ ok: true });
}
