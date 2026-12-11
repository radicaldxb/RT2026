import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map();
const anthropicCreate = vi.fn();
const loadConversation = vi.fn();
const saveConversation = vi.fn();
const reserveModelCall = vi.fn();
const trackFunnel = vi.fn();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name, value) => cookieJar.set(name, value),
    delete: (name) => cookieJar.delete(name),
  }),
}));

vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    constructor() {
      this.messages = { create: anthropicCreate };
    }
  },
}));

vi.mock("@/lib/rtbot/conversations", () => ({ loadConversation, saveConversation }));
vi.mock("@/lib/chatBudget", () => ({ reserveModelCall }));
vi.mock("@/lib/funnel", () => ({ trackFunnel }));
vi.mock("@/lib/rtbot/alerts", () => ({ fireOpsAlert: vi.fn(async () => false) }));
vi.mock("@/lib/rtbot/webhooks", async (importOriginal) => ({
  ...(await importOriginal()),
  fireQualifiedLead: vi.fn(async () => true),
  fireWarmLead: vi.fn(async () => true),
  fireQuickContact: vi.fn(async () => true),
  fireVendor: vi.fn(async () => true),
  fireJobSeeker: vi.fn(async () => true),
}));

const { POST } = await import("@/app/api/chat/route");
const { buildVerifiedPayload, signPayload, COOKIE } = await import("@/lib/verifyToken");

let ipCounter = 0;

function emptySession(messages = []) {
  return {
    messages,
    qualification_score: 0,
    category: "unknown",
    meta: { captured_name: null, captured_email: null, flow: null },
    unsubscribe_token: "unsub-token",
    email_opt_in: false,
  };
}

function verify(sessionId) {
  cookieJar.set(COOKIE.verified, signPayload(buildVerifiedPayload(sessionId), process.env.RT_VERIFY_SECRET));
}

function chatRequest(body, { ip } = {}) {
  ipCounter += 1;
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "Mozilla/5.0 (iPhone) Mobile",
      "x-nf-client-connection-ip": ip || `10.0.0.${ipCounter}`,
    },
    body: JSON.stringify(body),
  });
}

function modelReply(text) {
  return { content: [{ type: "text", text }] };
}

beforeEach(() => {
  cookieJar.clear();
  vi.clearAllMocks();
  reserveModelCall.mockResolvedValue({ allowed: true, limit: 1500 });
  saveConversation.mockResolvedValue(undefined);
});

describe("POST /api/chat", () => {
  it("rejects requests without the verification cookie", async () => {
    const res = await POST(chatRequest({ sessionId: "session-abc123", chatInput: "Hi" }));
    expect(res.status).toBe(401);
    expect(anthropicCreate).not.toHaveBeenCalled();
  });

  it("answers the first message first and asks for the name afterwards", async () => {
    verify("session-first1");
    loadConversation.mockResolvedValue(emptySession());
    anthropicCreate.mockResolvedValue(modelReply("Start with the five most common questions. By the way, who am I talking to?"));

    const res = await POST(
      chatRequest({
        sessionId: "session-first1",
        chatInput: "Our support team drowns in repetitive emails.",
        metadata: { source: "home", entry: { referrer_host: "www.linkedin.com", landing_path: "/" } },
      })
    );

    expect(res.status).toBe(200);
    const sent = anthropicCreate.mock.calls[0][0].messages.at(-1).content;
    expect(sent).toContain("Engage with their message first");
    expect(sent).not.toMatch(/ask for name FIRST/i);
    expect(sent).not.toMatch(/human verification/i);
    expect(trackFunnel).toHaveBeenCalledWith("first_reply");
  });

  it("stores who is chatting on the conversation", async () => {
    verify("session-who123");
    loadConversation.mockResolvedValue(emptySession());
    anthropicCreate.mockResolvedValue(modelReply("Good question."));

    await POST(
      chatRequest({
        sessionId: "session-who123",
        chatInput: "Tell me about Radical Thinking",
        metadata: { source: "home", entry: { referrer_host: "www.linkedin.com", landing_path: "/work" } },
      })
    );

    const visitor = saveConversation.mock.calls[0][1].meta.visitor;
    expect(visitor).toMatchObject({
      channel: "linkedin",
      referrer_host: "www.linkedin.com",
      landing_path: "/work",
      chat_source: "home",
      device: "mobile",
    });
  });

  it("stops at 40 visitor messages without calling the model", async () => {
    verify("session-cap123");
    const history = [];
    for (let i = 0; i < 40; i += 1) {
      history.push({ role: "user", content: `message ${i}` });
      history.push({ role: "assistant", content: `reply ${i}` });
    }
    loadConversation.mockResolvedValue(emptySession(history));

    const res = await POST(chatRequest({ sessionId: "session-cap123", chatInput: "One more" }));
    const data = await res.json();

    expect(data.limit).toBe("session");
    expect(data.reply).toContain("linkedin.com/company/radicalthinking");
    expect(anthropicCreate).not.toHaveBeenCalled();
    expect(trackFunnel).toHaveBeenCalledWith("session_cap_hit");
  });

  it("falls back to LinkedIn when the daily budget is spent", async () => {
    verify("session-budget1");
    loadConversation.mockResolvedValue(emptySession());
    reserveModelCall.mockResolvedValue({ allowed: false, count: 1501, limit: 1500 });

    const res = await POST(chatRequest({ sessionId: "session-budget1", chatInput: "Hello there" }));
    const data = await res.json();

    expect(data.limit).toBe("budget");
    expect(data.reply).toContain("linkedin.com/company/radicalthinking");
    expect(anthropicCreate).not.toHaveBeenCalled();
    expect(trackFunnel).toHaveBeenCalledWith("budget_hit");
  });

  it.each(["Just getting in touch", "I'd like to speak with someone", "Can I book a call?"])(
    "runs the name → help → email flow for %j without the AI",
    async (opener) => {
      const sessionId = `session-qc${opener.length}abc`;
      const saved = { current: emptySession() };
      loadConversation.mockImplementation(async () => structuredClone(saved.current));
      saveConversation.mockImplementation(async (_id, payload) => {
        saved.current = { ...saved.current, ...payload };
      });
      const { fireQuickContact } = await import("@/lib/rtbot/webhooks");

      const replies = [];
      for (const message of [opener, "Stephan van Wijk", "We need an AI assistant for our support inbox", "stephan@example.com"]) {
        verify(sessionId);
        const res = await POST(chatRequest({ sessionId, chatInput: message }));
        replies.push((await res.json()).reply);
      }

      expect(replies[0]).toBe("What is your name?");
      expect(replies[1]).toMatch(/How can we help/);
      expect(replies[2]).toBe("What is your email address?");
      expect(replies[3]).toMatch(/Thanks, Stephan/);
      expect(anthropicCreate).not.toHaveBeenCalled();
      expect(fireQuickContact).toHaveBeenCalledTimes(1);
      expect(fireQuickContact.mock.calls[0][0].fields).toMatchObject({
        name: "Stephan van Wijk",
        email: "stephan@example.com",
        help: "We need an AI assistant for our support inbox",
      });
    }
  );

  it("caps one visitor at 150 messages a day", async () => {
    loadConversation.mockResolvedValue(emptySession());
    anthropicCreate.mockResolvedValue(modelReply("Noted."));
    const ip = "10.9.9.9";
    vi.useFakeTimers({ toFake: ["Date"] });

    let last;
    for (let i = 0; i < 151; i += 1) {
      const sessionId = `session-ip${String(i).padStart(4, "0")}`;
      verify(sessionId);
      last = await POST(chatRequest({ sessionId, chatInput: `Message ${i}` }, { ip }));
      // Keep the per-minute limit out of the way; only the daily cap is under test.
      if (i % 39 === 38) vi.setSystemTime(Date.now() + 61_000);
    }
    vi.useRealTimers();

    const data = await last.json();
    expect(data.limit).toBe("ip_daily");
    expect(anthropicCreate).toHaveBeenCalledTimes(150);
  });
});
