const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export function isTurnstileEnabled() {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

/**
 * Validates a Cloudflare Turnstile token. A clear "not human" answer fails;
 * a Cloudflare outage fails open so the chat stays usable behind the caps.
 */
export async function verifyTurnstileToken(token, ip) {
  if (typeof token !== "string" || !token || token.length > 2048) return false;

  const form = new URLSearchParams({
    secret: process.env.TURNSTILE_SECRET_KEY.trim(),
    response: token,
  });
  if (ip && ip !== "unknown") form.set("remoteip", ip);

  try {
    const res = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) {
      console.error(`Turnstile siteverify HTTP ${res.status}; allowing`);
      return true;
    }
    const data = await res.json();
    return data?.success === true;
  } catch (err) {
    console.error("Turnstile siteverify unreachable; allowing:", err?.message || err);
    return true;
  }
}
