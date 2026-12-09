import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map();
const trackFunnel = vi.fn();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name, value) => cookieJar.set(name, value),
    delete: (name) => cookieJar.delete(name),
  }),
}));
vi.mock("@/lib/funnel", () => ({ trackFunnel }));

const { POST } = await import("@/app/api/verify/route");
const { COOKIE, getVerifySecret, verifySignedToken } = await import("@/lib/verifyToken");

let ipCounter = 0;

function verifyRequest(body, ip) {
  ipCounter += 1;
  return new Request("http://localhost/api/verify", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-nf-client-connection-ip": ip || `10.1.0.${ipCounter}`,
    },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  cookieJar.clear();
  vi.clearAllMocks();
});

afterEach(() => {
  delete process.env.TURNSTILE_SECRET_KEY;
  vi.unstubAllGlobals();
});

describe("POST /api/verify", () => {
  it("issues a session-bound cookie without a maths question when Turnstile is off", async () => {
    const res = await POST(verifyRequest({ sessionId: "session-plain1" }));
    expect(res.status).toBe(200);

    const payload = verifySignedToken(cookieJar.get(COOKIE.verified), getVerifySecret());
    expect(payload).toMatchObject({ type: "verified", sessionId: "session-plain1" });
    expect(trackFunnel).toHaveBeenCalledWith("verified");
  });

  it("rejects a bad session id", async () => {
    const res = await POST(verifyRequest({ sessionId: "x" }));
    expect(res.status).toBe(400);
  });

  it("requires a Turnstile token when Turnstile is on", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    const res = await POST(verifyRequest({ sessionId: "session-turn01" }));
    expect(res.status).toBe(403);
    expect(cookieJar.has(COOKIE.verified)).toBe(false);
  });

  it("accepts a token Cloudflare confirms and rejects one it refuses", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ success: true }))
      .mockResolvedValueOnce(Response.json({ success: false }));
    vi.stubGlobal("fetch", fetchMock);

    expect((await POST(verifyRequest({ sessionId: "session-turn02", turnstileToken: "good" }))).status).toBe(200);
    expect((await POST(verifyRequest({ sessionId: "session-turn03", turnstileToken: "bad" }))).status).toBe(403);
  });

  it("stays usable when Cloudflare is unreachable", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));

    const res = await POST(verifyRequest({ sessionId: "session-turn04", turnstileToken: "any" }));
    expect(res.status).toBe(200);
  });

  it("limits one visitor to 30 new conversations a day", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const ip = "10.2.2.2";
    const statuses = [];
    for (let i = 0; i < 31; i += 1) {
      statuses.push((await POST(verifyRequest({ sessionId: `session-day${String(i).padStart(4, "0")}` }, ip))).status);
      if (i % 19 === 18) vi.setSystemTime(Date.now() + 61_000);
    }
    vi.useRealTimers();

    expect(statuses.slice(0, 30).every((s) => s === 200)).toBe(true);
    expect(statuses[30]).toBe(429);
  });
});
