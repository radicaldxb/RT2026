import { beforeEach, describe, expect, it, vi } from "vitest";

const anthropicCreate = vi.fn();
const reserveModelCall = vi.fn();
const trackFunnel = vi.fn();
const rememberScan = vi.fn();
const fetchPublicPage = vi.fn();

vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    constructor() {
      this.messages = { create: anthropicCreate };
    }
  },
}));
vi.mock("@/lib/chatBudget", () => ({ reserveModelCall }));
vi.mock("@/lib/funnel", () => ({ trackFunnel }));
vi.mock("@/lib/gapScan/recent", () => ({ rememberScan }));
vi.mock("@/lib/gapScan/safeFetch", async (importOriginal) => ({
  ...(await importOriginal()),
  fetchPublicPage,
}));

const { normaliseUrl, isPrivateAddress, ScanFetchError } = await import("@/lib/gapScan/safeFetch");
const { extractPageFacts } = await import("@/lib/gapScan/extract");
const { parseScanResult } = await import("@/lib/gapScan/analyse");
const { POST } = await import("@/app/api/gap-scan/route");

const MODEL_JSON = JSON.stringify({
  headline: "You intend safety, but the page leads with speed.",
  intent_match: "partial",
  legs: [
    { leg: "creative", rating: "developing", finding: "The difference is unclear.", evidence: "\"Digital solutions for tomorrow\"" },
    { leg: "experience", rating: "gap", finding: "No clear next step.", evidence: "Only button: \"Learn more\"" },
    { leg: "technology", rating: "strong", finding: "Readable by search engines.", evidence: "Organization schema present" },
  ],
  first_step: "Rewrite the headline around safety.",
  inside_view: "Whether sales conversations promise the same thing.",
});

function request(body, ip = "203.0.113.10") {
  return new Request("http://localhost/api/gap-scan", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

describe("normaliseUrl", () => {
  it("adds https and keeps public hosts", () => {
    expect(normaliseUrl("example.com")?.toString()).toBe("https://example.com/");
    expect(normaliseUrl("http://example.com/about#x")?.toString()).toBe("http://example.com/about");
  });

  it("rejects local, credentialed, odd-port and non-http addresses", () => {
    for (const bad of ["localhost", "http://intranet", "printer.local", "ftp://example.com", "https://a:b@example.com", "https://example.com:8080", "javascript:alert(1)", ""]) {
      expect(normaliseUrl(bad)).toBeNull();
    }
  });
});

describe("isPrivateAddress", () => {
  it("blocks private, loopback, link-local and metadata ranges", () => {
    for (const ip of ["10.1.2.3", "127.0.0.1", "169.254.169.254", "172.20.0.1", "192.168.1.1", "100.64.0.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:127.0.0.1"]) {
      expect(isPrivateAddress(ip), ip).toBe(true);
    }
  });

  it("allows public addresses", () => {
    for (const ip of ["8.8.8.8", "104.18.0.1", "2606:4700::1111"]) {
      expect(isPrivateAddress(ip), ip).toBe(false);
    }
  });
});

describe("extractPageFacts", () => {
  it("reads what a crawler sees", () => {
    const html = `<html lang="en"><head><title>Acme | Safe AI</title>
      <meta name="description" content="Safe AI for logistics &amp; ports">
      <meta name="viewport" content="width=device-width">
      <script type="application/ld+json">{"@type":"Organization","name":"Acme"}</script></head>
      <body><nav><a href="/">Home</a></nav><h1>Digital solutions for tomorrow</h1>
      <p>We build things.</p><a class="btn" href="/contact">Book a call</a><footer>© Acme</footer></body></html>`;
    const facts = extractPageFacts(html, "https://acme.example/");
    expect(facts.title).toBe("Acme | Safe AI");
    expect(facts.metaDescription).toBe("Safe AI for logistics & ports");
    expect(facts.h1).toEqual(["Digital solutions for tomorrow"]);
    expect(facts.ctas).toContain("Book a call");
    expect(facts.openingText).not.toContain("© Acme");
    expect(facts.jsonLdTypes).toEqual(["Organization"]);
    expect(facts.hasViewport).toBe(true);
    expect(facts.lang).toBe("en");
  });

  it("flags pages that render with JavaScript", () => {
    const facts = extractPageFacts('<html><body><div id="root"></div><script src="/app.js"></script></body></html>', "https://spa.example/");
    expect(facts.likelyClientRendered).toBe(true);
  });
});

describe("parseScanResult", () => {
  it("accepts well-formed model output, even with prose around it", () => {
    const result = parseScanResult(`Here you go:\n${MODEL_JSON}\n`);
    expect(result.headline).toMatch(/safety/);
    expect(result.legs.map((l) => l.rating)).toEqual(["developing", "gap", "strong"]);
  });

  it("strips em dashes and markdown, and trims long fields at a sentence", () => {
    const data = JSON.parse(MODEL_JSON);
    data.headline = "Lots of services—no single reason to *download* it.";
    data.legs[0].evidence = `${"Short sentence here. ".repeat(40)}`;
    const result = parseScanResult(JSON.stringify(data));
    expect(result.headline).toBe("Lots of services, no single reason to download it.");
    expect(result.legs[0].evidence.length).toBeLessThanOrEqual(500);
    expect(result.legs[0].evidence.endsWith(".")).toBe(true);
  });

  it("rejects output missing a leg", () => {
    const broken = JSON.parse(MODEL_JSON);
    broken.legs.pop();
    expect(parseScanResult(JSON.stringify(broken))).toBeNull();
  });
});

describe("POST /api/gap-scan", () => {
  beforeEach(() => {
    anthropicCreate.mockReset();
    reserveModelCall.mockReset().mockResolvedValue({ allowed: true, limit: 1500 });
    trackFunnel.mockReset();
    rememberScan.mockReset();
    fetchPublicPage.mockReset();
  });

  it("validates the URL and intention", async () => {
    expect((await POST(request({ url: "localhost", intent: "A long enough intention" }, "203.0.113.1"))).status).toBe(400);
    expect((await POST(request({ url: "example.com", intent: "short" }, "203.0.113.2"))).status).toBe(400);
    expect(fetchPublicPage).not.toHaveBeenCalled();
  });

  it("returns a scan result", async () => {
    fetchPublicPage.mockResolvedValue({ finalUrl: "https://acme.example/", status: 200, html: "<h1>Digital solutions for tomorrow</h1>" });
    anthropicCreate.mockResolvedValue({ content: [{ type: "text", text: MODEL_JSON }] });

    const res = await POST(request({ url: "acme.example", intent: "Logistics firms should see us as the safest way to adopt AI." }, "203.0.113.3"));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.result.legs).toHaveLength(3);
    expect(trackFunnel).toHaveBeenCalledWith("gap_scan_done");
    expect(rememberScan).toHaveBeenCalledWith(expect.objectContaining({ url: "https://acme.example/" }));
  });

  it("explains unreadable sites without calling the model", async () => {
    fetchPublicPage.mockRejectedValue(new ScanFetchError("timeout", "The website took too long to respond."));
    const res = await POST(request({ url: "slow.example", intent: "A long enough intention here" }, "203.0.113.4"));
    expect(res.status).toBe(422);
    expect((await res.json()).error).toMatch(/too long/);
    expect(anthropicCreate).not.toHaveBeenCalled();
    expect(trackFunnel).toHaveBeenCalledWith("gap_scan_unreadable");
  });

  it("stops at the daily budget", async () => {
    fetchPublicPage.mockResolvedValue({ finalUrl: "https://acme.example/", status: 200, html: "<h1>Hi</h1>" });
    reserveModelCall.mockResolvedValue({ allowed: false, limit: 1500 });
    const res = await POST(request({ url: "acme.example", intent: "A long enough intention here" }, "203.0.113.5"));
    expect(res.status).toBe(503);
    expect(anthropicCreate).not.toHaveBeenCalled();
  });

  it("limits scans per visitor", async () => {
    fetchPublicPage.mockResolvedValue({ finalUrl: "https://acme.example/", status: 200, html: "<h1>Hi</h1>" });
    anthropicCreate.mockResolvedValue({ content: [{ type: "text", text: MODEL_JSON }] });
    const statuses = [];
    for (let i = 0; i < 4; i += 1) {
      statuses.push((await POST(request({ url: "acme.example", intent: "A long enough intention here" }, "203.0.113.99"))).status);
    }
    expect(statuses).toEqual([200, 200, 200, 429]);
  });
});
