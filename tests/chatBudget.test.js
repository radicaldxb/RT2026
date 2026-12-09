import { beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map();
const fireOpsAlert = vi.fn(async () => true);

vi.mock("@/lib/redis", () => ({
  isRedisConfigured: () => true,
  getRedis: () => ({
    incr: async (key) => {
      const next = (store.get(key) || 0) + 1;
      store.set(key, next);
      return next;
    },
    expire: async () => 1,
    set: async (key, value, opts) => {
      if (opts?.nx && store.has(key)) return null;
      store.set(key, value);
      return "OK";
    },
  }),
}));
vi.mock("@/lib/rtbot/alerts", () => ({ fireOpsAlert }));

const { reserveModelCall } = await import("@/lib/chatBudget");

beforeEach(() => {
  store.clear();
  vi.clearAllMocks();
  process.env.CHAT_DAILY_MODEL_CALLS = "3";
});

describe("daily AI reply budget", () => {
  it("allows calls up to the limit, then blocks and alerts once", async () => {
    const results = [];
    for (let i = 0; i < 5; i += 1) results.push((await reserveModelCall()).allowed);

    expect(results).toEqual([true, true, true, false, false]);
    expect(fireOpsAlert).toHaveBeenCalledTimes(1);
    expect(fireOpsAlert.mock.calls[0][0].code).toBe("chat_daily_budget_reached");
  });
});
