import { createHmac, timingSafeEqual } from "crypto";

const VERIFY_TTL_SEC = 30 * 60;

export function getVerifySecret() {
  const secret = process.env.RT_VERIFY_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "development") {
    return "rt-dev-verify-secret-change-in-production";
  }
  return null;
}

function safeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function signPayload(payload, secret) {
  const data = JSON.stringify(payload);
  const sig = createHmac("sha256", secret).update(data).digest("base64url");
  return `${Buffer.from(data, "utf8").toString("base64url")}.${sig}`;
}

export function verifySignedToken(token, secret) {
  if (!token || typeof token !== "string") return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;

  const dataB64 = token.slice(0, dot);
  const sig = token.slice(dot + 1);

  let data;
  try {
    data = Buffer.from(dataB64, "base64url").toString("utf8");
  } catch {
    return null;
  }

  const expected = createHmac("sha256", secret).update(data).digest("base64url");
  if (!safeEqual(sig, expected)) return null;

  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function buildVerifiedPayload(sessionId = null) {
  const exp = Date.now() + VERIFY_TTL_SEC * 1000;
  const payload = { type: "verified", exp };
  if (typeof sessionId === "string" && sessionId) {
    payload.sessionId = sessionId;
  }
  return payload;
}

export function refreshVerifiedPayload(existing) {
  if (!existing || existing.type !== "verified") return null;
  if (typeof existing.exp !== "number" || existing.exp < Date.now()) return null;
  return buildVerifiedPayload(
    typeof existing.sessionId === "string" ? existing.sessionId : null
  );
}

export function isPayloadValid(payload) {
  if (!payload || typeof payload.exp !== "number") return false;
  return payload.exp > Date.now();
}

export const COOKIE = {
  verified: "rt_verified",
};

export const TTL = {
  verifySec: VERIFY_TTL_SEC,
};

export function cookieOptions(maxAgeSec) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSec,
  };
}
